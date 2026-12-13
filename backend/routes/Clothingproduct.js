// routes/clothingProducts.js
const express = require("express");
const router = express.Router();
const ClothingProduct = require("../models/ClothingProduct");
const ClothingCategory = require("../models/ClothingCategory");
const { protect } = require("../middleware/Clothingauth");
const {
  upload,
  deleteImage,
  deleteImages,
  extractPublicId,
} = require("../config/clothingCloudinary");
const { escapeRegex, parsePagination } = require("../utils/catalogQuery");
const {
  cachePublicJson,
  invalidateCatalogCache,
} = require("../services/catalogCacheInstance");

// Helper function to safely parse JSON
const safeJSONParse = (str, fallback = []) => {
  if (!str) return fallback;
  if (typeof str === "object") return str;
  try {
    return typeof str === "string" ? JSON.parse(str) : str;
  } catch (e) {
    console.warn("JSON parse error for:", str, e.message);
    return fallback;
  }
};

// Helper function to validate and clean data
const validateAndCleanData = (data) => {
  const cleaned = { ...data };

  if (cleaned.features && Array.isArray(cleaned.features)) {
    cleaned.features = cleaned.features
      .map((feature) =>
        typeof feature === "string" && feature.length > 500
          ? feature.substring(0, 500)
          : feature,
      )
      .filter((feature) => feature && feature.trim() !== "");
  }

  if (cleaned.tags && Array.isArray(cleaned.tags)) {
    cleaned.tags = cleaned.tags
      .map((tag) =>
        typeof tag === "string" && tag.length > 50 ? tag.substring(0, 50) : tag,
      )
      .filter((tag) => tag && tag.trim() !== "");
  }

  return cleaned;
};

// @desc    Get all clothing products
// @route   GET /api/Clothingproducts
// @access  Public
router.get(
  "/",
  cachePublicJson("products:clothing", 60),
  async (req, res) => {
  try {
    console.log("Fetching clothing products...");

    const stringQueryLimits = {
      category: 100,
      parentCategory: 100,
      color: 50,
      size: 20,
      brand: 100,
      search: 100,
      sortBy: 20,
      minPrice: 20,
      maxPrice: 20,
      inStock: 5,
      onSale: 5,
      isActive: 5,
      isFeatured: 5,
      isNewArrival: 5,
    };
    for (const [field, maxLength] of Object.entries(stringQueryLimits)) {
      const value = req.query[field];
      if (
        value !== undefined &&
        (typeof value !== "string" || value.length > maxLength)
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${field} query parameter.`,
        });
      }
    }

    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 150,
      maxLimit: 150,
    });

    if (req.query.isActive !== undefined && req.query.isActive !== "true") {
      return res.status(400).json({
        success: false,
        message: "Inactive products are not available through the public catalog.",
      });
    }

    const filter = { storeType: "clothing", isActive: true };

    if (req.query.category) filter.category = req.query.category;
    if (req.query.parentCategory)
      filter.parentCategory = req.query.parentCategory;
    if (req.query.isFeatured === "true") filter.isFeatured = true;
    if (req.query.isNewArrival === "true") filter.isNewArrival = true;

    // Price range filter
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) {
        const minPrice = Number(req.query.minPrice);
        if (!Number.isFinite(minPrice) || minPrice < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid minPrice query parameter.",
          });
        }
        filter.price.$gte = minPrice;
      }
      if (req.query.maxPrice) {
        const maxPrice = Number(req.query.maxPrice);
        if (!Number.isFinite(maxPrice) || maxPrice < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid maxPrice query parameter.",
          });
        }
        filter.price.$lte = maxPrice;
      }
    }

    // Color filter
    if (req.query.color) {
      filter["colors.name"] = {
        $regex: escapeRegex(req.query.color),
        $options: "i",
      };
    }

    // Size filter
    if (req.query.size) {
      filter["sizes.size"] = {
        $regex: escapeRegex(req.query.size),
        $options: "i",
      };
    }

    // Brand filter
    if (req.query.brand) {
      filter["specifications.brand"] = {
        $regex: escapeRegex(req.query.brand),
        $options: "i",
      };
    }

    // In stock filter
    if (req.query.inStock === "true") {
      filter["sizes.stock"] = { $gt: 0 };
    }

    // On sale filter
    if (req.query.onSale === "true") {
      filter["discount"] = { $gt: 0 };
    }

    // Search filter
    if (req.query.search) {
      const searchRegex = new RegExp(escapeRegex(req.query.search), "i");
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { tags: { $in: [searchRegex] } },
        { "specifications.brand": searchRegex },
      ];
    }

    let sortOptions = { createdAt: -1 };
    switch (req.query.sortBy) {
      case "price_low":
        sortOptions = { price: 1 };
        break;
      case "price_high":
        sortOptions = { price: -1 };
        break;
      case "rating":
        sortOptions = { "rating.average": -1 };
        break;
      case "newest":
        sortOptions = { createdAt: -1 };
        break;
      case "popular":
        sortOptions = { soldCount: -1 };
        break;
    }

    const [products, totalCount] = await Promise.all([
      ClothingProduct.find(filter)
        .populate("category", "name parentCategory icon")
        .sort(sortOptions)
        .skip(skip)
        .limit(limit),
      ClothingProduct.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching products",
      error: error.message,
    });
  }
});

// @desc    Create new clothing product
// @route   POST /api/Clothingproducts
// @access  Private (Admin)
router.post(
  "/",
  protect,
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "galleryImages", maxCount: 20 },
  ]),
  async (req, res) => {
    try {
      console.log("Creating clothing product...");
      console.log("Request body keys:", Object.keys(req.body));
      console.log(
        "Files received:",
        req.files ? Object.keys(req.files) : "No files",
      );

      const {
        title,
        description,
        shortDescription,
        price,
        comparePrice,
        category,
        parentCategory,
        sizes,
        colors,
        features,
        specifications,
        sku,
        tags,
        discount,
        isActive,
        isFeatured,
        isNewArrival,
        isTrending,
      } = req.body;

      // Validate required fields
      if (!title || !description || !price || !category || !parentCategory) {
        console.log("Missing required fields:", {
          title: !!title,
          description: !!description,
          price: !!price,
          category: !!category,
          parentCategory: !!parentCategory,
        });
        return res.status(400).json({
          success: false,
          message:
            "Missing required fields: title, description, price, category, and parentCategory are required",
        });
      }

      // Validate price
      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid price. Price must be a positive number",
        });
      }

      // Verify category exists
      const categoryExists = await ClothingCategory.findById(category);
      if (!categoryExists) {
        console.log("Category not found:", category);
        return res.status(400).json({
          success: false,
          message: "Invalid category selected. Please select a valid category.",
        });
      }

      // Handle main image from Cloudinary
      let mainImage = "";
      if (req.files && req.files.mainImage && req.files.mainImage[0]) {
        mainImage = req.files.mainImage[0].path; // Cloudinary URL
        console.log("Main image uploaded to Cloudinary:", mainImage);
      } else {
        return res.status(400).json({
          success: false,
          message: "Main product image is required",
        });
      }

      // Handle gallery images from Cloudinary
      let galleryImages = [];
      if (req.files && req.files.galleryImages) {
        galleryImages = req.files.galleryImages.map((file) => file.path); // Cloudinary URLs
        console.log(
          "Gallery images uploaded to Cloudinary:",
          galleryImages.length,
        );
      }

      // Parse and validate JSON fields
      let parsedSizes,
        parsedColors,
        parsedFeatures,
        parsedSpecifications,
        parsedTags;

      try {
        parsedSizes = safeJSONParse(sizes, [{ size: "M", stock: 0 }]);
        parsedColors = safeJSONParse(colors, []);
        parsedFeatures = safeJSONParse(features, []);
        parsedSpecifications = safeJSONParse(specifications, {});
        parsedTags = safeJSONParse(tags, []);

        console.log({
          sizesCount: parsedSizes.length,
          colorsCount: parsedColors.length,
          featuresCount: parsedFeatures.length,
          tagsCount: parsedTags.length,
        });
      } catch (parseError) {
        console.error("JSON parsing error:", parseError);
        return res.status(400).json({
          success: false,
          message: "Invalid JSON data in request",
          error: parseError.message,
        });
      }

      // Validate and clean the parsed data
      const cleanedData = validateAndCleanData({
        features: parsedFeatures,
        tags: parsedTags,
      });

      // Validate sizes array
      if (!Array.isArray(parsedSizes) || parsedSizes.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one size is required",
        });
      }

      // Validate each size
      for (let size of parsedSizes) {
        if (!size.size || size.size.trim() === "") {
          return res.status(400).json({
            success: false,
            message: "Size name is required for all sizes",
          });
        }
        if (isNaN(parseInt(size.stock)) || parseInt(size.stock) < 0) {
          size.stock = 0;
        }
      }

      // Create product object
      const productData = {
        title: title.trim(),
        description: description.trim(),
        shortDescription: shortDescription ? shortDescription.trim() : "",
        price: parsedPrice,
        category,
        parentCategory,
        images: {
          main: mainImage,
          gallery: galleryImages,
        },
        sizes: parsedSizes,
        colors: parsedColors,
        features: cleanedData.features,
        specifications: parsedSpecifications,
        tags: cleanedData.tags,
        discount: discount ? parseFloat(discount) || 0 : 0,
        isActive: isActive !== "false" && isActive !== false,
        isFeatured: isFeatured === "true" || isFeatured === true,
        isNewArrival: isNewArrival === "true" || isNewArrival === true,
        isTrending: isTrending === "true" || isTrending === true,
        storeType: "clothing",
      };

      // Add optional fields
      if (comparePrice) {
        const parsedComparePrice = parseFloat(comparePrice);
        if (!isNaN(parsedComparePrice) && parsedComparePrice > 0) {
          productData.comparePrice = parsedComparePrice;
        }
      }

      if (sku && sku.trim()) {
        productData.sku = sku.trim().toUpperCase();
      }

      console.log("Product data summary:", {
        title: productData.title,
        price: productData.price,
        category: productData.category,
        parentCategory: productData.parentCategory,
        mainImage: !!productData.images.main,
        galleryCount: productData.images.gallery.length,
        sizesCount: productData.sizes.length,
        featuresCount: productData.features.length,
      });

      const product = new ClothingProduct(productData);
      const savedProduct = await product.save();
      await invalidateCatalogCache(["products:clothing"]);

      // Populate category info
      await savedProduct.populate("category", "name parentCategory icon");

      console.log("Product created successfully:", savedProduct.title);

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        product: savedProduct,
      });
    } catch (error) {
      console.error("Error creating product:", error);

      // Clean up uploaded images if product creation fails
      if (req.files) {
        const imagesToDelete = [];
        if (req.files.mainImage && req.files.mainImage[0]) {
          const publicId = extractPublicId(req.files.mainImage[0].path);
          if (publicId) imagesToDelete.push(publicId);
        }
        if (req.files.galleryImages) {
          req.files.galleryImages.forEach((file) => {
            const publicId = extractPublicId(file.path);
            if (publicId) imagesToDelete.push(publicId);
          });
        }
        if (imagesToDelete.length > 0) {
          deleteImages(imagesToDelete).catch((err) =>
            console.error("Error cleaning up images:", err),
          );
        }
      }

      // Handle specific error types
      if (error.code === 11000) {
        const duplicateField = Object.keys(error.keyPattern)[0];
        return res.status(400).json({
          success: false,
          message: `${duplicateField} already exists. Please use a different value.`,
        });
      }

      if (error.name === "ValidationError") {
        const validationErrors = Object.values(error.errors).map(
          (err) => err.message,
        );
        console.log("Validation errors:", validationErrors);
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validationErrors,
        });
      }

      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid data format provided",
        });
      }

      res.status(500).json({
        success: false,
        message: "Error creating product",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      });
    }
  },
);

// @desc    Get single product
// @route   GET /api/Clothingproducts/:identifier
// @access  Public
router.get("/:identifier", async (req, res) => {
  try {
    const { identifier } = req.params;

    let product;
    if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
      product = await ClothingProduct.findOne({
        _id: identifier,
        isActive: true,
        storeType: "clothing",
      }).populate(
        "category",
        "name parentCategory icon slug",
      );
    } else {
      product = await ClothingProduct.findOne({
        slug: identifier,
        isActive: true,
        storeType: "clothing",
      }).populate("category", "name parentCategory icon slug");
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Increment view count
    await product.incrementView();

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching product",
      error: error.message,
    });
  }
});

// @desc    Update clothing product
// @route   PUT /api/Clothingproducts/:id
// @access  Private (Admin)
router.put(
  "/:id",
  protect,
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "galleryImages", maxCount: 20 },
  ]),
  async (req, res) => {
    try {
      console.log("Updating product:", req.params.id);

      const product = await ClothingProduct.findById(req.params.id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      // Build update object
      const updateFields = {};

      // Handle text fields
      [
        "title",
        "description",
        "shortDescription",
        "parentCategory",
        "category",
        "sku",
      ].forEach((field) => {
        if (req.body[field] !== undefined) {
          updateFields[field] = req.body[field];
        }
      });

      // Handle numeric fields
      ["price", "comparePrice", "discount"].forEach((field) => {
        if (req.body[field] !== undefined) {
          const parsed = parseFloat(req.body[field]);
          if (!isNaN(parsed)) {
            updateFields[field] = parsed;
          }
        }
      });

      // Handle boolean fields
      ["isActive", "isFeatured", "isNewArrival", "isTrending"].forEach(
        (field) => {
          if (req.body[field] !== undefined) {
            updateFields[field] =
              req.body[field] === "true" || req.body[field] === true;
          }
        },
      );

      // Handle JSON fields
      ["sizes", "colors", "features", "specifications", "tags"].forEach(
        (field) => {
          if (req.body[field] !== undefined) {
            const parsed = safeJSONParse(req.body[field]);
            if (field === "features" || field === "tags") {
              const cleaned = validateAndCleanData({ [field]: parsed });
              updateFields[field] = cleaned[field];
            } else {
              updateFields[field] = parsed;
            }
          }
        },
      );

      // Handle file uploads
      if (req.files) {
        if (req.files.mainImage && req.files.mainImage[0]) {
          // Delete old main image from Cloudinary
          if (product.images?.main) {
            const oldPublicId = extractPublicId(product.images.main);
            if (oldPublicId) {
              deleteImage(oldPublicId).catch((err) =>
                console.error("Error deleting old main image:", err),
              );
            }
          }
          updateFields["images.main"] = req.files.mainImage[0].path;
        }

        if (req.files.galleryImages) {
          // Delete old gallery images from Cloudinary
          if (product.images?.gallery && product.images.gallery.length > 0) {
            const oldPublicIds = product.images.gallery
              .map((url) => extractPublicId(url))
              .filter((id) => id);
            if (oldPublicIds.length > 0) {
              deleteImages(oldPublicIds).catch((err) =>
                console.error("Error deleting old gallery images:", err),
              );
            }
          }
          updateFields["images.gallery"] = req.files.galleryImages.map(
            (file) => file.path,
          );
        }
      }

      const updatedProduct = await ClothingProduct.findByIdAndUpdate(
        req.params.id,
        updateFields,
        { new: true, runValidators: true },
      ).populate("category", "name parentCategory icon");
      await invalidateCatalogCache(["products:clothing"]);

      res.json({
        success: true,
        message: "Product updated successfully",
        product: updatedProduct,
      });
    } catch (error) {
      console.error("Error updating product:", error);

      if (error.name === "ValidationError") {
        const validationErrors = Object.values(error.errors).map(
          (err) => err.message,
        );
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validationErrors,
        });
      }

      res.status(500).json({
        success: false,
        message: "Error updating product",
        error: error.message,
      });
    }
  },
);

// @desc    Delete clothing product
// @route   DELETE /api/Clothingproducts/:id
// @access  Private (Admin)
router.delete("/:id", protect, async (req, res) => {
  try {
    const product = await ClothingProduct.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Delete images from Cloudinary
    const imagesToDelete = [];

    if (product.images?.main) {
      const mainPublicId = extractPublicId(product.images.main);
      if (mainPublicId) imagesToDelete.push(mainPublicId);
    }

    if (product.images?.gallery && product.images.gallery.length > 0) {
      product.images.gallery.forEach((url) => {
        const publicId = extractPublicId(url);
        if (publicId) imagesToDelete.push(publicId);
      });
    }

    if (imagesToDelete.length > 0) {
      await deleteImages(imagesToDelete);
      console.log("Deleted images from Cloudinary:", imagesToDelete.length);
    }

    // Delete product from database
    await ClothingProduct.findByIdAndDelete(req.params.id);
    await invalidateCatalogCache(["products:clothing"]);

    res.json({
      success: true,
      message: "Product and associated images deleted successfully",
      deletedProduct: {
        id: product._id,
        title: product.title,
      },
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting product",
      error: error.message,
    });
  }
});

module.exports = router;
