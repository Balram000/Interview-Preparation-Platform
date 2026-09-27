const mongoose = require('mongoose');
const config = require('../config/config');

const connectDB = async () => {
  try {
    const options = {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    const conn = await mongoose.connect(config.mongoUri, options);
    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
    
    mongoose.connection.on('error', (err) => {
      console.error('✗ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠ MongoDB disconnected');
    });

  } catch (error) {
    console.error(`✗ MongoDB Connection Error: ${error.message}`);
    console.error('Make sure MongoDB is running and accessible');
    process.exit(1);
  }
};

module.exports = connectDB;
