const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const Video = require('../models/Video');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { uploadBufferToS3 } = require('../services/s3Service');

const parseTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags;
  try {
    const parsed = JSON.parse(tags);
    if (Array.isArray(parsed)) return parsed;
  } catch (err) {
    // ignore
  }
  return String(tags)
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const uploadVideo = asyncHandler(async (req, res) => {
  const videoFile = req.files?.video?.[0];
  if (!videoFile) {
    throw new ApiError(400, 'Video file is required');
  }

  const { title, description, tags, duration } = req.body;
  const formattedTags = parseTags(tags);

  const [videoUpload, thumbnailUpload] = await Promise.all([
    uploadBufferToS3({
      buffer: videoFile.buffer,
      mimetype: videoFile.mimetype,
      folder: 'videos'
    }),
    req.files?.thumbnail?.[0]
      ? uploadBufferToS3({
          buffer: req.files.thumbnail[0].buffer,
          mimetype: req.files.thumbnail[0].mimetype,
          folder: 'thumbnails'
        })
      : Promise.resolve(null)
  ]);

  const video = await Video.create({
    title,
    description,
    uploader: req.user._id,
    videoUrl: videoUpload.url,
    s3Key: videoUpload.key,
    thumbnailUrl: thumbnailUpload?.url,
    tags: formattedTags,
    duration: duration ? Number(duration) : undefined,
    sources: [
      {
        quality: req.body.quality || '1080p',
        url: videoUpload.url,
        mimeType: videoFile.mimetype
      }
    ]
  });

  res.status(201).json({ success: true, video });
});

const getTrendingVideos = asyncHandler(async (_req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const videos = await Video.aggregate([
    {
      $match: {
        createdAt: { $gte: sevenDaysAgo },
        isPublished: true
      }
    },
    {
      $sort: { views: -1, createdAt: -1 }
    },
    { $limit: 20 },
    {
      $lookup: {
        from: 'users',
        localField: 'uploader',
        foreignField: '_id',
        as: 'uploader'
      }
    },
    {
      $unwind: '$uploader'
    },
    {
      $project: {
        title: 1,
        thumbnailUrl: 1,
        views: 1,
        createdAt: 1,
        uploader: {
          _id: '$uploader._id',
          name: '$uploader.name',
          avatarUrl: '$uploader.avatarUrl'
        }
      }
    }
  ]);

  res.json({ success: true, videos });
});

const listRecentVideos = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 12);

  const videos = await Video.find({ isPublished: true })
    .populate('uploader', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ success: true, videos });
});

const getVideoById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid video id');
  }

  const video = await Video.findById(id).populate('uploader', 'name avatarUrl');
  if (!video) {
    throw new ApiError(404, 'Video not found');
  }

  if (video.isPaid && (!req.user || !req.user.isPremium)) {
    throw new ApiError(402, 'Premium membership required for this video');
  }

  res.json({ success: true, video });
});

const incrementView = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const video = await Video.findByIdAndUpdate(
    id,
    { $inc: { views: 1 } },
    { new: true }
  );

  if (!video) {
    throw new ApiError(404, 'Video not found');
  }

  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        watchHistory: {
          video: video._id,
          watchedAt: new Date()
        }
      }
    });
  }

  res.json({ success: true, views: video.views });
});

const toggleReaction = async (videoId, userId, action) => {
  const opposite = action === 'like' ? 'dislikedVideos' : 'likedVideos';
  const field = action === 'like' ? 'likedVideos' : 'dislikedVideos';
  const counterField = action === 'like' ? 'likes' : 'dislikes';
  const decrementField = action === 'like' ? 'dislikes' : 'likes';

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const hasReaction = user[field]?.some((id) => id.equals(videoId));
  const hadOpposite = user[opposite]?.some((id) => id.equals(videoId));

  const updates = {
    $pull: { [opposite]: videoId }
  };
  const videoUpdates = {};

  if (hasReaction) {
    updates.$pull[field] = videoId;
    videoUpdates.$inc = { [counterField]: -1 };
  } else {
    updates.$push = { [field]: videoId };
    videoUpdates.$inc = { [counterField]: 1 };
    if (hadOpposite) {
      videoUpdates.$inc[decrementField] = -1;
    }
  }

  await User.findByIdAndUpdate(userId, updates);
  const updatedVideo = await Video.findByIdAndUpdate(videoId, videoUpdates, {
    new: true
  });

  if (!updatedVideo) {
    throw new ApiError(404, 'Video not found');
  }

  if (action === 'like' && !hasReaction) {
    await Notification.create({
      user: updatedVideo.uploader,
      type: 'like',
      message: 'Your video received a new like',
      metadata: { videoId: updatedVideo._id, likerId: userId }
    });
  }

  return updatedVideo;
};

const likeVideo = asyncHandler(async (req, res) => {
  const video = await toggleReaction(req.params.id, req.user._id, 'like');
  res.json({ success: true, video });
});

const dislikeVideo = asyncHandler(async (req, res) => {
  const video = await toggleReaction(req.params.id, req.user._id, 'dislike');
  res.json({ success: true, video });
});

const createComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!content) {
    throw new ApiError(400, 'Comment content is required');
  }

  const video = await Video.findById(id);
  if (!video) {
    throw new ApiError(404, 'Video not found');
  }

  const comment = await Comment.create({
    video: id,
    author: req.user._id,
    content
  });

  if (!req.io) {
    req.io = req.app.get('io');
  }
  req.io.to(String(id)).emit('comment:new', {
    ...comment.toObject(),
    author: {
      _id: req.user._id,
      name: req.user.name,
      avatarUrl: req.user.avatarUrl
    }
  });

  await Notification.create({
    user: video.uploader,
    type: 'comment',
    message: `${req.user.name} commented on your video`,
    metadata: { videoId: video._id, commentId: comment._id }
  });

  res.status(201).json({ success: true, comment });
});

const listComments = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ video: req.params.id })
    .populate('author', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ success: true, comments });
});

const searchVideos = asyncHandler(async (req, res) => {
  const { query } = req.query;
  if (!query) {
    return res.json({ success: true, videos: [] });
  }

  const videos = await Video.find({
    $text: { $search: query },
    isPublished: true
  })
    .sort({ score: { $meta: 'textScore' } })
    .limit(20)
    .select('title thumbnailUrl views createdAt');

  res.json({ success: true, videos });
});

const autocomplete = asyncHandler(async (req, res) => {
  const { query } = req.query;
  if (!query) {
    return res.json({ success: true, suggestions: [] });
  }

  const suggestions = await Video.aggregate([
    {
      $match: {
        title: { $regex: query, $options: 'i' }
      }
    },
    { $sort: { views: -1 } },
    { $limit: 10 },
    {
      $project: {
        _id: 1,
        title: 1
      }
    }
  ]);

  res.json({ success: true, suggestions });
});

const getRecommendations = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.json({ success: true, videos: [] });
  }

  const user = await User.findById(req.user._id)
    .populate('watchHistory.video', 'tags')
    .select('watchHistory');

  const recentHistory = user?.watchHistory?.slice(-10) || [];
  const tags = recentHistory
    .map((item) => (item.video?.tags || []))
    .flat();

  const excludeIds = recentHistory.map((item) => item.video?._id).filter(Boolean);

  const videos = await Video.find({
    ...(tags.length ? { tags: { $in: tags } } : {}),
    ...(excludeIds.length ? { _id: { $nin: excludeIds } } : {}),
    isPublished: true
  })
    .sort({ views: -1 })
    .limit(12)
    .populate('uploader', 'name avatarUrl');

  res.json({ success: true, videos });
});

const markPaid = asyncHandler(async (req, res) => {
  const video = await Video.findByIdAndUpdate(
    req.params.id,
    { isPaid: req.body.isPaid === true || req.body.isPaid === 'true' },
    { new: true }
  );

  if (!video) {
    throw new ApiError(404, 'Video not found');
  }

  res.json({ success: true, video });
});

const deleteVideo = asyncHandler(async (req, res) => {
  const video = await Video.findOne({ _id: req.params.id, uploader: req.user._id });
  if (!video) {
    throw new ApiError(404, 'Video not found');
  }

  await video.deleteOne();
  res.json({ success: true });
});

module.exports = {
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
};
