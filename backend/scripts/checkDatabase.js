const mongoose = require('mongoose');
const { connectDB } = require('../config/database');
const User = require('../models/User');
const Question = require('../models/Question');
const Vote = require('../models/Vote');
const Comment = require('../models/Comment');

const checkDatabase = async () => {
  try {
    await connectDB();
    
    console.log('\n=== DOUBTCONNECT DATABASE STATUS ===\n');
    
    // Check Users
    const userCount = await User.countDocuments();
    console.log(`👥 Users: ${userCount}`);
    if (userCount > 0) {
      const users = await User.find().select('username email joinDate');
      users.forEach(user => {
        console.log(`   - ${user.username} (${user.email || 'no email'}) - Joined: ${user.joinDate.toLocaleDateString()}`);
      });
    }
    
    // Check Questions
    const questionCount = await Question.countDocuments();
    console.log(`\n❓ Questions: ${questionCount}`);
    if (questionCount > 0) {
      const questions = await Question.find().select('title user tags answerCount createdAt');
      questions.forEach(q => {
        console.log(`   - "${q.title}" - ${q.answerCount} answers - Tags: [${q.tags?.join(', ') || 'none'}]`);
      });
    }
    
    // Check Votes
    const voteCount = await Vote.countDocuments();
    console.log(`\n🗳️ Votes: ${voteCount}`);
    if (voteCount > 0) {
      const votes = await Vote.find().populate('user', 'username');
      const upvotes = votes.filter(v => v.voteType === 'up').length;
      const downvotes = votes.filter(v => v.voteType === 'down').length;
      console.log(`   - Upvotes: ${upvotes}`);
      console.log(`   - Downvotes: ${downvotes}`);
    }
    
    // Check Comments
    const commentCount = await Comment.countDocuments();
    console.log(`\n💬 Comments: ${commentCount}`);
    if (commentCount > 0) {
      const comments = await Comment.find().populate('user', 'username').select('text targetType user createdAt');
      comments.forEach(c => {
        console.log(`   - "${c.text.substring(0, 50)}..." by ${c.user.username} on ${c.targetType}`);
      });
    }
    
    console.log('\n=== DATABASE SUMMARY ===');
    console.log(`Total Documents: ${userCount + questionCount + voteCount + commentCount}`);
    console.log('Database Location: mongodb://localhost:27017/doubtconnect');
    console.log('Status: ✅ Connected and Active\n');
    
  } catch (error) {
    console.error('Database check error:', error);
  }
  
  process.exit(0);
};

checkDatabase();
