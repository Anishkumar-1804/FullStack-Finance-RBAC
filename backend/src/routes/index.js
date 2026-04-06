'use strict';

const router = require('express').Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/records', require('./recordRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/insights', require('./insightRoutes'));

module.exports = router;
