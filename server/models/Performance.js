const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true
  },
  totalInterviews: {
    type: Number,
    default: 0
  },
  averageScore: {
    type: Number,
    default: 0
  },
  bestScore: {
    type: Number,
    default: 0
  },
  weakTopics: [{
    topic: {
      type: String
    },
    score: {
      type: Number
    },
    attempts: {
      type: Number,
      default: 1
    }
  }],
  strongTopics: [{
    topic: {
      type: String
    },
    score: {
      type: Number
    },
    attempts: {
      type: Number,
      default: 1
    }
  }],
  skills: {
    technical: {
      type: Number,
      default: 0
    },
    communication: {
      type: Number,
      default: 0
    },
    confidence: {
      type: Number,
      default: 0
    },
    problemSolving: {
      type: Number,
      default: 0
    }
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

performanceSchema.index({ user: 1, category: 1 });
performanceSchema.index({ user: 1, lastUpdated: -1 });

module.exports = mongoose.model('Performance', performanceSchema);
