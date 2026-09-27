const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: [
      'Frontend Developer',
      'Backend Developer',
      'Full Stack Developer',
      'Java Developer',
      'Cyber Security Analyst',
      'Data Analyst',
      'HR Interview',
      'System Design',
      'DSA Round'
    ]
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true
  },
  type: {
    type: String,
    enum: ['MCQ', 'Text'],
    default: 'Text'
  },
  question: {
    type: String,
    required: true
  },
  options: [{
    option: {
      type: String
    },
    isCorrect: {
      type: Boolean,
      default: false
    }
  }],
  correctAnswer: {
    type: String
  },
  explanation: {
    type: String
  },
  topics: [{
    type: String
  }],
  expectedKeywords: [{
    type: String
  }],
  keywords: [{
    type: String
  }],
  aiGenerated: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Question', questionSchema);
