const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Question = require('../models/Question');
const { connectDB } = require('../config/database');

const seedDatabase = async () => {
  try {
    await connectDB();
    
    // Clear existing data
    await User.deleteMany({});
    await Question.deleteMany({});
    
    // Create demo user
    const demoUser = new User({
      username: 'demo',
      password: 'password123',
      email: 'demo@doubtconnect.com',
      bio: 'Demo user for DoubtConnect platform'
    });
    
    await demoUser.save();
    console.log('Demo user created:', demoUser.username);
    
    // Create sample questions
    const sampleQuestions = [
      {
        title: 'How to get started with React development?',
        text: 'I\'m new to web development and want to learn React. What are the best resources and steps to get started? Should I learn JavaScript first or can I jump directly into React?',
        user: demoUser._id,
        tags: ['react', 'javascript', 'beginner']
      },
      {
        title: 'What are the best practices for API design?',
        text: 'I\'m building a REST API for my application and want to ensure it follows best practices. What are the key principles I should follow for endpoints, authentication, and data validation?',
        user: demoUser._id,
        tags: ['api', 'rest', 'backend']
      },
      {
        title: 'How to implement user authentication in Node.js?',
        text: 'I need to add login and registration functionality to my Node.js application. What\'s the best approach for handling passwords, sessions, and security? Should I use JWT or sessions?',
        user: demoUser._id,
        tags: ['authentication', 'nodejs', 'security']
      }
    ];
    
    const createdQuestions = await Question.insertMany(sampleQuestions);
    console.log(`${createdQuestions.length} sample questions created`);
    
    // Add some answers to the first question
    const firstQuestion = createdQuestions[0];
    firstQuestion.answers.push({
      text: 'Start by learning JavaScript fundamentals, then move to React basics. I recommend the official React documentation and freeCodeCamp for JavaScript basics.',
      user: demoUser._id
    });
    
    await firstQuestion.save();
    console.log('Sample answer added to first question');
    
    console.log('Database seeded successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
