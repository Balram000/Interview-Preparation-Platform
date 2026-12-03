const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  completedQuestions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question'
  }],
  practiceAttempts: {
    type: Number,
    default: 0
  },
  bestPracticeScore: {
    type: Number,
    default: 0
  },
  lastPracticeScore: {
    type: Number,
    default: 0
  },
  lastPracticedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

progressSchema.index({ user: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
