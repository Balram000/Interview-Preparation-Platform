const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    default: 'pasted-resume.txt',
    trim: true
  },
  fileSize: {
    type: Number,
    default: 0
  },
  targetRole: {
    type: String,
    required: true,
    trim: true
  },
  jobDescription: {
    type: String,
    default: ''
  },
  rawTextPreview: {
    type: String,
    default: ''
  },
  extractedData: {
    candidateName: { type: String, default: '' },
    skills: [String],
    education: [String],
    experience: [String],
    projects: [String],
    certifications: [String]
  },
  analysis: {
    score: { type: Number, min: 0, max: 100, default: 0 },
    atsScore: { type: Number, min: 0, max: 100, default: 0 },
    completenessScore: { type: Number, min: 0, max: 100, default: 0 },
    jdMatchScore: { type: Number, min: 0, max: 100, default: null },
    roleSuitability: { type: String, default: '' },
    strengths: [String],
    weaknesses: [String],
    missingSkills: [String],
    suggestions: [String],
    projectImprovements: [String],
    formatting: {
      overall: { type: String, default: 'Needs review' },
      issues: [String]
    },
    keywords: {
      matched: [String],
      missing: [String]
    },
    interviewQuestions: [String]
  },
  source: {
    type: String,
    enum: ['ai', 'ml'],
    default: 'ml'
  }
}, {
  timestamps: true
});

resumeSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Resume', resumeSchema);
