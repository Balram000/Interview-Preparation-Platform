const Question = require('../models/Question');
const Progress = require('../models/Progress');
const Assessment = require('../models/Assessment');
const { evaluateAnswer } = require('../services/aiService');
const asyncHandler = require('../utils/asyncHandler');

const TECHNICAL_CATEGORIES = [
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
  'System Design',
  'AI/ML'
];

exports.getQuestions = asyncHandler(async (req, res) => {
  const { category, difficulty, type, search, page = 1, limit = 50 } = req.query;
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (type) filter.type = type;
  if (search && String(search).trim()) {
    const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ question: regex }, { explanation: regex }, { topics: regex }];
  }

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .sort({ difficulty: 1, createdAt: 1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    Question.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    count: questions.length,
    questions,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      pages: Math.ceil(total / safeLimit)
    }
  });
});

exports.getCategoriesOverview = asyncHandler(async (req, res) => {
  const [counts, userProgress] = await Promise.all([
    Question.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', total: { $sum: 1 } } }
    ]),
    Progress.find({ user: req.user.id }).lean()
  ]);

  const countMap = new Map(counts.map((c) => [c._id, c.total]));
  const progressMap = new Map(userProgress.map((p) => [p.category, p]));

  const categories = TECHNICAL_CATEGORIES.map((name) => {
    const total = countMap.get(name) || 0;
    const prog = progressMap.get(name);
    const completedCount = prog?.completedQuestions?.length || 0;
    return {
      category: name,
      totalQuestions: total,
      completedCount,
      completionRate: total > 0 ? Math.min(100, Math.round((completedCount / total) * 100)) : 0,
      practiceAttempts: prog?.practiceAttempts || 0,
      bestPracticeScore: prog?.bestPracticeScore || 0,
      completedQuestionIds: (prog?.completedQuestions || []).map((id) => id.toString())
    };
  });

  res.status(200).json({
    success: true,
    categories
  });
});

exports.toggleQuestionComplete = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question) {
    return res.status(404).json({ success: false, message: 'Question not found' });
  }

  let progress = await Progress.findOne({ user: req.user.id, category: question.category });
  if (!progress) {
    progress = await Progress.create({
      user: req.user.id,
      category: question.category,
      completedQuestions: [question._id]
    });
  } else {
    const alreadyDone = progress.completedQuestions.some((id) => id.toString() === question._id.toString());
    if (alreadyDone) {
      progress.completedQuestions = progress.completedQuestions.filter((id) => id.toString() !== question._id.toString());
    } else {
      progress.completedQuestions.push(question._id);
    }
    progress.lastPracticedAt = new Date();
    await progress.save();
  }

  res.status(200).json({
    success: true,
    progress
  });
});

exports.submitPracticeAnswer = asyncHandler(async (req, res) => {
  const { questionId, answer } = req.body;
  if (!questionId || !answer || !String(answer).trim()) {
    return res.status(400).json({ success: false, message: 'questionId and answer are required' });
  }

  const question = await Question.findById(questionId);
  if (!question) {
    return res.status(404).json({ success: false, message: 'Question not found' });
  }

  const trimmed = String(answer).trim();
  let evaluation;

  if (question.type === 'MCQ' && question.options?.length > 0) {
    const correctOpt = question.options.find((o) => o.isCorrect)?.option || question.correctAnswer;
    const isCorrect = trimmed.toLowerCase() === String(correctOpt || '').trim().toLowerCase();
    const score = isCorrect ? 100 : 0;
    evaluation = {
      score,
      technicalAccuracy: score,
      conceptualUnderstanding: score,
      relevance: 100,
      completeness: score,
      communication: 100,
      problemSolving: score,
      strengths: isCorrect ? ['Correct option selected'] : [],
      weaknesses: isCorrect ? [] : [`Expected "${correctOpt}"`],
      missingConcepts: isCorrect ? [] : (question.topics || []),
      suggestedAnswer: `${correctOpt}. ${question.explanation || ''}`,
      provider: 'mcq-deterministic'
    };
  } else {
    evaluation = await evaluateAnswer(
      question.question,
      trimmed,
      question.expectedKeywords || [],
      question.correctAnswer || question.explanation || ''
    );
  }

  await Assessment.create({
    user: req.user.id,
    type: 'technical_practice',
    category: question.category,
    difficulty: question.difficulty,
    title: question.question,
    promptOrQuestion: question.question,
    submissionText: trimmed,
    score: evaluation.score,
    feedback: evaluation
  });

  const updateQuery = {
    $inc: { practiceAttempts: 1 },
    $max: { bestPracticeScore: evaluation.score },
    $set: { lastPracticeScore: evaluation.score, lastPracticedAt: new Date() }
  };
  if (evaluation.score >= 60) {
    updateQuery.$addToSet = { completedQuestions: question._id };
  }

  const progress = await Progress.findOneAndUpdate(
    { user: req.user.id, category: question.category },
    updateQuery,
    { upsert: true, new: true }
  );

  res.status(200).json({
    success: true,
    evaluation,
    progress
  });
});

exports.createQuestion = asyncHandler(async (req, res) => {
  const question = await Question.create({
    ...req.body,
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    question
  });
});

exports.updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!question) {
    return res.status(404).json({ success: false, message: 'Question not found' });
  }

  res.status(200).json({ success: true, question });
});

exports.deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndDelete(req.params.id);
  if (!question) {
    return res.status(404).json({ success: false, message: 'Question not found' });
  }
  res.status(200).json({ success: true, message: 'Question deleted' });
});
