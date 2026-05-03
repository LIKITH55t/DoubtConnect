const mongoose = require('mongoose');

// Database connection configuration
const connectDB = async () => {
  try {
    // For local MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/doubtconnect';
    
    // For MongoDB Atlas (uncomment and replace with your connection string)
    // const mongoURI = 'mongodb+srv://username:password@cluster.mongodb.net/doubtconnect';
    
    const conn = await mongoose.connect(mongoURI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Create indexes for better performance
    await createIndexes();
    
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Create database indexes for better performance
const createIndexes = async () => {
  try {
    // User indexes
    const User = require('../models/User');
    await User.createIndexes();
    
    // Question indexes
    const Question = require('../models/Question');
    await Question.createIndexes();
    
    console.log('Database indexes created successfully');
  } catch (error) {
    console.error('Error creating indexes:', error);
  }
};

// Graceful shutdown
const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('Database disconnected');
  } catch (error) {
    console.error('Error disconnecting from database:', error);
  }
};

module.exports = {
  connectDB,
  disconnectDB
};
