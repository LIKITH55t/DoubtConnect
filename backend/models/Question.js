const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 2000
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  votes: {
    type: Number,
    default: 0
  },
  isAccepted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const questionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 200
  },
  text: {
    type: String,
    required: true,
    trim: true,
    minlength: 20,
    maxlength: 5000
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tags: [{
    type: String,
    trim: true,
    minlength: 1,
    maxlength: 50,
    lowercase: true
  }],
  views: {
    type: Number,
    default: 0
  },
  votes: {
    type: Number,
    default: 0
  },
  answers: [answerSchema],
  answerCount: {
    type: Number,
    default: 0
  },
  hasAcceptedAnswer: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['open', 'closed', 'solved'],
    default: 'open'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for search functionality
questionSchema.index({ title: 'text', text: 'text', tags: 'text' });

// Update answer count when answers change
questionSchema.pre('save', function() {
  this.answerCount = this.answers.length;
  this.hasAcceptedAnswer = this.answers.some(answer => answer.isAccepted);
  if (this.hasAcceptedAnswer) {
    this.status = 'solved';
  }
});

// Add virtual for formatted time
questionSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  const seconds = Math.floor(diff / 1000);
  
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  return `${Math.floor(seconds / 86400)} days ago`;
});

// Add virtual for answer count display
questionSchema.virtual('answerCountDisplay').get(function() {
  return `${this.answerCount} ${this.answerCount === 1 ? 'Answer' : 'Answers'}`;
});

module.exports = mongoose.model('Question', questionSchema);
