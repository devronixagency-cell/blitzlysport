require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');

const navbarCategories = {
  'Men': ['Suits', 'Jackets', 'Jeans', 'Footwear', 'Gloves', 'Base Layers', 'Impact Protectors'],
  'Women': ['Suits', 'Jackets', 'Jeans', 'Footwear', 'Gloves', 'Base Layers', 'Impact Protectors'],
  'Sports Wear': ['Track Suits', 'Running Gear', 'Gym Wear', 'Athletic Shoes', 'Sports Accessories']
};

async function initializeCategories() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing categories
    await Category.deleteMany({});
    console.log('Cleared existing categories');

    // Add all categories
    for (const [parentCategory, categories] of Object.entries(navbarCategories)) {
      for (const categoryName of categories) {
        const category = new Category({
          name: categoryName,
          parentCategory: parentCategory,
          description: `${categoryName} for ${parentCategory}`
        });
        await category.save();
        console.log(`Added: ${categoryName} in ${parentCategory}`);
      }
    }

    console.log('All categories initialized successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing categories:', error);
    process.exit(1);
  }
}

initializeCategories();
