const Interview = require('../models/Interview');
const Performance = require('../models/Performance');
const ml = require('../services/mlService');
const ai = require('../services/aiProvider');
const { generateStudyPlan } = require('../services/aiService');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Completed interview scores, oldest first, used as historical training data.
 */
async function getScoreHistory(userId) {
  const interviews = await Interview.find({ user: userId, status: 'completed' })
    .select('totalScore maxScore role difficulty completedAt')
    .sort({ completedAt: 1, createdAt: 1 })
    .lean();

  return interviews.map((interview) => ({
    role: interview.role,
    difficulty: interview.difficulty,
    score: interview.maxScore
      ? Math.round((interview.totalScore / interview.maxScore) * 100)
      : (interview.totalScore || 0)
  }));
}

exports.scoreAnswer = asyncHandler(async (req, res) => {
  const { answer, referenceAnswer, expectedKeywords } = req.body;

  if (!answer || !String(answer).trim()) {
    return res.status(400).json({ success: false, message: 'answer is required' });
  }

  const evaluation = ml.scoreAnswer(
    answer,
    referenceAnswer || '',
    Array.isArray(expectedKeywords) ? expectedKeywords : []
  );

  res.status(200).json({
    success: true,
    evaluation
  });
});

exports.matchResume = asyncHandler(async (req, res) => {
  const { resumeText, targetRole, jobDescription } = req.body;

  if (!resumeText || !String(resumeText).trim()) {
    return res.status(400).json({ success: false, message: 'resumeText is required' });
  }

  const analysis = ml.analyzeResumeFit(
    resumeText,
    targetRole || req.user.targetRole,
    jobDescription || ''
  );

  res.status(200).json({
    success: true,
    analysis
  });
});

exports.getReadiness = asyncHandler(async (req, res) => {
  const history = await getScoreHistory(req.user.id);
  const scores = history.map((entry) => entry.score);
  const summary = ml.summarizeHistory(scores);

  const samples = scores.map((score, index) => ({
    ...ml.summarizeHistory(scores.slice(0, index + 1)),
    totalInterviews: index + 1,
    label: score >= ml.PASS_MARK
  }));

  const model = ml.trainReadinessModel(samples);
  const prediction = ml.predictReadiness(model, { ...summary, totalInterviews: scores.length });
  const difficultyRecommendation = ml.recommendDifficultyWithReason(
    scores,
    history[history.length - 1]?.difficulty || req.user.experienceLevel || 'Beginner'
  );

  res.status(200).json({
    success: true,
    readiness: {
      ...prediction,
      ...summary,
      totalInterviews: scores.length,
      nextDifficulty: difficultyRecommendation.nextDifficulty,
      difficultyReason: difficultyRecommendation.reason
    }
  });
});

exports.getRecommendations = asyncHandler(async (req, res) => {
  const performances = await Performance.find({ user: req.user.id }).lean();
  const topics = performances.flatMap((performance) => [
    ...(performance.weakTopics || []),
    ...(performance.strongTopics || [])
  ]);

  const clusters = ml.clusterTopics(topics);
  const history = await getScoreHistory(req.user.id);
  const scores = history.map((entry) => entry.score);
  const targetRole = req.user.targetRole || 'Full Stack Developer';
  const requiredSkills = ml.ROLE_SKILL_MATRIX[targetRole] || [];
  const practisedTopics = new Set(topics.map((topic) => String(topic.topic || '').toLowerCase()));
  const difficultyInfo = ml.recommendDifficultyWithReason(
    scores,
    history[history.length - 1]?.difficulty || req.user.experienceLevel || 'Beginner'
  );

  res.status(200).json({
    success: true,
    recommendations: {
      targetRole,
      focusTopics: clusters.weak.slice(0, 5),
      strengths: clusters.strong.slice(0, 5),
      boundary: clusters.boundary,
      centroids: clusters.centroids,
      untouchedSkills: requiredSkills.filter((skill) => !practisedTopics.has(skill)),
      nextDifficulty: difficultyInfo.nextDifficulty,
      difficultyReason: difficultyInfo.reason,
      model: clusters.model
    }
  });
});

exports.getStudyPlan = asyncHandler(async (req, res) => {
  const days = Math.min(30, Math.max(1, Number(req.query.days) || 7));
  const performances = await Performance.find({ user: req.user.id }).lean();
  const clusters = ml.clusterTopics(performances.flatMap((performance) => performance.weakTopics || []));

  const history = await getScoreHistory(req.user.id);
  const scores = history.map((entry) => entry.score);
  const summary = ml.summarizeHistory(scores);
  const model = ml.trainReadinessModel(scores.map((score, index) => ({
    ...ml.summarizeHistory(scores.slice(0, index + 1)),
    totalInterviews: index + 1,
    label: score >= ml.PASS_MARK
  })));

  const readinessPrediction = ml.predictReadiness(model, { ...summary, totalInterviews: scores.length });
  const plan = await generateStudyPlan({
    role: req.user.targetRole || 'Full Stack Developer',
    weakTopics: clusters.weak.map((topic) => topic.topic).slice(0, 5),
    readiness: readinessPrediction,
    days,
    skillLevel: req.user.experienceLevel || 'Intermediate'
  });

  res.status(200).json({
    success: true,
    readiness: readinessPrediction,
    aiEnabled: ai.isEnabled(),
    plan
  });
});
