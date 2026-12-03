const mongoose = require('mongoose');

const QUESTION_CATEGORIES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'MERN Stack',
  'Java Developer',
  'Cyber Security Analyst',
  'Data Analyst',
  'AI/ML Engineer',
  'HR Interview',
  'System Design',
  'DSA Round',
  'Company Specific',
  'Java',
  'JavaScript',
  'React',
  'Node.js',
  'Express.js',
  'MongoDB',
  'MySQL',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'OOP',
  'DSA',
  'AI/ML'
];

const questionSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: QUESTION_CATEGORIES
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
    required: true,
    trim: true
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
  example: {
    type: String,
    default: ''
  },
  followUpQuestions: [{
    type: String
  }],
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

questionSchema.index({ category: 1, difficulty: 1, isActive: 1 });
questionSchema.index({ type: 1, isActive: 1 });

module.exports = mongoose.model('Question', questionSchema);
module.exports.QUESTION_CATEGORIES = QUESTION_CATEGORIES;
