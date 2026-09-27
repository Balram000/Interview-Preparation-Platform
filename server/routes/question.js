const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { getQuestions, createQuestion } = require('../controllers/questionController');

router.get('/', getQuestions);
router.post('/', protect, createQuestion);

module.exports = router;
