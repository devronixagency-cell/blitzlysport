const mongoose = require('mongoose');

const readPoolSize = (name, fallback) => {
  const raw = process.env[name];
  if (raw === undefined || raw === '') {
    return fallback;
  }

  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a non-negative integer.`);
  }

  return value;
};

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }

  const maxPoolSize = readPoolSize('MONGODB_MAX_POOL_SIZE', 20);
  const minPoolSize = readPoolSize('MONGODB_MIN_POOL_SIZE', 2);
  if (maxPoolSize < 1 || minPoolSize > maxPoolSize) {
    throw new Error(
      'MongoDB pool sizes must satisfy 1 <= MONGODB_MIN_POOL_SIZE <= MONGODB_MAX_POOL_SIZE.',
    );
  }

  try {
    console.log('Attempting to connect to MongoDB.');
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      maxPoolSize,
      minPoolSize,
      maxIdleTimeMS: 30_000,
      serverSelectionTimeoutMS: 10_000,
      connectTimeoutMS: 10_000,
      autoIndex: process.env.NODE_ENV !== 'production',
      bufferCommands: false,
      ...(process.env.NODE_ENV === 'production' ? { tls: true } : {}),
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.name || 'Error');
    throw error;
  }
};

module.exports = connectDB;
