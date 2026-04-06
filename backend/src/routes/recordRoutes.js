'use strict';

const router = require('express').Router();
const recordController = require('../controllers/recordController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { validateCreateRecord, validateUpdateRecord } = require('../validations/recordValidation');

// All record routes require authentication
router.use(authMiddleware);

// GET /api/records  — ANALYST and ADMIN can read
router.get('/', roleMiddleware('ANALYST', 'ADMIN'), recordController.getAll);

// GET /api/records/:id  — ANALYST and ADMIN can read
router.get('/:id', roleMiddleware('ANALYST', 'ADMIN'), recordController.getOne);

// POST /api/records  — ADMIN only
router.post('/', roleMiddleware('ADMIN'), validateCreateRecord, recordController.create);

// PATCH /api/records/:id  — ADMIN only
router.patch('/:id', roleMiddleware('ADMIN'), validateUpdateRecord, recordController.update);

// DELETE /api/records/:id  — ADMIN only
router.delete('/:id', roleMiddleware('ADMIN'), recordController.remove);

module.exports = router;
