const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { getMe, updateProfile } = require('../controllers/authController');
const { validate } = require('../middlewares/validator');
const { updateProfileValidation } = require('../validators/authValidator');

router.get('/profile', protect, getMe);
router.put('/profile', protect, updateProfileValidation, validate, updateProfile);

module.exports = router;
