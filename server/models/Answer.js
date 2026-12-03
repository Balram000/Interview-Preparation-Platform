const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  interview: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview'
  },
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question'
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  questionText: {
    type: String,
    required: true
  },
  userAnswer: {
    type: String,
    required: true
  },
  evaluation: {
    score: { type: Number, min: 0, max: 100, default: 0 },
    technicalAccuracy: { type: Number, min: 0, max: 100, default: 0 },
    conceptualUnderstanding: { type: Number, min: 0, max: 100, default: 0 },
    relevance: { type: Number, min: 0, max: 100, default: 0 },
    completeness: { type: Number, min: 0, max: 100, default: 0 },
    communication: { type: Number, min: 0, max: 100, default: 0 },
    problemSolving: { type: Number, min: 0, max: 100, default: 0 },
    strengths: [String],
    weaknesses: [String],
    missingConcepts: [String],
    suggestedAnswer: { type: String, default: '' },
    recommendedTopics: [String],
    provider: { type: String, default: 'ai' }
  },
  mlMetrics: {
    tfidfCosineSimilarity: { type: Number, min: 0, max: 1, default: 0 },
    keywordCoverage: { type: Number, min: 0, max: 1, default: 0 }
  },
  timeTaken: {
    type: Number,
    default: 0
  },
  isCorrect: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

answerSchema.index({ user: 1, createdAt: -1 });
answerSchema.index({ user: 1, category: 1 });
answerSchema.index({ interview: 1 });

module.exports = mongoose.model('Answer', answerSchema);
