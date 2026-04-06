'use strict';

const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { error } = require('../utils/response');

/**
 * Verifies the JWT token and attaches the user to req.user.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return error(res, 'No token provided', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      return error(res, 'User not found', 401);
    }

    if (user.status === 'INACTIVE') {
      return error(res, 'Account is inactive', 403);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 'Token expired', 401);
    }
    return error(res, 'Invalid token', 401);
  }
};

module.exports = authMiddleware;
