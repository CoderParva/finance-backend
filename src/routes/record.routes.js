const express = require('express');
const router = express.Router();
const { authenticate, authorize, ROLES } = require('../middleware/auth.middleware');
const {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} = require('../controllers/record.controller');

// All routes require authentication
router.use(authenticate);

// GET /api/records       - VIEWER, ANALYST, ADMIN can view
router.get('/',     authorize(ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN), getRecords);

// GET /api/records/:id   - VIEWER, ANALYST, ADMIN can view
router.get('/:id',  authorize(ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN), getRecordById);

// POST /api/records      - ADMIN only
router.post('/',    authorize(ROLES.ADMIN), createRecord);

// PATCH /api/records/:id - ADMIN only
router.patch('/:id', authorize(ROLES.ADMIN), updateRecord);

// DELETE /api/records/:id - ADMIN only
router.delete('/:id', authorize(ROLES.ADMIN), deleteRecord);

module.exports = router;
