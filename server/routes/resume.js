const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { analyzeResume } = require('../controllers/resumeController');

router.post('/analyze', protect, analyzeResume);

module.exports = router;
