'use strict';

/**
 * Global error handler middleware.
 * Catches any unhandled errors thrown in route handlers.
 */
const errorHandler = (err, req, res, next) => {
  console.error('[ErrorHandler]', err);

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const messages = err.errors.map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  return res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
