require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');

async function fixCategories() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Drop all indexes
    await Category.collection.dropIndexes();
    console.log('Dropped all indexes');

    // Create the compound index
    await Category.collection.createIndex(
      { name: 1, parentCategory: 1 }, 
      { unique: true }
    );
    console.log('Created compound index');

    // Optional: Remove all existing categories to start fresh
    const deleteExisting = process.argv[2] === '--clean';
    if (deleteExisting) {
      await Category.deleteMany({});
      console.log('Deleted all existing categories');
    }

    console.log('Database fix completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing database:', error);
    process.exit(1);
  }
}

fixCategories();
