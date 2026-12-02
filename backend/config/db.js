const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the MONGODB_URI environment variable
 * or falls back to a local MongoDB instance for easy development.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/motobond_inventory';
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
