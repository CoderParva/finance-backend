const dashboardService = require('../services/dashboard.service');

async function getSummary(req, res, next) {
  try {
    const data = await dashboardService.getSummary();
    return res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

async function getCategoryTotals(req, res, next) {
  try {
    const data = await dashboardService.getCategoryTotals();
    return res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

async function getMonthlyTrends(req, res, next) {
  try {
    const data = await dashboardService.getMonthlyTrends();
    return res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

async function getRecentActivity(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 5, 20);
    const data = await dashboardService.getRecentActivity(limit);
    return res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

async function getWeeklyTrends(req, res, next) {
  try {
    const data = await dashboardService.getWeeklyTrends();
    return res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity, getWeeklyTrends };
