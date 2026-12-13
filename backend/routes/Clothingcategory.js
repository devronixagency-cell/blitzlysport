const express = require("express");
const router = express.Router();
const ClothingCategory = require("../models/ClothingCategory");
const { protect } = require("../middleware/Clothingauth");
const {
  cachePublicJson,
  invalidateCatalogCache,
} = require("../services/catalogCacheInstance");

// @desc    Get all clothing categories organized by parent
// @route   GET /api/Clothingcategory
// @access  Public
router.get("/", async (req, res) => {
  try {
    console.log("Fetching clothing categories...");

    const categories = await ClothingCategory.find({
      storeType: "clothing",
    }).sort({ sortOrder: 1, name: 1 });

    // Group categories by their string parentCategory (Men, Women, etc.)
    const groupedCategories = {};

    // First, identify all root-level categories for each parentCategory string
    categories.forEach((category) => {
      const parentName = category.parentCategory || "Uncategorized";
      if (!groupedCategories[parentName]) {
        groupedCategories[parentName] = [];
      }

      // If it doesn't have a parentCategoryId, it's a Level 2 (main) category
      if (!category.parentCategoryId) {
        const catObj = category.toObject();
        catObj.subCategories = []; // Initialize subcategories array
        groupedCategories[parentName].push(catObj);
      }
    });

    // Second, attach sub-categories (Level 3) to their Level 2 parents
    categories.forEach((category) => {
      if (category.parentCategoryId) {
        const parentName = category.parentCategory || "Uncategorized";
        const parentList = groupedCategories[parentName] || [];

        const parentNode = parentList.find(
          (p) => p._id.toString() === category.parentCategoryId.toString(),
        );
        if (parentNode) {
          parentNode.subCategories.push(category);
        } else {
          // If parent not found in current parentName group (shouldn't happen with correct data),
          // add to root as fallback or handle as needed
          const catObj = category.toObject();
          catObj.subCategories = [];
          groupedCategories[parentName].push(catObj);
        }
      }
    });

    res.json({
      success: true,
      categories: groupedCategories,
      totalCount: categories.length,
    });
  } catch (error) {
    console.error("Error fetching clothing categories:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching categories",
      error: error.message,
    });
  }
});

// @desc    Get categories by parent
// @route   GET /api/Clothingcategory/parent/:parentCategory
// @access  Public
router.get(
  "/parent/:parentCategory",
  cachePublicJson("categories:clothing", 300),
  async (req, res) => {
  try {
    const { parentCategory } = req.params;
    const pCat = parentCategory.replace(/-/g, " ");

    const categories = await ClothingCategory.find({
      parentCategory: { $regex: new RegExp(`^${pCat.trim()}$`, "i") },
      storeType: "clothing",
      isActive: true,
    }).sort({ sortOrder: 1, name: 1 });

    res.json({
      success: true,
      categories,
      count: categories.length,
    });
  } catch (error) {
    console.error("Error fetching categories by parent:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching categories",
      error: error.message,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const category = await ClothingCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.json({
      success: true,
      category,
    });
  } catch (error) {
    console.error("Error fetching category:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching category",
      error: error.message,
    });
  }
});

// @desc    Create new clothing category
// @route   POST /api/Clothingcategory
// @access  Private (Admin)
router.post("/", protect, async (req, res) => {
  try {
    const {
      name,
      parentCategory,
      parentCategoryId,
      parentCategoryName,
      description,
      icon,
      isActive,
      sortOrder,
    } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    if (!parentCategory) {
      return res.status(400).json({
        success: false,
        message: "Parent category is required",
      });
    }

    // Check if category already exists in this parent for clothing store
    const existingCategory = await ClothingCategory.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, "i") },
      parentCategory,
      storeType: "clothing",
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: "Category already exists in this parent category",
      });
    }

    const category = new ClothingCategory({
      name: name.trim(),
      parentCategory,
      parentCategoryId: parentCategoryId || null,
      parentCategoryName: parentCategoryName || null,
      description: description?.trim() || "",
      icon: icon || "👗",
      isActive: isActive !== false,
      sortOrder: parseInt(sortOrder) || 0,
      storeType: "clothing",
    });

    const savedCategory = await category.save();
    await invalidateCatalogCache([
      "categories:clothing",
      "products:clothing",
    ]);
    console.log("Clothing category created successfully:", savedCategory);

    res.status(201).json({
      success: true,
      message: "Clothing category created successfully",
      category: savedCategory,
    });
  } catch (error) {
    console.error("Error creating clothing category:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Error creating category",
      error: error.message,
    });
  }
});

// @desc    Update clothing category
// @route   PUT /api/Clothingcategory/:id
// @access  Private (Admin)
router.put("/:id", protect, async (req, res) => {
  try {
    const {
      name,
      description,
      icon,
      isActive,
      sortOrder,
      parentCategory,
      parentCategoryId,
      parentCategoryName,
    } = req.body;

    // Find and update category
    const category = await ClothingCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Update fields
    if (name !== undefined) category.name = name.trim();
    if (parentCategory !== undefined) category.parentCategory = parentCategory;
    if (parentCategoryId !== undefined)
      category.parentCategoryId = parentCategoryId || null;
    if (parentCategoryName !== undefined)
      category.parentCategoryName = parentCategoryName || null;
    if (description !== undefined)
      category.description = description?.trim() || "";
    if (icon !== undefined) category.icon = icon || "👗";
    if (isActive !== undefined) category.isActive = isActive;
    if (sortOrder !== undefined) category.sortOrder = parseInt(sortOrder) || 0;

    category.updatedAt = new Date();

    const updatedCategory = await category.save();
    await invalidateCatalogCache([
      "categories:clothing",
      "products:clothing",
    ]);
    console.log("Clothing category updated successfully:", updatedCategory);

    res.json({
      success: true,
      message: "Category updated successfully",
      category: updatedCategory,
    });
  } catch (error) {
    console.error("Error updating clothing category:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Category name already exists in this parent category",
      });
    }

    res.status(500).json({
      success: false,
      message: "Error updating category",
      error: error.message,
    });
  }
});

// @desc    Delete clothing category
// @route   DELETE /api/Clothingcategory/:id
// @access  Private (Admin)
router.delete("/:id", protect, async (req, res) => {
  try {
    console.log("Deleting clothing category:", req.params.id);

    const category = await ClothingCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    await ClothingCategory.findByIdAndDelete(req.params.id);
    await invalidateCatalogCache([
      "categories:clothing",
      "products:clothing",
    ]);
    console.log("Clothing category deleted successfully:", category.name);

    res.json({
      success: true,
      message: "Category deleted successfully",
      deletedCategory: {
        id: category._id,
        name: category.name,
      },
    });
  } catch (error) {
    console.error("Error deleting clothing category:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting category",
      error: error.message,
    });
  }
});

// @desc    Toggle category status
// @route   PATCH /api/Clothingcategory/:id/toggle-status
// @access  Private (Admin)
router.patch("/:id/toggle-status", protect, async (req, res) => {
  try {
    const category = await ClothingCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    category.isActive = !category.isActive;
    category.updatedAt = new Date();

    const updatedCategory = await category.save();
    await invalidateCatalogCache([
      "categories:clothing",
      "products:clothing",
    ]);

    res.json({
      success: true,
      message: `Category ${updatedCategory.isActive ? "activated" : "deactivated"} successfully`,
      category: updatedCategory,
    });
  } catch (error) {
    console.error("Error toggling category status:", error);
    res.status(500).json({
      success: false,
      message: "Error updating category status",
      error: error.message,
    });
  }
});

module.exports = router;
