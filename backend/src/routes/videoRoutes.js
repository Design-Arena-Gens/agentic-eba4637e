const express = require('express');
const multer = require('multer');
const {
  uploadVideo,
  getTrendingVideos,
  listRecentVideos,
  getVideoById,
  incrementView,
  likeVideo,
  dislikeVideo,
  createComment,
  listComments,
  searchVideos,
  autocomplete,
  getRecommendations,
  markPaid,
  deleteVideo
} = require('../controllers/videoController');
const { authenticate, optionalAuth, requireAdmin } = require('../middleware/auth');
const { uploadValidation } = require('../validators/videoValidators');
const validate = require('../middleware/validate');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: Number(process.env.MAX_UPLOAD_BYTES || 500 * 1024 * 1024)
  }
});

router.get('/trending', getTrendingVideos);
router.get('/recent', listRecentVideos);
router.get('/search', searchVideos);
router.get('/autocomplete', autocomplete);
router.get('/:id/recommendations', optionalAuth, getRecommendations);
router.get('/:id', optionalAuth, getVideoById);
router.post('/:id/views', optionalAuth, incrementView);
router.post('/:id/like', authenticate, likeVideo);
router.post('/:id/dislike', authenticate, dislikeVideo);
router.get('/:id/comments', listComments);
router.post('/:id/comments', authenticate, createComment);
router.post(
  '/',
  authenticate,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]),
  uploadValidation,
  validate,
  uploadVideo
);
router.delete('/:id', authenticate, deleteVideo);
router.patch('/:id/paid', authenticate, requireAdmin, markPaid);

module.exports = router;
