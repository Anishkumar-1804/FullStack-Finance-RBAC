'use strict';

const { error } = require('../utils/response');

/**
 * Returns middleware that restricts access to the given roles.
 * Usage: roleMiddleware('ADMIN') or roleMiddleware('ADMIN', 'ANALYST')
 */
const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 'Unauthorized', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return error(
        res,
        `Access denied. Required role(s): ${allowedRoles.join(', ')}`,
        403
      );
    }

    next();
  };
};

module.exports = roleMiddleware;
