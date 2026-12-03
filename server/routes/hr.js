const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { getHRQuestions, getPracticeQuestions, evaluateAnswer } = require('../controllers/hrController');

router.get('/questions', protect, getHRQuestions);
router.get('/practice', protect, getPracticeQuestions);
router.post('/evaluate', protect, evaluateAnswer);

module.exports = router;
