const express = require('express');
const router = express.Router();
const { getHRQuestions, getPracticeQuestions, evaluateAnswer } = require('../controllers/hrController');

router.get('/questions', getHRQuestions);
router.get('/practice', getPracticeQuestions);
router.post('/evaluate', evaluateAnswer);

module.exports = router;
