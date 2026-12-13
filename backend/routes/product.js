const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { upload, cloudinary } = require('../config/cloudinary');
const { parsePagination } = require('../utils/catalogQuery');
const {
  cachePublicJson,
  invalidateCatalogCache,
} = require('../services/catalogCacheInstance');

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Product routes are working!' });
});

// @route   GET /api/products
// @desc    Get all products with filters
// @access  Public
router.get('/', cachePublicJson('products:regular', 60), async (req, res) => {
  try {
    const {
      category,
      parentCategory,
      minPrice,
      maxPrice,
      sort,
      page,
      limit: requestedLimit,
    } = req.query;
    const pagination = parsePagination(
      { page, limit: requestedLimit },
      { defaultLimit: 200, maxLimit: 200 },
    );

    // Build query
    const query = { isActive: true };
    
    if (category) query.category = category;
    if (parentCategory) query.parentCategory = parentCategory;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'price-asc':
        sortOption = { price: 1 };
        break;
      case 'price-desc':
        sortOption = { price: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    // Pagination
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortOption)
      .limit(pagination.limit)
      .skip(pagination.skip);

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: pagination.page,
        pages: Math.ceil(total / pagination.limit),
        limit: pagination.limit,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message,
    });
  }
});

// @route   GET /api/products/:slug
// @desc    Get single product by slug
// @access  Public
router.get('/:slug', cachePublicJson('products:regular', 60), async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
      .populate('category', 'name slug parentCategory');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product',
      error: error.message,
    });
  }
});

// @route   POST /api/products
// @desc    Create new product
// @access  Private (Admin only)
router.post('/', protect, upload.fields([
  { name: 'mainImage', maxCount: 1 },
  { name: 'gallery', maxCount: 10 }
]), async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      comparePrice,
      category,
      parentCategory,
      sizes,
      colors,
      features,
      specifications,
      tags,
      isFeatured,
      discount,
      discountType,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = req.body;

    // Generate SKU
    const sku = 'PRD-' + Date.now();

    // Process uploaded images from Cloudinary
    if (!req.files || !req.files['mainImage']) {
      return res.status(400).json({
        success: false,
        message: 'Main image is required',
      });
    }

    const mainImage = {
      public_id: req.files['mainImage'][0].filename,
      url: req.files['mainImage'][0].path
    };

    const gallery = req.files['gallery'] ? req.files['gallery'].map(file => ({
      public_id: file.filename,
      url: file.path
    })) : [];

    const product = await Product.create({
      title,
      description,
      price,
      comparePrice,
      category,
      parentCategory,
      images: {
        main: mainImage,
        gallery,
      },
      sizes: JSON.parse(sizes || '[]'),
      colors: JSON.parse(colors || '[]'),
      features: JSON.parse(features || '[]'),
      specifications: JSON.parse(specifications || '{}'),
      tags: JSON.parse(tags || '[]'),
      seoKeywords: JSON.parse(seoKeywords || '[]'),
      sku,
      isFeatured: isFeatured === 'true',
      discount: Number(discount) || 0,
      discountType,
      seoTitle,
      seoDescription,
    });
    await invalidateCatalogCache(['products:regular']);

    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Product creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating product',
      error: error.message,
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (Admin only)
router.put('/:id', protect, upload.fields([
  { name: 'mainImage', maxCount: 1 },
  { name: 'gallery', maxCount: 10 }
]), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Update fields
    const updates = { ...req.body };

    // Handle main image update
    if (req.files && req.files['mainImage']) {
      // Delete old main image from Cloudinary
      if (product.images.main && product.images.main.public_id) {
        await cloudinary.uploader.destroy(product.images.main.public_id);
      }
      
      updates.images = {
        ...product.images,
        main: {
          public_id: req.files['mainImage'][0].filename,
          url: req.files['mainImage'][0].path
        },
      };
    }

    // Handle gallery images update
    if (req.files && req.files['gallery']) {
      const newGalleryImages = req.files['gallery'].map(file => ({
        public_id: file.filename,
        url: file.path
      }));
      
      updates.images = {
        ...updates.images || product.images,
        gallery: [...(product.images.gallery || []), ...newGalleryImages],
      };
    }

    // Parse JSON fields
    if (updates.sizes) updates.sizes = JSON.parse(updates.sizes);
    if (updates.colors) updates.colors = JSON.parse(updates.colors);
    if (updates.features) updates.features = JSON.parse(updates.features);
    if (updates.specifications) updates.specifications = JSON.parse(updates.specifications);
    if (updates.tags) updates.tags = JSON.parse(updates.tags);
    if (updates.seoKeywords) updates.seoKeywords = JSON.parse(updates.seoKeywords);
    if (updates.isFeatured) updates.isFeatured = updates.isFeatured === 'true';
    if (updates.discount) updates.discount = Number(updates.discount);

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('category', 'name slug');
    await invalidateCatalogCache(['products:regular']);

    res.json({
      success: true,
      product: updatedProduct,
    });
  } catch (error) {
    console.error('Product update error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: error.message,
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private (Admin only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Delete images from Cloudinary
    if (product.images.main && product.images.main.public_id) {
      await cloudinary.uploader.destroy(product.images.main.public_id);
    }
    
    if (product.images.gallery && product.images.gallery.length > 0) {
      for (let image of product.images.gallery) {
        if (image.public_id) {
          await cloudinary.uploader.destroy(image.public_id);
        }
      }
    }

    // Delete product from database
    await Product.findByIdAndDelete(req.params.id);
    await invalidateCatalogCache(['products:regular']);

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Product deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: error.message,
    });
  }
});

module.exports = router;