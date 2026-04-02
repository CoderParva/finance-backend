require('dotenv').config();
const dashboardService = require('../src/services/dashboard.service');
const { getDb } = require('../src/utils/db');

beforeAll(async () => {
  await getDb();
});

describe('Dashboard Service', () => {

  test('getSummary: returns totalIncome, totalExpenses, netBalance', async () => {
    const summary = await dashboardService.getSummary();

    expect(summary).toHaveProperty('totalIncome');
    expect(summary).toHaveProperty('totalExpenses');
    expect(summary).toHaveProperty('netBalance');
    expect(summary).toHaveProperty('totalRecords');
    expect(summary.netBalance).toBe(summary.totalIncome - summary.totalExpenses);
  });

  test('getSummary: netBalance is correct arithmetic', async () => {
    const summary = await dashboardService.getSummary();
    expect(summary.netBalance).toBeCloseTo(summary.totalIncome - summary.totalExpenses, 2);
  });

  test('getCategoryTotals: returns array with category, type, total', async () => {
    const cats = await dashboardService.getCategoryTotals();

    expect(Array.isArray(cats)).toBe(true);
    expect(cats.length).toBeGreaterThan(0);
    cats.forEach(c => {
      expect(c).toHaveProperty('category');
      expect(c).toHaveProperty('type');
      expect(c).toHaveProperty('total');
      expect(['INCOME', 'EXPENSE']).toContain(c.type);
    });
  });

  test('getMonthlyTrends: returns months with income, expenses, netBalance', async () => {
    const months = await dashboardService.getMonthlyTrends();

    expect(Array.isArray(months)).toBe(true);
    months.forEach(m => {
      expect(m).toHaveProperty('month');
      expect(m).toHaveProperty('income');
      expect(m).toHaveProperty('expenses');
      expect(m).toHaveProperty('netBalance');
      expect(m.netBalance).toBeCloseTo(m.income - m.expenses, 2);
    });
  });

  test('getWeeklyTrends: returns weeks with correct structure', async () => {
    const weeks = await dashboardService.getWeeklyTrends();

    expect(Array.isArray(weeks)).toBe(true);
    weeks.forEach(w => {
      expect(w).toHaveProperty('week');
      expect(w).toHaveProperty('income');
      expect(w).toHaveProperty('expenses');
      expect(w).toHaveProperty('netBalance');
    });
  });

  test('getRecentActivity: returns limited records with createdBy', async () => {
    const activity = await dashboardService.getRecentActivity(3);

    expect(Array.isArray(activity)).toBe(true);
    expect(activity.length).toBeLessThanOrEqual(3);
    if (activity.length > 0) {
      expect(activity[0]).toHaveProperty('createdBy');
      expect(activity[0]).toHaveProperty('amount');
      expect(activity[0]).toHaveProperty('type');
    }
  });

});
