const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { connectDB } = require('./config/database');
const User = require('./models/User');
const Question = require('./models/Question');
const Vote = require('./models/Vote');
const Comment = require('./models/Comment');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to database
connectDB();

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'doubtconnect-secret-key';
const saltRounds = 10;

// Helper function to format timestamp
function formatTimestamp(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const seconds = Math.floor(diff / 1000);
  
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  return `${Math.floor(seconds / 86400)} days ago`;
}

// Middleware to verify JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// Helper function to format timestamp
function formatTimestamp(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const seconds = Math.floor(diff / 1000);
  
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  return `${Math.floor(seconds / 86400)} days ago`;
}

// POST /register - Register a new user
app.post('/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;
    
    // Validation
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Username and password are required' 
      });
    }
    
    if (username.trim() === '' || password.trim() === '') {
      return res.status(400).json({ 
        error: 'Username and password cannot be empty' 
      });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      });
    }
    
    if (username.length < 3) {
      return res.status(400).json({ 
        error: 'Username must be at least 3 characters long' 
      });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ username: username.trim() });
    if (existingUser) {
      return res.status(409).json({ 
        error: 'Username already exists' 
      });
    }
    
    // Create new user
    const newUser = new User({
      username: username.trim(),
      password: password.trim(),
      email: email ? email.trim() : undefined
    });
    
    await newUser.save();
    console.log('User registered successfully:', newUser.username);
    
    // Generate JWT token
    const token = jwt.sign(
      { id: newUser._id, username: newUser.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        joinDate: newUser.joinDate
      }
    });
    
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /login - Login user
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Validation
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Username and password are required' 
      });
    }
    
    // Find user
    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid username or password' 
      });
    }
    
    // Compare password
    const validPassword = await user.comparePassword(password.trim());
    if (!validPassword) {
      return res.status(401).json({ 
        error: 'Invalid username or password' 
      });
    }
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    console.log('User logged in successfully:', user.username);
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        reputation: user.reputation,
        joinDate: user.joinDate
      }
    });
    
  } catch (error) {
    console.error('Error logging in user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API Routes

// GET /questions - Return all questions with vote counts and comments
app.get('/questions', async (req, res) => {
  try {
    console.log('Fetching all questions...');
    
    const questions = await Question.find()
      .populate('user', 'username reputation')
      .populate('answers.user', 'username reputation')
      .sort({ createdAt: -1 });
    
    // Get vote counts for each question and answer
    const questionsWithVotes = await Promise.all(questions.map(async (q) => {
      const questionObj = q.toObject();
      
      // Get votes for question
      const questionVotes = await Vote.find({ 
        targetType: 'question', 
        targetId: q._id 
      });
      questionObj.upvotes = questionVotes.filter(v => v.voteType === 'up').length;
      questionObj.downvotes = questionVotes.filter(v => v.voteType === 'down').length;
      questionObj.votes = questionObj.upvotes - questionObj.downvotes;
      
      // Get votes for answers and comments
      const answersWithVotes = await Promise.all(questionObj.answers.map(async (answer) => {
        const answerVotes = await Vote.find({ 
          targetType: 'answer', 
          targetId: answer._id 
        });
        answer.upvotes = answerVotes.filter(v => v.voteType === 'up').length;
        answer.downvotes = answerVotes.filter(v => v.voteType === 'down').length;
        answer.votes = answer.upvotes - answer.downvotes;
        
        // Get comments for answer
        const answerComments = await Comment.find({ 
          targetType: 'answer', 
          targetId: answer._id 
        }).populate('user', 'username').sort({ createdAt: -1 });
        answer.comments = answerComments.map(c => ({
          ...c.toObject(),
          timeAgo: formatTimestamp(c.createdAt)
        }));
        
        return {
          ...answer,
          timeAgo: formatTimestamp(answer.createdAt)
        };
      }));
      
      questionObj.answers = answersWithVotes;
      
      // Get comments for question
      const questionComments = await Comment.find({ 
        targetType: 'question', 
        targetId: q._id 
      }).populate('user', 'username').sort({ createdAt: -1 });
      questionObj.comments = questionComments.map(c => ({
        ...c.toObject(),
        timeAgo: formatTimestamp(c.createdAt)
      }));
      
      return {
        ...questionObj,
        timeAgo: formatTimestamp(q.createdAt)
      };
    }));
    
    res.json(questionsWithVotes);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// POST /questions - Add new question (requires authentication)
app.post('/questions', authenticateToken, async (req, res) => {
  try {
    const { title, text, tags } = req.body;
    const username = req.user.username;
    
    // Validation
    if (!title || !text) {
      return res.status(400).json({ 
        error: 'Title and question text are required' 
      });
    }
    
    if (title.trim() === '' || text.trim() === '') {
      return res.status(400).json({ 
        error: 'Title and question text cannot be empty' 
      });
    }
    
    if (title.length < 10) {
      return res.status(400).json({ 
        error: 'Title must be at least 10 characters long' 
      });
    }
    
    if (text.length < 20) {
      return res.status(400).json({ 
        error: 'Question must be at least 20 characters long' 
      });
    }
    
    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Create new question
    const newQuestion = new Question({
      title: title.trim(),
      text: text.trim(),
      user: user._id,
      tags: tags ? tags.map(tag => tag.trim()).filter(tag => tag) : []
    });
    
    await newQuestion.save();
    
    // Populate user info for response
    await newQuestion.populate('user', 'username reputation');
    
    console.log('Question added successfully:', newQuestion.title);
    
    const responseObj = newQuestion.toObject();
    res.status(201).json({
      ...responseObj,
      timeAgo: formatTimestamp(newQuestion.createdAt)
    });
    
  } catch (error) {
    console.error('Error adding question:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /questions/:id/answers - Add answer to specific question (requires authentication)
app.post('/questions/:id/answers', authenticateToken, async (req, res) => {
  try {
    const questionId = req.params.id;
    const { text } = req.body;
    const username = req.user.username;
    
    // Validation
    if (!text) {
      return res.status(400).json({ 
        error: 'Answer text is required' 
      });
    }
    
    if (text.trim() === '') {
      return res.status(400).json({ 
        error: 'Answer text cannot be empty' 
      });
    }
    
    if (text.length < 10) {
      return res.status(400).json({ 
        error: 'Answer must be at least 10 characters long' 
      });
    }
    
    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Find the question
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ 
        error: 'Question not found' 
      });
    }
    
    // Add answer to question
    const newAnswer = {
      text: text.trim(),
      user: user._id,
      createdAt: new Date()
    };
    
    question.answers.push(newAnswer);
    await question.save();
    
    // Populate user info for the new answer
    await question.populate('answers.user', 'username reputation');
    
    const addedAnswer = question.answers[question.answers.length - 1];
    console.log('Answer added successfully for question:', questionId);
    
    res.status(201).json({
      ...addedAnswer.toObject(),
      timeAgo: formatTimestamp(addedAnswer.createdAt)
    });
    
  } catch (error) {
    console.error('Error adding answer:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /vote - Vote on question or answer (requires authentication)
app.post('/vote', authenticateToken, async (req, res) => {
  try {
    const { targetType, targetId, voteType } = req.body;
    const username = req.user.username;
    
    // Validation
    if (!targetType || !targetId || !voteType) {
      return res.status(400).json({ 
        error: 'Target type, target ID, and vote type are required' 
      });
    }
    
    if (!['question', 'answer'].includes(targetType)) {
      return res.status(400).json({ 
        error: 'Invalid target type' 
      });
    }
    
    if (!['up', 'down'].includes(voteType)) {
      return res.status(400).json({ 
        error: 'Invalid vote type' 
      });
    }
    
    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Check if user has already voted
    const existingVote = await Vote.findOne({
      user: user._id,
      targetType,
      targetId
    });
    
    if (existingVote) {
      if (existingVote.voteType === voteType) {
        // Remove vote if same type
        await Vote.deleteOne({ _id: existingVote._id });
        res.json({ message: 'Vote removed', action: 'removed' });
      } else {
        // Change vote type
        existingVote.voteType = voteType;
        await existingVote.save();
        res.json({ message: 'Vote changed', action: 'changed', voteType });
      }
    } else {
      // Create new vote
      const newVote = new Vote({
        user: user._id,
        targetType,
        targetId,
        voteType
      });
      
      await newVote.save();
      res.json({ message: 'Vote added', action: 'added', voteType });
    }
    
  } catch (error) {
    console.error('Error voting:', error);
    if (error.code === 11000) {
      return res.status(409).json({ error: 'You have already voted' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /comment - Add comment to question or answer (requires authentication)
app.post('/comment', authenticateToken, async (req, res) => {
  try {
    const { targetType, targetId, text, parentCommentId } = req.body;
    const username = req.user.username;
    
    // Validation
    if (!targetType || !targetId || !text) {
      return res.status(400).json({ 
        error: 'Target type, target ID, and comment text are required' 
      });
    }
    
    if (!['question', 'answer'].includes(targetType)) {
      return res.status(400).json({ 
        error: 'Invalid target type' 
      });
    }
    
    if (text.trim() === '') {
      return res.status(400).json({ 
        error: 'Comment text cannot be empty' 
      });
    }
    
    if (text.length > 1000) {
      return res.status(400).json({ 
        error: 'Comment must be less than 1000 characters' 
      });
    }
    
    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Create new comment
    const newComment = new Comment({
      text: text.trim(),
      user: user._id,
      targetType,
      targetId,
      parentComment: parentCommentId || null
    });
    
    await newComment.save();
    
    // If it's a reply, add to parent comment's replies
    if (parentCommentId) {
      await Comment.findByIdAndUpdate(
        parentCommentId,
        { $push: { replies: newComment._id } }
      );
    }
    
    // Populate user info for response
    await newComment.populate('user', 'username');
    
    console.log('Comment added successfully for', targetType, targetId);
    
    res.status(201).json({
      ...newComment.toObject(),
      timeAgo: formatTimestamp(newComment.createdAt)
    });
    
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`DoubtConnect server running on port ${PORT}`);
  console.log('Connected to MongoDB database');
});
