const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');
const {
  getAdminStats,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getAdminQuestions
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.patch('/users/:id', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/questions', getAdminQuestions);

module.exports = router;
