const { Server } = require('socket.io');
const Comment = require('../models/Comment');

const configureSocket = (server, corsOrigin) => {
  const io = new Server(server, {
    cors: {
      origin: corsOrigin,
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    socket.on('room:join', (videoId) => {
      socket.join(String(videoId));
    });

    socket.on('comment:typing', ({ videoId, user }) => {
      socket.to(String(videoId)).emit('comment:typing', { user });
    });

    socket.on('comment:fetch-latest', async (videoId) => {
      const latest = await Comment.find({ video: videoId })
        .populate('author', 'name avatarUrl')
        .sort({ createdAt: -1 })
        .limit(1);
      socket.emit('comment:latest', latest[0]);
    });
  });

  return io;
};

module.exports = configureSocket;
