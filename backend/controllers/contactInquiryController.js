const ContactInquiry = require("../models/ContactInquiry");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
const MAX_PRODUCTS = 20;
const uploadBasePath =
  (process.env.BASE_UPLOAD_PATH || "").trim() || path.join(__dirname, "..");
const uploadDirectory = path.join(uploadBasePath, "private-contact-inquiries");

const removeUploadedFiles = async (files = []) => {
  await Promise.all(
    files.map(async (file) => {
      try {
        await fs.promises.unlink(file.path);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }),
  );
};

const parseProducts = (productsJson) => {
  if (!productsJson) return [];

  const products = JSON.parse(productsJson);
  if (!Array.isArray(products) || products.length > MAX_PRODUCTS) {
    throw new Error("Invalid product list.");
  }

  return products.map((product) => {
    if (!product || typeof product !== "object" || Array.isArray(product)) {
      throw new Error("Invalid product details.");
    }

    return {
      productId: String(product.productId || "").slice(0, 100),
      title: String(product.title || "Product").slice(0, 200),
      category: String(product.category || "Other").slice(0, 120),
      imageUrl: String(product.imageUrl || "").slice(0, 2048),
      sku: String(product.sku || "").slice(0, 100),
      quantity: Math.min(
        1000000,
        Math.max(1, Number.parseInt(product.quantity, 10) || 1),
      ),
      size: String(product.size || "").slice(0, 40),
      color: String(product.color || "").slice(0, 80),
    };
  });
};

const createContactInquiry = async (req, res) => {
  const files = req.files || [];

  try {
    const {
      name,
      email,
      phone,
      category,
      quantity: rawQuantity = "",
      details: rawDetails = "",
    } = req.body;
    const quantity = typeof rawQuantity === "string" ? rawQuantity : "";
    const details = typeof rawDetails === "string" ? rawDetails : "";
    const requiredFields = { name, email, phone, category };

    if (
      Object.values(requiredFields).some(
        (value) => typeof value !== "string" || !value.trim(),
      )
    ) {
      await removeUploadedFiles(files);
      return res.status(400).json({
        success: false,
        message: "Name, email, phone, and product category are required.",
      });
    }

    if (
      typeof rawQuantity !== "string" ||
      typeof rawDetails !== "string" ||
      name.length > 150 ||
      email.length > 254 ||
      phone.length > 40 ||
      category.length > 120 ||
      details.length > 5000 ||
      quantity.length > 100
    ) {
      await removeUploadedFiles(files);
      return res.status(400).json({
        success: false,
        message: "One or more inquiry fields exceed the allowed length.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      await removeUploadedFiles(files);
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const totalUploadSize = files.reduce((total, file) => total + file.size, 0);
    if (totalUploadSize > MAX_UPLOAD_SIZE) {
      await removeUploadedFiles(files);
      return res.status(413).json({
        success: false,
        message: "Please select files totaling no more than 10 MB.",
      });
    }

    let products;
    try {
      products = parseProducts(req.body.products);
    } catch (error) {
      await removeUploadedFiles(files);
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    const attachments = files.map((file) => ({
      originalName: path.basename(file.originalname).slice(0, 255),
      filename: file.filename,
      mimeType: file.mimetype,
      size: file.size,
    }));

    const inquiry = await ContactInquiry.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      category: category.trim(),
      quantity: quantity.trim(),
      details: details.trim(),
      products,
      attachments,
    });

    return res.status(201).json({
      success: true,
      message: "Your inquiry has been submitted.",
      inquiryId: inquiry._id,
    });
  } catch (error) {
    try {
      await removeUploadedFiles(files);
    } catch (cleanupError) {
      console.error("Contact inquiry upload cleanup failed:", cleanupError);
    }

    console.error("Contact inquiry submission failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit your inquiry. Please try again.",
    });
  }
};

const getContactInquiries = async (req, res) => {
  try {
    const inquiries = await ContactInquiry.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return res.json({
      success: true,
      inquiries,
      total: inquiries.length,
    });
  } catch (error) {
    console.error("Contact inquiries fetch failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load contact inquiries.",
    });
  }
};

const deleteContactInquiry = async (req, res) => {
  try {
    const { inquiryId } = req.params;
    if (!mongoose.isValidObjectId(inquiryId)) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found.",
      });
    }

    const inquiry = await ContactInquiry.findById(inquiryId)
      .select("attachments")
      .lean();
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found.",
      });
    }

    const result = await ContactInquiry.deleteOne({ _id: inquiry._id });
    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found.",
      });
    }

    const cleanupFailures = (await Promise.all(
      (inquiry.attachments || []).map(async (attachment) => {
        const { filename } = attachment;
        if (
          typeof filename !== "string" ||
          !/^[\w.-]+$/.test(filename) ||
          path.basename(filename) !== filename
        ) {
          return new Error("Stored attachment filename is invalid.");
        }

        try {
          await fs.promises.unlink(path.join(uploadDirectory, filename));
          return null;
        } catch (error) {
          if (error.code === "ENOENT") return null;
          return error;
        }
      }),
    )).filter(Boolean);

    if (cleanupFailures.length) {
      cleanupFailures.forEach((error) =>
        console.error("Contact inquiry attachment cleanup failed:", error),
      );
      return res.json({
        success: true,
        message: "Contact inquiry deleted.",
        warning: "The inquiry was deleted, but one or more attachment files could not be removed.",
      });
    }

    return res.json({
      success: true,
      message: "Contact inquiry deleted.",
    });
  } catch (error) {
    console.error("Contact inquiry deletion failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete contact inquiry.",
    });
  }
};

const downloadContactAttachment = async (req, res) => {
  try {
    const { inquiryId, filename } = req.params;
    if (!/^[\w.-]+$/.test(filename) || path.basename(filename) !== filename) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found.",
      });
    }

    const inquiry = await ContactInquiry.findById(inquiryId)
      .select("attachments")
      .lean();
    const attachment = inquiry?.attachments?.find(
      (item) => item.filename === filename,
    );

    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found.",
      });
    }

    const filePath = path.join(uploadDirectory, filename);
    try {
      await fs.promises.access(filePath);
    } catch (error) {
      if (error.code === "ENOENT") {
        return res.status(404).json({
          success: false,
          message: "Attachment is no longer available.",
        });
      }
      throw error;
    }

    return res.download(filePath, attachment.originalName, (error) => {
      if (error) {
        console.error("Contact inquiry attachment download failed:", error);
        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: "Unable to download attachment.",
          });
        }
      }
    });
  } catch (error) {
    console.error("Contact inquiry attachment lookup failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to download attachment.",
    });
  }
};

module.exports = {
  createContactInquiry,
  deleteContactInquiry,
  downloadContactAttachment,
  getContactInquiries,
};
