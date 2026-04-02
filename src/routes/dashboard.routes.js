const express = require('express');
const router = express.Router();
const { authenticate, authorize, ROLES } = require('../middleware/auth.middleware');
const {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentActivity,
  getWeeklyTrends,
} = require('../controllers/dashboard.controller');

// All dashboard routes require authentication + ANALYST or ADMIN role
router.use(authenticate);
router.use(authorize(ROLES.ANALYST, ROLES.ADMIN));

// GET /api/dashboard/summary          - totals: income, expenses, net balance
router.get('/summary',          getSummary);

// GET /api/dashboard/categories       - breakdown by category
router.get('/categories',       getCategoryTotals);

// GET /api/dashboard/trends/monthly   - monthly income vs expense
router.get('/trends/monthly',   getMonthlyTrends);

// GET /api/dashboard/trends/weekly    - weekly income vs expense
router.get('/trends/weekly',    getWeeklyTrends);

// GET /api/dashboard/recent           - recent transactions
router.get('/recent',           getRecentActivity);

module.exports = router;
