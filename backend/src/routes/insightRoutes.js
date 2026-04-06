'use strict';

const router = require('express').Router();
const insightController = require('../controllers/insightController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// ANALYST and ADMIN can access insights
router.use(authMiddleware, roleMiddleware('ANALYST', 'ADMIN'));

// GET /api/insights/health
router.get('/health', insightController.getHealthScore);

// GET /api/insights/top-category
router.get('/top-category', insightController.getTopCategory);

module.exports = router;
