const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { evaluateStandaloneAnswer, getEvaluationHistory } = require('../controllers/evaluationController');

router.post('/answer', protect, evaluateStandaloneAnswer);
router.get('/history', protect, getEvaluationHistory);

module.exports = router;
