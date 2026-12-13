const mongoose = require("mongoose");

const clothingCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide category name"],
      trim: true,
      maxlength: [100, "Category name cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    parentCategory: {
      type: String,
      required: [true, "Please provide parent category"],
    },
    parentCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClothingCategory",
      default: null,
    },
    parentCategoryName: {
      type: String,
      default: null,
      trim: true,
    },
    description: {
      type: String,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },
    icon: {
      type: String,
      default: "👗",
    },
    image: {
      type: String,
      default: "",
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: [0, "Sort order cannot be negative"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    storeType: {
      type: String,
      default: "clothing",
      enum: ["clothing", "ecommerce", "restaurant"],
    },
    // SEO fields
    metaTitle: {
      type: String,
      maxlength: [60, "Meta title cannot exceed 60 characters"],
    },
    metaDescription: {
      type: String,
      maxlength: [160, "Meta description cannot exceed 160 characters"],
    },
    // Product count (virtual or computed)
    productCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Create compound index for unique name within parent category and store type
clothingCategorySchema.index(
  { name: 1, parentCategory: 1, parentCategoryId: 1, storeType: 1 },
  { unique: true },
);
clothingCategorySchema.index({ parentCategory: 1, isActive: 1 });
clothingCategorySchema.index({ storeType: 1, isActive: 1 });
clothingCategorySchema.index({ slug: 1 });

// Generate slug before saving
clothingCategorySchema.pre("save", function (next) {
  // Update timestamp
  this.updatedAt = new Date();

  // Generate slug
  if (
    this.isModified("name") ||
    this.isModified("parentCategory") ||
    this.isModified("parentCategoryId") ||
    !this.slug
  ) {
    const parentSlug = this.parentCategory.toLowerCase().replace(/\s+/g, "-");
    const nameSlug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (this.parentCategoryId && this.parentCategoryName) {
      const subParentSlug = this.parentCategoryName
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, "-");
      this.slug = `${parentSlug}-${subParentSlug}-${nameSlug}`;
    } else {
      this.slug = `${parentSlug}-${nameSlug}`;
    }
  }

  // Generate meta title and description if not provided
  if (!this.metaTitle) {
    this.metaTitle = `${this.name} - ${this.parentCategory} Fashion`;
  }

  if (!this.metaDescription) {
    this.metaDescription =
      `Shop ${this.name} in ${this.parentCategory} category. ${this.description || "High quality fashion items."}`.substring(
        0,
        160,
      );
  }

  next();
});

// Static method to find active categories by parent
clothingCategorySchema.statics.findActiveByParent = async function (
  parentCategory,
) {
  return await this.find({
    parentCategory: parentCategory,
    storeType: "clothing",
    isActive: true,
  }).sort({ sortOrder: 1, name: 1 });
};

// Static method to find category by name and parent
clothingCategorySchema.statics.findByNameAndParent = async function (
  name,
  parentCategory,
) {
  return await this.findOne({
    name: { $regex: new RegExp(`^${name.trim()}$`, "i") },
    parentCategory: parentCategory,
    storeType: "clothing",
    isActive: true,
  });
};

// Instance method to get category path
clothingCategorySchema.methods.getCategoryPath = function () {
  return `${this.parentCategory} > ${this.name}`;
};

// Virtual for full category display name
clothingCategorySchema.virtual("displayName").get(function () {
  return `${this.icon} ${this.name}`;
});

// Virtual for URL-friendly path
clothingCategorySchema.virtual("urlPath").get(function () {
  const parentSlug = this.parentCategory.toLowerCase().replace(/\s+/g, "-");
  return `/clothing-products/${parentSlug}/${this.slug}`;
});

module.exports = mongoose.model("ClothingCategory", clothingCategorySchema);
