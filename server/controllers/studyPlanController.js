const StudyPlan = require('../models/StudyPlan');
const Performance = require('../models/Performance');
const Interview = require('../models/Interview');
const ml = require('../services/mlService');
const aiProvider = require('../services/aiProvider');
const { generateStudyPlan } = require('../services/aiService');
const asyncHandler = require('../utils/asyncHandler');

function computePlanMetrics(plan) {
  let totalTasks = 0;
  let completedTasks = 0;
  const weeklyMap = new Map();

  (plan.schedule || []).forEach((dayItem) => {
    const week = Math.ceil((dayItem.day || 1) / 7);
    if (!weeklyMap.has(week)) {
      weeklyMap.set(week, { week, total: 0, completed: 0 });
    }
    const wStats = weeklyMap.get(week);

    (dayItem.tasks || []).forEach((task) => {
      totalTasks += 1;
      wStats.total += 1;
      if (task.completed) {
        completedTasks += 1;
        wStats.completed += 1;
      }
    });
  });

  const weeklyProgress = Array.from(weeklyMap.values()).map((w) => ({
    week: `Week ${w.week}`,
    completed: w.completed,
    total: w.total,
    percent: w.total > 0 ? Math.round((w.completed / w.total) * 100) : 0
  }));

  return {
    totalTasks,
    completedTasks,
    pendingTasks: Math.max(0, totalTasks - completedTasks),
    completionPercent: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    weeklyProgress
  };
}

exports.createStudyPlan = asyncHandler(async (req, res) => {
  const {
    targetRole = req.user.targetRole || 'Full Stack Developer',
    durationDays = 14,
    dailyHours = 2,
    skillLevel = req.user.experienceLevel || 'Intermediate'
  } = req.body;

  const safeDays = Math.min(60, Math.max(3, Number(durationDays) || 14));
  const safeHours = Math.min(12, Math.max(0.5, Number(dailyHours) || 2));

  const [performances, interviews] = await Promise.all([
    Performance.find({ user: req.user.id }).lean(),
    Interview.find({ user: req.user.id, status: 'completed' }).select('totalScore').lean()
  ]);

  const clusters = ml.clusterTopics(performances.flatMap((p) => p.weakTopics || []));
  const weakTopics = clusters.weak.map((t) => t.topic).slice(0, 6);
  const scores = interviews.map((i) => i.totalScore || 0);
  const summary = ml.summarizeHistory(scores);

  const generatedDays = await generateStudyPlan({
    role: targetRole,
    weakTopics,
    readiness: { score: summary.average },
    days: safeDays,
    dailyHours: safeHours,
    skillLevel
  });

  const normalizedSchedule = (Array.isArray(generatedDays) ? generatedDays : []).map((d, idx) => ({
    day: Number(d.day) || idx + 1,
    title: d.title || `Day ${idx + 1}`,
    topics: Array.isArray(d.topics) ? d.topics : [targetRole],
    tasks: Array.isArray(d.tasks)
      ? d.tasks.map((t) => (
        typeof t === 'string'
          ? { title: t, type: 'technical', durationMinutes: 30, completed: false }
          : {
              title: t.title || 'Study Task',
              type: ['dsa', 'technical', 'hr', 'mock', 'assessment', 'revision'].includes(t.type) ? t.type : 'technical',
              durationMinutes: Number(t.durationMinutes) || 30,
              completed: false
            }
      ))
      : [{ title: `Study ${targetRole}`, type: 'technical', durationMinutes: 45, completed: false }],
    resources: Array.isArray(d.resources) ? d.resources : [],
    isWeeklyAssessment: Boolean(d.isWeeklyAssessment || ((idx + 1) % 7 === 0))
  }));

  await StudyPlan.updateMany({ user: req.user.id, isActive: true }, { $set: { isActive: false } });

  const plan = await StudyPlan.create({
    user: req.user.id,
    targetRole,
    skillLevel,
    durationDays: safeDays,
    dailyHours: safeHours,
    focusTopics: weakTopics,
    schedule: normalizedSchedule,
    source: aiProvider.isEnabled() ? 'ai' : 'ml',
    isActive: true
  });

  res.status(201).json({
    success: true,
    plan,
    metrics: computePlanMetrics(plan)
  });
});

exports.getUserStudyPlans = asyncHandler(async (req, res) => {
  const plans = await StudyPlan.find({ user: req.user.id })
    .sort({ isActive: -1, createdAt: -1 })
    .limit(10)
    .lean();

  const activePlan = plans.find((p) => p.isActive) || plans[0] || null;

  res.status(200).json({
    success: true,
    activePlan,
    metrics: activePlan ? computePlanMetrics(activePlan) : null,
    plans
  });
});

exports.toggleTaskCompletion = asyncHandler(async (req, res) => {
  const { planId, taskId } = req.params;
  const plan = await StudyPlan.findById(planId);

  if (!plan) {
    return res.status(404).json({ success: false, message: 'Study plan not found' });
  }
  if (plan.user.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  let targetTask = null;
  for (const dayItem of plan.schedule) {
    const found = dayItem.tasks.id(taskId);
    if (found) {
      targetTask = found;
      break;
    }
  }

  if (!targetTask) {
    return res.status(404).json({ success: false, message: 'Task not found in study plan' });
  }

  targetTask.completed = !targetTask.completed;
  targetTask.completedAt = targetTask.completed ? new Date() : null;

  if (targetTask.completed) {
    const todayStr = new Date().toISOString().slice(0, 10);
    const lastStr = plan.streak?.lastCompletedDate
      ? new Date(plan.streak.lastCompletedDate).toISOString().slice(0, 10)
      : null;

    if (!lastStr) {
      plan.streak = { current: 1, longest: Math.max(1, plan.streak?.longest || 0), lastCompletedDate: new Date() };
    } else if (lastStr !== todayStr) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const nextCurrent = lastStr === yesterday ? (plan.streak?.current || 0) + 1 : 1;
      plan.streak = {
        current: nextCurrent,
        longest: Math.max(nextCurrent, plan.streak?.longest || 0),
        lastCompletedDate: new Date()
      };
    }
  }

  await plan.save();

  res.status(200).json({
    success: true,
    plan,
    metrics: computePlanMetrics(plan)
  });
});
