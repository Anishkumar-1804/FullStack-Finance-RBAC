'use strict';

const router = require('express').Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  validateCreateUser,
  validateUpdateUser,
  validateRole,
  validateStatus,
} = require('../validations/userValidation');

// All user management routes require authentication + ADMIN role
router.use(authMiddleware, roleMiddleware('ADMIN'));

// GET  /api/users
router.get('/', userController.getAll);

// POST /api/users
router.post('/', validateCreateUser, userController.create);

// GET  /api/users/:id
router.get('/:id', userController.getOne);

// PATCH /api/users/:id
router.patch('/:id', validateUpdateUser, userController.update);

// DELETE /api/users/:id
router.delete('/:id', userController.remove);

// PATCH /api/users/:id/role
router.patch('/:id/role', validateRole, userController.updateRole);

// PATCH /api/users/:id/status
router.patch('/:id/status', validateStatus, userController.updateStatus);

module.exports = router;
