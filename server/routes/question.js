const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');
const {
  getQuestions,
  getCategoriesOverview,
  toggleQuestionComplete,
  submitPracticeAnswer,
  createQuestion,
  updateQuestion,
  deleteQuestion
} = require('../controllers/questionController');

router.get('/', getQuestions);
router.get('/categories', protect, getCategoriesOverview);
router.post('/practice-submit', protect, submitPracticeAnswer);
router.post('/:id/complete', protect, toggleQuestionComplete);
router.post('/', protect, authorize('admin'), createQuestion);
router.put('/:id', protect, authorize('admin'), updateQuestion);
router.delete('/:id', protect, authorize('admin'), deleteQuestion);

module.exports = router;
