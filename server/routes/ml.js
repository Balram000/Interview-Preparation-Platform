const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const {
  scoreAnswer,
  matchResume,
  getReadiness,
  getRecommendations,
  getStudyPlan
} = require('../controllers/mlController');

router.post('/score', protect, scoreAnswer);
router.post('/score-answer', protect, scoreAnswer);
router.post('/match-resume', protect, matchResume);
router.post('/resume-match', protect, matchResume);
router.get('/readiness', protect, getReadiness);
router.get('/recommendations', protect, getRecommendations);
router.get('/study-plan', protect, getStudyPlan);

module.exports = router;
