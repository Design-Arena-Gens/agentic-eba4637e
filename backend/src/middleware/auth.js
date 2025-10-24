const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');

const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : null;

    if (!token) {
      throw new ApiError(401, 'Authentication required');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      throw new ApiError(401, 'User not found');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      next(new ApiError(401, 'Token expired'));
      return;
    }
    next(new ApiError(401, err.message || 'Invalid token'));
  }
};

const optionalAuth = async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (user) {
      req.user = user;
    }
  } catch (err) {
    // ignore invalid token for optional auth
  }
  next();
};

const requirePremium = (req, _res, next) => {
  if (!req.user?.isPremium) {
    return next(new ApiError(402, 'Premium membership required'));
  }
  next();
};

const requireAdmin = (req, _res, next) => {
  if (!req.user?.roles?.includes('admin')) {
    return next(new ApiError(403, 'Admin privileges required'));
  }
  next();
};

module.exports = {
  authenticate,
  optionalAuth,
  requirePremium,
  requireAdmin
};
