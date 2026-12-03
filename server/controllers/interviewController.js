const Interview = require('../models/Interview');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Performance = require('../models/Performance');
const { generateAIQuestions, evaluateAnswer } = require('../services/aiService');
const aiProvider = require('../services/aiProvider');
const asyncHandler = require('../utils/asyncHandler');

/**
 * AI-generated questions are plain objects, so they must become `Question`
 * documents before an interview can reference them by `_id`.
 */
async function persistGeneratedQuestions(generated, { role, difficulty, mode, userId }) {
  if (!Array.isArray(generated)) return [];

  const documents = generated
    .filter((question) => question && typeof question.question === 'string' && question.question.trim())
    .map((question) => {
      const options = Array.isArray(question.options)
        ? question.options.map((option) => (
          typeof option === 'string'
            ? { option, isCorrect: option === question.correctAnswer }
            : { option: option.option, isCorrect: Boolean(option.isCorrect) }
        ))
        : [];

      return {
        category: role,
        difficulty,
        type: mode === 'MCQ' && options.length > 0 ? 'MCQ' : 'Text',
        question: question.question.trim(),
        options,
        correctAnswer: question.correctAnswer || '',
        explanation: question.explanation || '',
        example: question.example || '',
        followUpQuestions: Array.isArray(question.followUpQuestions) ? question.followUpQuestions : [],
        topics: Array.isArray(question.topics) ? question.topics : [],
        expectedKeywords: Array.isArray(question.expectedKeywords) ? question.expectedKeywords : [],
        keywords: Array.isArray(question.expectedKeywords) ? question.expectedKeywords : [],
        aiGenerated: true,
        createdBy: userId
      };
    });

  if (documents.length === 0) return [];

  return Question.insertMany(documents);
}

exports.createInterview = asyncHandler(async (req, res) => {
  const {
    role,
    category = 'Technical',
    experienceLevel,
    difficulty = 'Beginner',
    mode = 'Text',
    questionCount = 5,
    requestedDuration = 15,
    useAI = true
  } = req.body;

  if (!role) {
    return res.status(400).json({ success: false, message: 'Job role or category is required' });
  }

  const safeCount = Math.min(20, Math.max(1, Number(questionCount) || 5));
  const safeDuration = Math.min(120, Math.max(5, Number(requestedDuration) || 15));

  const findSeededQuestions = async () => {
    const preferredType = mode === 'MCQ' ? 'MCQ' : 'Text';
    const preferred = await Question.find({ category: role, difficulty, type: preferredType, isActive: true }).limit(safeCount);
    if (preferred.length >= safeCount) return preferred;

    const sameDifficulty = await Question.find({ category: role, difficulty, isActive: true }).limit(safeCount);
    if (sameDifficulty.length > 0) return sameDifficulty;

    return Question.find({ category: role, isActive: true }).limit(safeCount);
  };

  let questions = [];
  if (useAI && aiProvider.isEnabled()) {
    const generated = await generateAIQuestions(role, difficulty, mode, safeCount);
    questions = await persistGeneratedQuestions(generated, { role, difficulty, mode, userId: req.user.id });
  }

  if (!questions || questions.length === 0) {
    questions = await findSeededQuestions();
  }

  if (!questions || questions.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'No questions found for this category. Run `npm run seed:questions` to load the question bank.'
    });
  }

  const interviewQuestions = questions.slice(0, safeCount).map((q) => ({
    question: q._id,
    userAnswer: '',
    aiFeedback: {},
    timeTaken: 0,
    isCorrect: false
  }));

  const interview = await Interview.create({
    user: req.user.id,
    role,
    category,
    experienceLevel: experienceLevel || difficulty,
    difficulty,
    mode,
    questionCount: interviewQuestions.length,
    requestedDuration: safeDuration,
    status: 'pending',
    questions: interviewQuestions,
    startedAt: null,
    completedAt: null
  });

  const populated = await Interview.findById(interview._id).populate('questions.question');

  res.status(201).json({
    success: true,
    interview: populated
  });
});

exports.startInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id);

  if (!interview) {
    return res.status(404).json({ success: false, message: 'Interview not found' });
  }

  if (interview.user.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  if (interview.status === 'completed') {
    return res.status(400).json({ success: false, message: 'Interview is already completed' });
  }

  interview.status = 'in_progress';
  if (!interview.startedAt) {
    interview.startedAt = new Date();
  }
  await interview.save();

  res.status(200).json({
    success: true,
    interview
  });
});

exports.submitAnswer = asyncHandler(async (req, res) => {
  const { answer, timeTaken = 0 } = req.body;

  if (answer === undefined || answer === null || !String(answer).trim()) {
    return res.status(400).json({ success: false, message: 'Answer is required' });
  }

  const interview = await Interview.findById(req.params.id).populate('questions.question');

  if (!interview) {
    return res.status(404).json({ success: false, message: 'Interview not found' });
  }

  if (interview.user.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  if (interview.status === 'completed') {
    return res.status(400).json({ success: false, message: 'Cannot submit answers to a completed interview' });
  }

  const questionIndex = interview.questions.findIndex(
    (q) => q.question && q.question._id.toString() === req.params.questionId
  );

  if (questionIndex === -1) {
    return res.status(404).json({ success: false, message: 'Question not found in this interview' });
  }

  const question = interview.questions[questionIndex].question;
  const trimmedAnswer = String(answer).trim();
  let feedback;

  if (question.type === 'MCQ' && Array.isArray(question.options) && question.options.length > 0) {
    const correctOpt = question.options.find((o) => o.isCorrect)?.option || question.correctAnswer;
    const isCorrect = trimmedAnswer.toLowerCase() === String(correctOpt || '').trim().toLowerCase();
    const score = isCorrect ? 100 : 0;
    feedback = {
      score,
      accuracy: score,
      technicalAccuracy: score,
      conceptualUnderstanding: score,
      relevance: 100,
      completeness: score,
      communication: 100,
      problemSolving: score,
      confidence: score,
      strengths: isCorrect ? ['Selected the exact right option'] : [],
      weaknesses: isCorrect ? [] : [`Selected "${trimmedAnswer}" instead of "${correctOpt}"`],
      missingConcepts: isCorrect ? [] : (question.topics || []).slice(0, 3),
      suggestions: question.explanation ? [question.explanation] : [],
      suggestedAnswer: correctOpt ? `${correctOpt}${question.explanation ? ` — ${question.explanation}` : ''}` : '',
      recommendedTopics: isCorrect ? [] : (question.topics || []).slice(0, 3),
      provider: 'mcq-deterministic'
    };
  } else {
    feedback = await evaluateAnswer(
      question.question,
      trimmedAnswer,
      question.expectedKeywords || [],
      question.correctAnswer || question.explanation || ''
    );
  }

  interview.questions[questionIndex].userAnswer = trimmedAnswer;
  interview.questions[questionIndex].timeTaken = Number(timeTaken) || 0;
  interview.questions[questionIndex].aiFeedback = feedback;
  interview.questions[questionIndex].isCorrect = feedback.score >= 60;

  await interview.save();

  await Answer.create({
    user: req.user.id,
    interview: interview._id,
    question: question._id,
    category: interview.role,
    difficulty: interview.difficulty,
    questionText: question.question,
    userAnswer: trimmedAnswer,
    evaluation: feedback,
    mlMetrics: {
      tfidfCosineSimilarity: feedback.tfidfCosineSimilarity || 0,
      keywordCoverage: feedback.keywordCoverage || 0
    },
    timeTaken: Number(timeTaken) || 0,
    isCorrect: feedback.score >= 60
  });

  res.status(200).json({
    success: true,
    feedback
  });
});

exports.completeInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id).populate('questions.question');

  if (!interview) {
    return res.status(404).json({ success: false, message: 'Interview not found' });
  }

  if (interview.user.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  if (interview.status === 'completed') {
    return res.status(200).json({ success: true, interview });
  }

  interview.status = 'completed';
  interview.completedAt = new Date();
  interview.duration = interview.startedAt
    ? Math.max(0, Math.floor((interview.completedAt - new Date(interview.startedAt)) / 1000))
    : 0;

  let totalScore = 0;
  const weakTopics = [];
  const strongTopics = [];
  const recommendedTopics = [];

  interview.questions.forEach((q) => {
    const qScore = q.aiFeedback?.score || 0;
    totalScore += qScore;
    if (Array.isArray(q.aiFeedback?.missingConcepts)) {
      weakTopics.push(...q.aiFeedback.missingConcepts);
    }
    if (Array.isArray(q.aiFeedback?.recommendedTopics)) {
      recommendedTopics.push(...q.aiFeedback.recommendedTopics);
    }
    if (qScore >= 70 && Array.isArray(q.question?.topics)) {
      strongTopics.push(...q.question.topics);
    } else if (Array.isArray(q.aiFeedback?.strengths) && qScore >= 70) {
      strongTopics.push(...q.aiFeedback.strengths);
    }
  });

  const count = Math.max(1, interview.questions.length);
  interview.totalScore = Math.round(totalScore / count);
  interview.weakTopics = [...new Set(weakTopics)].slice(0, 10);
  interview.strongTopics = [...new Set(strongTopics)].slice(0, 10);
  interview.recommendations = [...new Set([...recommendedTopics, ...interview.weakTopics])].slice(0, 6);
  interview.overallFeedback =
    interview.totalScore >= 80
      ? `Strong ${interview.role} performance (${interview.totalScore}%). Ready to step up difficulty.`
      : interview.totalScore >= 60
        ? `Solid ${interview.role} foundation (${interview.totalScore}%). Focus on missing concepts to push past 80%.`
        : `Needs targeted revision in ${interview.role} (${interview.totalScore}%). Review weak topics and retry at ${interview.difficulty}.`;

  await interview.save();
  await updatePerformance(req.user.id, interview);

  res.status(200).json({
    success: true,
    interview
  });
});

exports.getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id).populate('questions.question');

  if (!interview) {
    return res.status(404).json({ success: false, message: 'Interview not found' });
  }

  if (interview.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  res.status(200).json({
    success: true,
    interview
  });
});

exports.getUserInterviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter = { user: req.user.id };

  if (req.query.status) filter.status = req.query.status;
  if (req.query.role) filter.role = req.query.role;

  const [interviews, total] = await Promise.all([
    Interview.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Interview.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    count: interviews.length,
    interviews,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });
});

async function updatePerformance(userId, interview) {
  let performance = await Performance.findOne({ user: userId, category: interview.role });

  if (!performance) {
    performance = await Performance.create({
      user: userId,
      category: interview.role
    });
  }

  performance.totalInterviews += 1;
  performance.averageScore =
    (performance.averageScore * (performance.totalInterviews - 1) + interview.totalScore) /
    performance.totalInterviews;

  if (interview.totalScore > performance.bestScore) {
    performance.bestScore = interview.totalScore;
  }

  interview.weakTopics.forEach((topic) => {
    const existingTopic = performance.weakTopics.find((t) => t.topic === topic);
    if (existingTopic) {
      existingTopic.score = Math.round((existingTopic.score * existingTopic.attempts + interview.totalScore) / (existingTopic.attempts + 1));
      existingTopic.attempts += 1;
    } else {
      performance.weakTopics.push({ topic, score: interview.totalScore, attempts: 1 });
    }
  });

  interview.strongTopics.forEach((topic) => {
    const existingTopic = performance.strongTopics.find((t) => t.topic === topic);
    if (existingTopic) {
      existingTopic.score = Math.round((existingTopic.score * existingTopic.attempts + interview.totalScore) / (existingTopic.attempts + 1));
      existingTopic.attempts += 1;
    } else {
      performance.strongTopics.push({ topic, score: interview.totalScore, attempts: 1 });
    }
  });

  const avgFeedback = interview.questions.reduce((acc, q) => {
    acc.technical += q.aiFeedback?.technicalAccuracy ?? q.aiFeedback?.accuracy ?? 0;
    acc.communication += q.aiFeedback?.communication ?? 0;
    acc.confidence += q.aiFeedback?.conceptualUnderstanding ?? q.aiFeedback?.confidence ?? 0;
    acc.problemSolving += q.aiFeedback?.problemSolving ?? q.aiFeedback?.completeness ?? 0;
    return acc;
  }, { technical: 0, communication: 0, confidence: 0, problemSolving: 0 });

  const count = Math.max(1, interview.questions.length);
  performance.skills.technical = Math.round(avgFeedback.technical / count);
  performance.skills.communication = Math.round(avgFeedback.communication / count);
  performance.skills.confidence = Math.round(avgFeedback.confidence / count);
  performance.skills.problemSolving = Math.round(avgFeedback.problemSolving / count);

  performance.lastUpdated = new Date();
  await performance.save();
}
