const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const {
  createStudyPlan,
  getUserStudyPlans,
  toggleTaskCompletion
} = require('../controllers/studyPlanController');

router.post('/', protect, createStudyPlan);
router.get('/', protect, getUserStudyPlans);
router.patch('/:planId/tasks/:taskId', protect, toggleTaskCompletion);

module.exports = router;
