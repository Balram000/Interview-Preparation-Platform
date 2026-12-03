const mongoose = require('mongoose');
const User = require('../models/User');
const Interview = require('../models/Interview');
const Question = require('../models/Question');
const Performance = require('../models/Performance');
const Answer = require('../models/Answer');
const Resume = require('../models/Resume');
const StudyPlan = require('../models/StudyPlan');
const Progress = require('../models/Progress');
const Assessment = require('../models/Assessment');
const aiProvider = require('../services/aiProvider');
const asyncHandler = require('../utils/asyncHandler');

exports.getAdminStats = asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    activeUsers,
    totalInterviews,
    completedInterviews,
    totalQuestions,
    activeQuestions,
    todayInterviews,
    totalResumes,
    totalStudyPlans,
    categoryStats,
    avgScoreResult
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: { $ne: false } }),
    Interview.countDocuments(),
    Interview.countDocuments({ status: 'completed' }),
    Question.countDocuments(),
    Question.countDocuments({ isActive: true }),
    Interview.countDocuments({ createdAt: { $gte: startOfToday } }),
    Resume.countDocuments(),
    StudyPlan.countDocuments(),
    Interview.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 }
    ]),
    Interview.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, avgScore: { $avg: '$totalScore' } } }
    ])
  ]);

  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      activeUsers,
      totalInterviews,
      completedInterviews,
      totalQuestions,
      activeQuestions,
      todayInterviews,
      totalResumes,
      totalStudyPlans,
      topCategory: categoryStats.length > 0 ? categoryStats[0]._id : 'N/A',
      categoryBreakdown: categoryStats.map((c) => ({ category: c._id, count: c.count })),
      averageScore: avgScoreResult.length > 0 ? Math.round(avgScoreResult[0].avgScore) : 0,
      aiStatus: aiProvider.getStatus(),
      databaseStatus: dbStates[mongoose.connection.readyState] || 'unknown'
    }
  });
});

exports.getAllUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.isActive !== undefined && req.query.isActive !== '') {
    filter.isActive = req.query.isActive === 'true';
  }
  if (req.query.search && String(req.query.search).trim()) {
    const regex = new RegExp(String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { targetRole: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    count: users.length,
    users,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });
});

exports.updateUserStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ success: false, message: 'Admins cannot deactivate or demote their own account' });
  }

  const allowedUpdates = {};
  if (typeof req.body.isActive === 'boolean') allowedUpdates.isActive = req.body.isActive;
  if (['user', 'admin'].includes(req.body.role)) allowedUpdates.role = req.body.role;

  const user = await User.findByIdAndUpdate(req.params.id, allowedUpdates, {
    new: true,
    runValidators: true
  }).select('-password');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.status(200).json({ success: true, user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own admin account from the admin panel' });
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  await Promise.all([
    Interview.deleteMany({ user: req.params.id }),
    Performance.deleteMany({ user: req.params.id }),
    Answer.deleteMany({ user: req.params.id }),
    Resume.deleteMany({ user: req.params.id }),
    StudyPlan.deleteMany({ user: req.params.id }),
    Progress.deleteMany({ user: req.params.id }),
    Assessment.deleteMany({ user: req.params.id })
  ]);

  res.status(200).json({
    success: true,
    message: 'User and associated records deleted successfully'
  });
});

exports.getAdminQuestions = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Question.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    questions,
    categories: Question.schema.path('category').enumValues,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });
});
