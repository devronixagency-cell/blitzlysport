const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide product title'],
    trim: true,
    maxlength: 200,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide product description'],
    maxlength: 2000,
  },
  price: {
    type: Number,
    required: [true, 'Please provide product price'],
    min: 0,
  },
  comparePrice: {
    type: Number,
    min: 0,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Please select a category'],
  },
  parentCategory: {
    type: String,
    enum: ['Men', 'Women', 'Sports Wear', 'Accessories'],
    required: true,
  },
  images: {
    main: {
      public_id: {
        type: String,
        required: [true, 'Please provide main product image'],
      },
      url: {
        type: String,
        required: [true, 'Please provide main product image URL'],
      },
      
    },
    gallery: [{
      public_id: {
        type: String,
        required: true,
      },
      url: {
        type: String,
        required: true,
      }
    }],
  },
  sizes: [{
    size: {
      type: String,
      required: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
  }],
   colors: [{
    name: String,
    hexCode: String,
    isCombined: {
      type: Boolean,
      default: false
    },
    combinedColors: [{
      name: String,
      hexCode: String
    }]
  }],
  features: [String],
  specifications: {
    material: String,
    weight: String,
    dimensions: String,
    careInstructions: String,
    origin: String,
    brand: String,
  },
  sku: {
    type: String,
    unique: true,
    required: true,
  },
  tags: [String],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    count: {
      type: Number,
      default: 0,
    },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  discount: {
    type: Number,
    default: 0,
    min: 0,
  },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    default: 'percentage',
  },
  seoTitle: String,
  seoDescription: String,
  seoKeywords: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

productSchema.index({ isActive: 1, createdAt: -1 });

// Generate slug before saving
productSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('title')) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Product', productSchema);