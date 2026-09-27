const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { getUserPerformance, getPerformanceByCategory, getOverallStats } = require('../controllers/performanceController');

router.get('/', protect, getUserPerformance);
router.get('/category/:category', protect, getPerformanceByCategory);
router.get('/stats/overall', protect, getOverallStats);

module.exports = router;
