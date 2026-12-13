const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const { protect } = require('../middleware/auth');
const {
  cachePublicJson,
  invalidateCatalogCache,
} = require('../services/catalogCacheInstance');

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', cachePublicJson('categories:regular', 300), async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ parentCategory: 1, name: 1 });
    
    // Group categories by parent
    const groupedCategories = categories.reduce((acc, category) => {
      if (!acc[category.parentCategory]) {
        acc[category.parentCategory] = [];
      }
      acc[category.parentCategory].push(category);
      return acc;
    }, {});

    res.json({
      success: true,
      categories: groupedCategories,
      total: categories.length,
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message,
    });
  }
});

// @route   POST /api/categories
// @desc    Create new category
// @access  Private (Admin only)
router.post('/', protect, async (req, res) => {
  try {
    const { name, parentCategory, description } = req.body;

    // Validation
    if (!name || !parentCategory) {
      return res.status(400).json({
        success: false,
        message: 'Please provide category name and parent category',
      });
    }

    // Trim whitespace
    const trimmedName = name.trim();
    const trimmedParent = parentCategory.trim();

    // Check if category already exists
    const existingCategory = await Category.findByNameAndParent(trimmedName, trimmedParent);
    
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: `Category "${trimmedName}" already exists in ${trimmedParent}`,
      });
    }

    // Create new category
    const category = new Category({
      name: trimmedName,
      parentCategory: trimmedParent,
      description: description?.trim() || '',
    });

    await category.save();
    await invalidateCatalogCache(['categories:regular', 'products:regular']);

    res.status(201).json({
      success: true,
      category,
      message: `Category "${trimmedName}" created successfully in ${trimmedParent}`,
    });
  } catch (error) {
    console.error('Error creating category:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'This category already exists in the selected parent category',
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating category',
      error: error.message,
    });
  }
});

// @route   PUT /api/categories/:id
// @desc    Update category
// @access  Private (Admin only)
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, description } = req.body;
    const updateData = {};
    
    if (name) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }
    await invalidateCatalogCache(['categories:regular', 'products:regular']);

    res.json({
      success: true,
      category,
      message: 'Category updated successfully',
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A category with this name already exists in the parent category',
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating category',
      error: error.message,
    });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete category
// @access  Private (Admin only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Check if category has products
    const Product = require('../models/Product');
    const productsCount = await Product.countDocuments({ category: req.params.id, isActive: true });
    
    if (productsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. ${productsCount} products are using this category.`,
      });
    }

    // Soft delete
    category.isActive = false;
    await category.save();
    await invalidateCatalogCache(['categories:regular', 'products:regular']);

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting category',
      error: error.message,
    });
  }
});

module.exports = router;
