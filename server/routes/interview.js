const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const {
  createInterview,
  startInterview,
  submitAnswer,
  completeInterview,
  getInterview,
  getUserInterviews
} = require('../controllers/interviewController');

router.post('/', protect, createInterview);
router.put('/:id/start', protect, startInterview);
router.put('/:id/questions/:questionId', protect, submitAnswer);
router.put('/:id/complete', protect, completeInterview);
router.get('/:id', protect, getInterview);
router.get('/', protect, getUserInterviews);

module.exports = router;
