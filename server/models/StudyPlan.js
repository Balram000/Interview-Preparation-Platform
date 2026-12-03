const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: {
    type: String,
    enum: ['dsa', 'technical', 'hr', 'mock', 'assessment', 'revision'],
    default: 'technical'
  },
  durationMinutes: { type: Number, default: 30 },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date }
}, { _id: true });

const dayPlanSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  title: { type: String, default: '' },
  topics: [String],
  tasks: [taskSchema],
  resources: [String],
  isWeeklyAssessment: { type: Boolean, default: false }
}, { _id: false });

const studyPlanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetRole: {
    type: String,
    required: true,
    trim: true
  },
  skillLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  durationDays: {
    type: Number,
    required: true,
    min: 1,
    max: 90
  },
  dailyHours: {
    type: Number,
    required: true,
    min: 0.5,
    max: 16
  },
  focusTopics: [String],
  schedule: [dayPlanSchema],
  streak: {
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastCompletedDate: { type: Date }
  },
  source: {
    type: String,
    enum: ['ai', 'ml'],
    default: 'ml'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

studyPlanSchema.index({ user: 1, isActive: 1, createdAt: -1 });

module.exports = mongoose.model('StudyPlan', studyPlanSchema);
