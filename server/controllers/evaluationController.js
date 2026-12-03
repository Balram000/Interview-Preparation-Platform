const Answer = require('../models/Answer');
const { evaluateAnswer } = require('../services/aiService');
const asyncHandler = require('../utils/asyncHandler');

exports.evaluateStandaloneAnswer = asyncHandler(async (req, res) => {
  const { question, answer, expectedKeywords, referenceAnswer, category, difficulty, save } = req.body;

  if (!question || !String(question).trim() || !answer || !String(answer).trim()) {
    return res.status(400).json({
      success: false,
      message: 'Both question and answer are required'
    });
  }

  const evaluation = await evaluateAnswer(
    question.trim(),
    answer.trim(),
    Array.isArray(expectedKeywords) ? expectedKeywords : [],
    referenceAnswer || ''
  );

  let savedAnswer = null;
  if (save) {
    savedAnswer = await Answer.create({
      user: req.user.id,
      category: category || 'General',
      difficulty: difficulty || 'Intermediate',
      questionText: question.trim(),
      userAnswer: answer.trim(),
      evaluation,
      mlMetrics: {
        tfidfCosineSimilarity: evaluation.tfidfCosineSimilarity || 0,
        keywordCoverage: evaluation.keywordCoverage || 0
      },
      isCorrect: evaluation.score >= 60
    });
  }

  res.status(200).json({
    success: true,
    evaluation,
    ...(savedAnswer ? { answerId: savedAnswer._id } : {})
  });
});

exports.getEvaluationHistory = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter = { user: req.user.id };
  if (req.query.category) filter.category = req.query.category;

  const [answers, total] = await Promise.all([
    Answer.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Answer.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    answers,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });
});
