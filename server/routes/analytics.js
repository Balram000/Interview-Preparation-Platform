const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { getUserAnalytics } = require('../controllers/analyticsController');

router.get('/overview', protect, getUserAnalytics);
router.get('/', protect, getUserAnalytics);

module.exports = router;
