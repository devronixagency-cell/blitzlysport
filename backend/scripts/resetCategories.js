require('dotenv').config();
const mongoose = require('mongoose');

async function resetCategories() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Drop the categories collection entirely
    try {
      await mongoose.connection.db.dropCollection('categories');
      console.log('Dropped categories collection');
    } catch (err) {
      console.log('Categories collection does not exist or error dropping:', err.message);
    }

    console.log('Database reset completed');
    process.exit(0);
  } catch (error) {
    console.error('Error resetting database:', error);
    process.exit(1);
  }
}

resetCategories();
