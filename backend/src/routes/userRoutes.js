const express = require('express');
const {
  getProfile,
  updateProfile,
  getNotifications,
  markNotificationRead,
  getAdminStats,
  listUserVideos
} = require('../controllers/userController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/me', authenticate, getProfile);
router.put('/me', authenticate, updateProfile);
router.get('/me/videos', authenticate, listUserVideos);
router.get('/notifications', authenticate, getNotifications);
router.patch('/notifications/:id/read', authenticate, markNotificationRead);
router.get('/admin/stats', authenticate, requireAdmin, getAdminStats);

module.exports = router;
