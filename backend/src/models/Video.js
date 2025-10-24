const mongoose = require('mongoose');

const SourceSchema = new mongoose.Schema(
  {
    quality: {
      type: String,
      enum: ['240p', '360p', '480p', '720p', '1080p', '1440p', '2160p']
    },
    url: String,
    mimeType: String
  },
  { _id: false }
);

const VideoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    videoUrl: {
      type: String,
      required: true
    },
    sources: [SourceSchema],
    thumbnailUrl: String,
    tags: {
      type: [String],
      index: true
    },
    duration: Number,
    views: {
      type: Number,
      default: 0,
      index: true
    },
    likes: {
      type: Number,
      default: 0
    },
    dislikes: {
      type: Number,
      default: 0
    },
    isPaid: {
      type: Boolean,
      default: false
    },
    isPublished: {
      type: Boolean,
      default: true
    },
    s3Key: String,
    metadata: {
      codec: String,
      bitrate: Number,
      width: Number,
      height: Number
    }
  },
  {
    timestamps: true
  }
);

VideoSchema.index({ title: 'text', description: 'text', tags: 'text' });
VideoSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Video', VideoSchema);
