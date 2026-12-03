const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['technical_practice', 'hr_practice', 'coding_analysis', 'weekly_assessment'],
    required: true
  },
  category: {
    type: String,
    default: 'General',
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  title: {
    type: String,
    default: '',
    trim: true
  },
  language: {
    type: String,
    default: ''
  },
  promptOrQuestion: {
    type: String,
    default: ''
  },
  submissionText: {
    type: String,
    default: ''
  },
  score: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  metrics: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  feedback: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

assessmentSchema.index({ user: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model('Assessment', assessmentSchema);
