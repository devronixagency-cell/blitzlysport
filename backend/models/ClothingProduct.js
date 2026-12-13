const mongoose = require('mongoose');

const clothingProductSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide product title'],
    trim: true,
    maxlength: [200, 'Product title cannot exceed 200 characters'],
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide product description'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  shortDescription: {
    type: String,
    maxlength: [300, 'Short description cannot exceed 300 characters'],
  },
  price: {
    type: Number,
    required: [true, 'Please provide product price'],
    min: [0, 'Price cannot be negative'],
  },
  comparePrice: {
    type: Number,
    min: [0, 'Compare price cannot be negative'],
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClothingCategory',
    required: [true, 'Please select a category'],
  },
  parentCategory: {
    type: String,
    enum: ['Men', 'Women', 'Kids', 'Accessories', 'Team Wear'],
    required: [true, 'Parent category is required'],
  },
  images: {
    main: {
      type: String,
      required: [true, 'Please provide main product image'],
    },
    gallery: [{
      type: String
    }],
  },
  sizes: [{
    size: {
      type: String,
      required: true,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '28', '30', '32', '34', '36', '38', '40', '42', 'One Size']
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    }
  }],
  colors: [{
    name: {
      type: String,
      required: true
    },
    hexCode: {
      type: String,
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid hex color code']
    }
  }],
  features: [{
    type: String,
    maxlength: [500, 'Feature cannot exceed 500 characters']  // Increased limit
  }],
  specifications: {
    material: String,
    weight: String,
    dimensions: String,
    careInstructions: String,
    brand: String,
    season: {
      type: String,
      enum: ['Spring', 'Summer', 'Fall', 'Winter', 'All Season']
    }
  },
  sku: {
    type: String,
    unique: true,
    uppercase: true,
  },
  tags: [{
    type: String,
    maxlength: [50, 'Tag cannot exceed 50 characters']  // Increased limit
  }],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5'],
    },
    count: {
      type: Number,
      default: 0,
      min: [0, 'Rating count cannot be negative']
    },
  },
  discount: {
    type: Number,
    min: [0, 'Discount cannot be negative'],
    max: [100, 'Discount cannot exceed 100%'],
    default: 0
  },
  totalStock: {
    type: Number,
    default: 0,
    min: [0, 'Total stock cannot be negative']
  },
  soldCount: {
    type: Number,
    default: 0,
    min: [0, 'Sold count cannot be negative']
  },
  viewCount: {
    type: Number,
    default: 0,
    min: [0, 'View count cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isNewArrival: {
    type: Boolean,
    default: false,
  },
  isTrending: {
    type: Boolean,
    default: false,
  },
  storeType: {
    type: String,
    default: 'clothing',
    enum: ['clothing', 'ecommerce', 'restaurant']
  },
  seoMeta: {
    title: String,
    description: String,
    keywords: [String]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
clothingProductSchema.index({ category: 1, isActive: 1 });
clothingProductSchema.index({ parentCategory: 1, isActive: 1 });
clothingProductSchema.index({ storeType: 1, isActive: 1, createdAt: -1 });
clothingProductSchema.index({ createdAt: -1 });

// Custom validation for gallery images array length
clothingProductSchema.path('images.gallery').validate(function(gallery) {
  return gallery.length <= 20; // Allow up to 20 gallery images
}, 'Cannot have more than 20 gallery images');

// Generate slug and calculate total stock before saving
clothingProductSchema.pre('save', function(next) {
  // Generate slug
  if (this.isNew || this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
  
  // Calculate total stock from sizes
  if (this.isModified('sizes') && this.sizes && this.sizes.length > 0) {
    this.totalStock = this.sizes.reduce((total, size) => total + (size.stock || 0), 0);
  }
  
  // Generate SKU if not provided
  if (this.isNew && !this.sku) {
    const prefix = this.parentCategory.substring(0, 3).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.sku = `${prefix}-${random}`;
  }
  
  next();
});

// Instance methods
clothingProductSchema.methods.incrementView = function() {
  this.viewCount += 1;
  return this.save();
};

module.exports = mongoose.model('ClothingProduct', clothingProductSchema);
