const express = require('express');
const router = express.Router();
const { getCodingQuestions, getCodingQuestion, submitCode } = require('../controllers/codingController');

router.get('/', getCodingQuestions);
router.get('/:id', getCodingQuestion);
router.post('/submit', submitCode);

module.exports = router;
