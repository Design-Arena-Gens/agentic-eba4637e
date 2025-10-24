const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Video = require('../models/Video');

const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatarUrl } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, avatarUrl },
    { new: true }
  ).select('-password');

  res.json({ success: true, user });
});

const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ success: true, notifications });
});

const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }
  res.json({ success: true, notification });
});

const getAdminStats = asyncHandler(async (_req, res) => {
  const [users, videos, premium] = await Promise.all([
    User.countDocuments(),
    Video.countDocuments(),
    User.countDocuments({ isPremium: true })
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers: users,
      totalVideos: videos,
      premiumMembers: premium
    }
  });
});

const listUserVideos = asyncHandler(async (req, res) => {
  const videos = await Video.find({ uploader: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ success: true, videos });
});

module.exports = {
  getProfile,
  updateProfile,
  getNotifications,
  markNotificationRead,
  getAdminStats,
  listUserVideos
};
