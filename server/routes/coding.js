const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const {
  getCodingQuestions,
  getCodingQuestion,
  submitCode,
  getSubmissionHistory
} = require('../controllers/codingController');

router.get('/', protect, getCodingQuestions);
router.get('/history', protect, getSubmissionHistory);
router.get('/:id', protect, getCodingQuestion);
router.post('/submit', protect, submitCode);
router.post('/analyze', protect, submitCode);

module.exports = router;
