'use strict';

const router = require('express').Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../validations/authValidation');
const { authLimiter } = require('../middleware/rateLimiter');

// POST /api/auth/register
router.post('/register', authLimiter, validateRegister, authController.register);

// POST /api/auth/login
router.post('/login', authLimiter, validateLogin, authController.login);

// GET /api/auth/me  (protected)
router.get('/me', authMiddleware, authController.me);

module.exports = router;
