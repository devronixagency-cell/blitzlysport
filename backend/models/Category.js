const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide category name'],
    trim: true,
  },
  slug: {
    type: String,
    lowercase: true,
  },
  parentCategory: {
    type: String,
    required: [true, 'Please provide parent category'],
  },
  description: {
    type: String,
    maxlength: 500,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create compound index for unique name within parent category
categorySchema.index({ name: 1, parentCategory: 1 }, { unique: true });

// Generate slug before saving
categorySchema.pre('save', function(next) {
  const parentSlug = this.parentCategory.toLowerCase().replace(/\s+/g, '-');
  const nameSlug = this.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  this.slug = `${parentSlug}-${nameSlug}`;
  next();
});

// Add a method to check if category exists
categorySchema.statics.findByNameAndParent = async function(name, parentCategory) {
  return await this.findOne({ 
    name: name.trim(), 
    parentCategory: parentCategory,
    isActive: true 
  });
};

module.exports = mongoose.model('Category', categorySchema);
