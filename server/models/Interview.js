const mongoose = require('mongoose');

const INTERVIEW_CATEGORIES = [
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

const interviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    required: true,
    enum: INTERVIEW_CATEGORIES
  },
  category: {
    type: String,
    default: 'Technical',
    trim: true
  },
  experienceLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  mode: {
    type: String,
    enum: ['MCQ', 'Text', 'Voice', 'Video'],
    default: 'Text'
  },
  questionCount: {
    type: Number,
    default: 5,
    min: 1,
    max: 20
  },
  requestedDuration: {
    type: Number,
    default: 15,
    min: 5,
    max: 120
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'abandoned'],
    default: 'pending'
  },
  questions: [{
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question'
    },
    userAnswer: {
      type: String,
      default: ''
    },
    aiFeedback: {
      score: Number,
      accuracy: Number,
      technicalAccuracy: Number,
      conceptualUnderstanding: Number,
      relevance: Number,
      completeness: Number,
      communication: Number,
      problemSolving: Number,
      confidence: Number,
      strengths: [String],
      weaknesses: [String],
      missingConcepts: [String],
      suggestions: [String],
      suggestedAnswer: String,
      recommendedTopics: [String],
      provider: String
    },
    timeTaken: {
      type: Number,
      default: 0
    },
    isCorrect: {
      type: Boolean,
      default: false
    }
  }],
  totalScore: {
    type: Number,
    default: 0
  },
  maxScore: {
    type: Number,
    default: 100
  },
  duration: {
    type: Number,
    default: 0
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  weakTopics: [String],
  strongTopics: [String],
  overallFeedback: {
    type: String,
    default: ''
  },
  recommendations: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

interviewSchema.index({ user: 1, createdAt: -1 });
interviewSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
module.exports.INTERVIEW_CATEGORIES = INTERVIEW_CATEGORIES;
