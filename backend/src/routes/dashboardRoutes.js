'use strict';

const router = require('express').Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');
// All roles (VIEWER, ANALYST, ADMIN) can access dashboard endpoints

router.use(authMiddleware);

// GET /api/dashboard/summary
router.get('/summary', dashboardController.getSummary);

// GET /api/dashboard/categories
router.get('/categories', dashboardController.getCategories);

// GET /api/dashboard/trends?period=monthly|weekly
router.get('/trends', dashboardController.getTrends);

// GET /api/dashboard/recent?limit=10
router.get('/recent', dashboardController.getRecent);

module.exports = router;
