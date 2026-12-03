const Interview = require('../models/Interview');
const Performance = require('../models/Performance');
const Assessment = require('../models/Assessment');
const Progress = require('../models/Progress');
const Question = require('../models/Question');
const StudyPlan = require('../models/StudyPlan');
const ml = require('../services/mlService');
const asyncHandler = require('../utils/asyncHandler');

exports.getUserAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [
    interviews,
    performances,
    assessments,
    progressDocs,
    totalBankQuestions,
    activePlan
  ] = await Promise.all([
    Interview.find({ user: userId }).sort({ createdAt: 1 }).lean(),
    Performance.find({ user: userId }).lean(),
    Assessment.find({ user: userId }).sort({ createdAt: 1 }).lean(),
    Progress.find({ user: userId }).lean(),
    Question.countDocuments({ isActive: true }),
    StudyPlan.findOne({ user: userId, isActive: true }).lean()
  ]);

  const completedInterviews = interviews.filter((i) => i.status === 'completed');
  const scores = completedInterviews.map((i) => i.totalScore || 0);
  const totalInterviews = completedInterviews.length;
  const averageScore = totalInterviews > 0
    ? Math.round(scores.reduce((sum, s) => sum + s, 0) / totalInterviews)
    : 0;
  const bestScore = totalInterviews > 0 ? Math.max(...scores) : 0;

  // ML readiness + K-means topic clustering
  const summary = ml.summarizeHistory(scores);
  const samples = scores.map((score, idx) => ({
    ...ml.summarizeHistory(scores.slice(0, idx + 1)),
    totalInterviews: idx + 1,
    label: score >= ml.PASS_MARK
  }));
  const readinessModel = ml.trainReadinessModel(samples);
  const readiness = ml.predictReadiness(readinessModel, { ...summary, totalInterviews });
  const difficultyInfo = ml.recommendDifficultyWithReason(
    scores,
    completedInterviews[completedInterviews.length - 1]?.difficulty || req.user.experienceLevel || 'Beginner'
  );

  const allTopicRecords = performances.flatMap((p) => [
    ...(p.weakTopics || []),
    ...(p.strongTopics || [])
  ]);
  const clusters = ml.clusterTopics(allTopicRecords);

  // Score history + readiness trend
  const scoreHistory = completedInterviews.slice(-12).map((interview, index) => ({
    label: `#${index + 1} ${String(interview.role || 'Session').split(' ')[0]}`,
    date: new Date(interview.completedAt || interview.createdAt || Date.now()).toLocaleDateString(),
    score: interview.totalScore || 0,
    role: interview.role || 'Interview',
    difficulty: interview.difficulty || 'Beginner'
  }));

  const readinessTrend = completedInterviews.slice(-12).map((interview, idx) => {
    const sliceScores = scores.slice(0, idx + 1);
    const sliceSummary = ml.summarizeHistory(sliceScores);
    return {
      session: `Session ${idx + 1}`,
      score: interview.totalScore || 0,
      rollingAvg: sliceSummary.average
    };
  });

  // Weekly progress over last 7 days
  const today = new Date();
  const weeklyProgress = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const dayDate = new Date(today);
    dayDate.setHours(0, 0, 0, 0);
    dayDate.setDate(dayDate.getDate() - offset);
    const nextDay = new Date(dayDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const dayInterviews = completedInterviews.filter((i) => {
      const d = new Date(i.completedAt || i.createdAt);
      return d >= dayDate && d < nextDay;
    });
    const dayAssessments = assessments.filter((a) => {
      const d = new Date(a.createdAt);
      return d >= dayDate && d < nextDay;
    });

    const combinedScores = [
      ...dayInterviews.map((i) => i.totalScore || 0),
      ...dayAssessments.map((a) => a.score || 0)
    ];

    weeklyProgress.push({
      day: dayDate.toLocaleDateString('en-US', { weekday: 'short' }),
      sessions: dayInterviews.length + dayAssessments.length,
      avgScore: combinedScores.length > 0
        ? Math.round(combinedScores.reduce((a, b) => a + b, 0) / combinedScores.length)
        : 0
    });
  }

  // Technical vs HR performance comparison
  const technicalInterviews = completedInterviews.filter((i) => i.role !== 'HR Interview' && i.category !== 'HR');
  const hrInterviews = completedInterviews.filter((i) => i.role === 'HR Interview' || i.category === 'HR');
  const techAssessments = assessments.filter((a) => a.type === 'technical_practice' || a.type === 'coding_analysis');
  const hrAssessments = assessments.filter((a) => a.type === 'hr_practice');

  const techScoresAll = [...technicalInterviews.map((i) => i.totalScore || 0), ...techAssessments.map((a) => a.score || 0)];
  const hrScoresAll = [...hrInterviews.map((i) => i.totalScore || 0), ...hrAssessments.map((a) => a.score || 0)];

  const technicalVsHr = [
    {
      name: 'Technical',
      avgScore: techScoresAll.length > 0 ? Math.round(techScoresAll.reduce((a, b) => a + b, 0) / techScoresAll.length) : 0,
      attempts: techScoresAll.length
    },
    {
      name: 'HR & Behavioral',
      avgScore: hrScoresAll.length > 0 ? Math.round(hrScoresAll.reduce((a, b) => a + b, 0) / hrScoresAll.length) : 0,
      attempts: hrScoresAll.length
    }
  ];

  // Topic-wise scores
  const topicScores = [...clusters.strong, ...clusters.weak]
    .slice(0, 10)
    .map((t) => ({ topic: t.topic, score: t.score, attempts: t.attempts || 1 }));

  // Weak topic distribution
  const weakTopicDistribution = clusters.weak.slice(0, 6).map((t) => ({
    name: t.topic,
    value: Math.max(1, 100 - t.score),
    score: t.score
  }));

  // Practice completion
  const completedQuestionCount = progressDocs.reduce(
    (sum, p) => sum + (p.completedQuestions?.length || 0),
    0
  );
  const practiceCompletion = {
    completedQuestions: completedQuestionCount,
    totalQuestions: totalBankQuestions,
    percent: totalBankQuestions > 0 ? Math.min(100, Math.round((completedQuestionCount / totalBankQuestions) * 100)) : 0
  };

  // Upcoming goals from active study plan
  const upcomingGoals = [];
  if (activePlan?.schedule) {
    for (const dayItem of activePlan.schedule) {
      for (const task of dayItem.tasks || []) {
        if (!task.completed && upcomingGoals.length < 4) {
          upcomingGoals.push({
            day: dayItem.day,
            title: task.title,
            type: task.type,
            durationMinutes: task.durationMinutes || 30
          });
        }
      }
    }
  }

  // Recommended practice sessions
  const recommendedSessions = clusters.weak.slice(0, 3).map((w) => ({
    role: req.user.targetRole || 'Full Stack Developer',
    focusTopic: w.topic,
    difficulty: difficultyInfo.nextDifficulty,
    reason: `Score ${w.score}% across ${w.attempts} attempt(s)`
  }));

  if (recommendedSessions.length === 0) {
    recommendedSessions.push({
      role: req.user.targetRole || 'Full Stack Developer',
      focusTopic: req.user.targetRole || 'Core Concepts',
      difficulty: difficultyInfo.nextDifficulty,
      reason: difficultyInfo.reason
    });
  }

  res.status(200).json({
    success: true,
    analytics: {
      summary: {
        totalInterviews,
        averageScore,
        bestScore,
        readinessScore: readiness.score,
        readiness,
        trend: summary.trend,
        improvement: summary.improvement,
        nextDifficulty: difficultyInfo.nextDifficulty,
        difficultyReason: difficultyInfo.reason
      },
      strongTopics: clusters.strong.slice(0, 6),
      weakTopics: clusters.weak.slice(0, 6),
      clusterModel: {
        model: clusters.model,
        boundary: clusters.boundary,
        centroids: clusters.centroids
      },
      recentInterviews: interviews.slice(-6).reverse(),
      scoreHistory,
      readinessTrend,
      weeklyProgress,
      topicScores,
      technicalVsHr,
      weakTopicDistribution,
      practiceCompletion,
      upcomingGoals,
      recommendedSessions,
      studyStreak: activePlan?.streak?.current || 0
    }
  });
});
