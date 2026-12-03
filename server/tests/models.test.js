const mongoose = require('mongoose');
const Answer = require('../models/Answer');
const Resume = require('../models/Resume');
const StudyPlan = require('../models/StudyPlan');
const Progress = require('../models/Progress');
const Assessment = require('../models/Assessment');
const Interview = require('../models/Interview');

describe('Mongoose Schema Validations', () => {
  const userId = new mongoose.Types.ObjectId();

  it('validates Answer document', () => {
    const doc = new Answer({
      user: userId,
      category: 'JavaScript',
      difficulty: 'Intermediate',
      questionText: 'What is a closure?',
      userAnswer: 'A function bundled with its lexical scope.',
      evaluation: { score: 85, technicalAccuracy: 88, provider: 'ai' }
    });
    expect(doc.validateSync()).toBeUndefined();
  });

  it('validates Resume document', () => {
    const doc = new Resume({
      user: userId,
      fileName: 'candidate.pdf',
      targetRole: 'Full Stack Developer',
      extractedData: { candidateName: 'Ada', skills: ['React', 'Node.js'] },
      analysis: { score: 82, atsScore: 78 }
    });
    expect(doc.validateSync()).toBeUndefined();
  });

  it('validates StudyPlan document and rejects out-of-range duration', () => {
    const valid = new StudyPlan({
      user: userId,
      targetRole: 'Backend Developer',
      skillLevel: 'Intermediate',
      durationDays: 14,
      dailyHours: 2,
      schedule: [{ day: 1, title: 'Day 1', topics: ['Node.js'], tasks: [{ title: 'Read', type: 'technical' }] }]
    });
    expect(valid.validateSync()).toBeUndefined();

    const invalid = new StudyPlan({
      user: userId,
      targetRole: 'Backend Developer',
      durationDays: 120,
      dailyHours: 2
    });
    expect(invalid.validateSync()).toBeDefined();
  });

  it('validates Progress and Assessment documents', () => {
    const progress = new Progress({ user: userId, category: 'React', practiceAttempts: 2, bestPracticeScore: 90 });
    expect(progress.validateSync()).toBeUndefined();

    const assessment = new Assessment({
      user: userId,
      type: 'coding_analysis',
      category: 'DSA',
      title: 'Two Sum',
      language: 'javascript',
      score: 88
    });
    expect(assessment.validateSync()).toBeUndefined();
  });

  it('supports expanded Interview categories', () => {
    const interview = new Interview({
      user: userId,
      role: 'MERN Stack',
      category: 'Technical',
      experienceLevel: 'Intermediate',
      difficulty: 'Intermediate',
      mode: 'Text',
      questionCount: 5,
      requestedDuration: 20
    });
    expect(interview.validateSync()).toBeUndefined();
  });
});
