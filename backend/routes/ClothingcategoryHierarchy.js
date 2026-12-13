const express = require('express');
const router = express.Router();
const ClothingCategory = require('../models/ClothingCategory');

// @desc    Get full hierarchy tree
// @route   GET /api/Clothingcategory/hierarchy/tree
// @access  Public
router.get('/hierarchy/tree', async (req, res) => {
  try {
    const tree = await ClothingCategory.getHierarchyTree();
    res.json({
      success: true,
      tree
    });
  } catch (error) {
    console.error('Error fetching hierarchy tree:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching category hierarchy',
      error: error.message
    });
  }
});

// @desc    Get root categories (Level 1)
// @route   GET /api/Clothingcategory/hierarchy/roots
// @access  Public
router.get('/hierarchy/roots', async (req, res) => {
  try {
    const roots = await ClothingCategory.findRootCategories();
    res.json({
      success: true,
      categories: roots,
      count: roots.length
    });
  } catch (error) {
    console.error('Error fetching root categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching root categories',
      error: error.message
    });
  }
});

// @desc    Get children of a category
// @route   GET /api/Clothingcategory/:id/children
// @access  Public
router.get('/:id/children', async (req, res) => {
  try {
    const category = await ClothingCategory.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Parent category not found'
      });
    }

    // Determine level of children
    const childLevel = Math.min(category.level + 1, 3);
    
    const children = await ClothingCategory.find({
      parentCategoryId: req.params.id,
      level: childLevel,
      storeType: 'clothing',
      isActive: true
    }).sort({ sortOrder: 1, name: 1 });

    res.json({
      success: true,
      parent: category,
      children,
      count: children.length
    });
  } catch (error) {
    console.error('Error fetching children:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching children categories',
      error: error.message
    });
  }
});

// @desc    Create new category with proper hierarchy
// @route   POST /api/Clothingcategory/hierarchy/create
// @access  Private (Admin)
router.post('/hierarchy/create', async (req, res) => {
  try {
    const { name, parentCategoryId, description, icon, isActive, sortOrder } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    let level = 1;
    let parent = null;

    // If parentCategoryId is provided, validate and determine level
    if (parentCategoryId) {
      parent = await ClothingCategory.findById(parentCategoryId);
      if (!parent) {
        return res.status(404).json({
          success: false,
          message: 'Parent category not found'
        });
      }
      if (parent.storeType !== 'clothing') {
        return res.status(400).json({
          success: false,
          message: 'Invalid parent category'
        });
      }
      if (parent.level >= 3) {
        return res.status(400).json({
          success: false,
          message: 'Cannot create category deeper than 3 levels'
        });
      }
      level = parent.level + 1;
    }

    // Check for duplicate name at same level
    const existingCategory = await ClothingCategory.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      level: level,
      parentCategoryId: parentCategoryId || null,
      storeType: 'clothing'
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'A category with this name already exists at this level'
      });
    }

    const category = new ClothingCategory({
      name: name.trim(),
      parentCategoryId: parentCategoryId || null,
      level,
      description: description?.trim() || '',
      icon: icon || '👗',
      isActive: isActive !== false,
      sortOrder: parseInt(sortOrder) || 0,
      storeType: 'clothing'
    });

    const savedCategory = await category.save();

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category: savedCategory
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating category',
      error: error.message
    });
  }
});

// @desc    Update category
// @route   PUT /api/Clothingcategory/:id
// @access  Private (Admin)
router.put('/:id', async (req, res) => {
  try {
    const { name, description, icon, isActive, sortOrder } = req.body;

    const category = await ClothingCategory.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check for duplicate name at same level if name is being changed
    if (name && name.trim() !== category.name) {
      const existingCategory = await ClothingCategory.findOne({
        _id: { $ne: req.params.id },
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
        level: category.level,
        parentCategoryId: category.parentCategoryId,
        storeType: 'clothing'
      });

      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'A category with this name already exists at this level'
        });
      }
    }

    if (name !== undefined) category.name = name.trim();
    if (description !== undefined) category.description = description?.trim() || '';
    if (icon !== undefined) category.icon = icon || '👗';
    if (isActive !== undefined) category.isActive = isActive;
    if (sortOrder !== undefined) category.sortOrder = parseInt(sortOrder) || 0;

    const updatedCategory = await category.save();

    res.json({
      success: true,
      message: 'Category updated successfully',
      category: updatedCategory
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating category',
      error: error.message
    });
  }
});

// @desc    Delete category (only if no children)
// @route   DELETE /api/Clothingcategory/:id
// @access  Private (Admin)
router.delete('/:id', async (req, res) => {
  try {
    const category = await ClothingCategory.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category has children
    const childCount = await ClothingCategory.countDocuments({
      parentCategoryId: req.params.id
    });

    if (childCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. It has ${childCount} subcategory(ies). Delete subcategories first.`
      });
    }

    await ClothingCategory.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Category deleted successfully',
      deletedCategory: {
        id: category._id,
        name: category.name,
        level: category.level
      }
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting category',
      error: error.message
    });
  }
});

// @desc    Get single category with full path
// @route   GET /api/Clothingcategory/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const category = await ClothingCategory.findById(req.params.id).populate('parentCategoryId');
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Get breadcrumb path
    const path = await category.getCategoryPath();

    res.json({
      success: true,
      category,
      breadcrumb: path
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching category',
      error: error.message
    });
  }
});

// @desc    Get all categories (grouped by hierarchy level)
// @route   GET /api/Clothingcategory
// @access  Public
router.get('/', async (req, res) => {
  try {
    const categories = await ClothingCategory.find({ storeType: 'clothing' })
      .sort({ level: 1, sortOrder: 1, name: 1 });

    // Group by level
    const groupedByLevel = {
      level1: [],
      level2: [],
      level3: []
    };

    categories.forEach(category => {
      if (category.level === 1) groupedByLevel.level1.push(category);
      else if (category.level === 2) groupedByLevel.level2.push(category);
      else if (category.level === 3) groupedByLevel.level3.push(category);
    });

    res.json({
      success: true,
      categories: groupedByLevel,
      totalCount: categories.length
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
});

module.exports = router;
