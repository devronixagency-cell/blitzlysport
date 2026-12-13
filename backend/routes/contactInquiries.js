const express = require("express");
const fs = require("fs");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const Admin = require("../models/Admin");
const { protect } = require("../middleware/auth");
const {
  createContactInquiry,
  deleteContactInquiry,
  downloadContactAttachment,
  getContactInquiries,
} = require("../controllers/contactInquiryController");
const createDiskUploadValidator = require("../middleware/validatedDiskUpload");
const { getDeclaredKind } = require("../utils/fileSignatures");

const router = express.Router();
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
const uploadBasePath =
  (process.env.BASE_UPLOAD_PATH || "").trim() || path.join(__dirname, "..");
const uploadDirectory = path.join(uploadBasePath, "private-contact-inquiries");
const allowedMimeTypes = {
  "image/avif": ".avif",
  "image/gif": ".gif",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

fs.mkdirSync(uploadDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadDirectory),
    filename: (_req, file, callback) => {
      const extension = allowedMimeTypes[file.mimetype];
      callback(
        null,
        `inquiry-${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`,
      );
    },
  }),
  limits: {
    fileSize: MAX_UPLOAD_SIZE,
    files: 10,
    fields: 8,
    fieldSize: 64 * 1024,
    parts: 18,
  },
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes[file.mimetype]) {
      callback(new Error("Only common image formats and PDF files are allowed."));
      return;
    }
    callback(null, true);
  },
});
const validateAttachments = createDiskUploadValidator({
  allowedKinds: ["image", "document"],
  kindForField: (_fieldname, file) => getDeclaredKind(file.mimetype),
  maxImageBytes: MAX_UPLOAD_SIZE,
});

const parseAttachments = (req, res, next) => {
  upload.array("attachments", 10)(req, res, (error) => {
    if (!error) {
      validateAttachments(req, res, next);
      return;
    }

    if (
      error instanceof multer.MulterError ||
      (error instanceof Error &&
        error.message.includes("Only common image formats"))
    ) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    next(error);
  });
};

const requireAdminAccount = (req, res, next) => {
  if (!(req.user instanceof Admin)) {
    res.status(403).json({
      success: false,
      message: "Admin access is required to view contact inquiries.",
    });
    return;
  }

  next();
};

router.post("/", parseAttachments, createContactInquiry);
router.get("/", protect, requireAdminAccount, getContactInquiries);
router.delete("/:inquiryId", protect, requireAdminAccount, deleteContactInquiry);
router.get(
  "/:inquiryId/attachments/:filename",
  protect,
  requireAdminAccount,
  downloadContactAttachment,
);

module.exports = router;
