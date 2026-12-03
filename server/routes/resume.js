const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const config = require('../config/config');
const { protect } = require('../middlewares/auth');
const { AppError } = require('../middlewares/errorHandler');
const {
  analyzeResume,
  getResumeHistory,
  getResumeById,
  deleteResume
} = require('../controllers/resumeController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.maxUploadSizeBytes
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (file.mimetype === 'application/pdf' && ext === '.pdf') {
      cb(null, true);
    } else {
      cb(new AppError('Only PDF files (.pdf) are allowed', 400));
    }
  }
});

router.post('/analyze', protect, upload.single('resume'), analyzeResume);
router.get('/history', protect, getResumeHistory);
router.get('/:id', protect, getResumeById);
router.delete('/:id', protect, deleteResume);

module.exports = router;
