const { getDb, get, all } = require('../utils/db');

async function getSummary() {
  await getDb();

  const totals = get(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'INCOME'  THEN amount ELSE 0 END), 0) AS totalIncome,
      COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0) AS totalExpenses,
      COUNT(*) AS totalRecords
    FROM financial_records
    WHERE isDeleted = 0
  `);

  const netBalance = totals.totalIncome - totals.totalExpenses;

  return {
    totalIncome:   totals.totalIncome,
    totalExpenses: totals.totalExpenses,
    netBalance,
    totalRecords:  totals.totalRecords,
  };
}

async function getCategoryTotals() {
  await getDb();

  const rows = all(`
    SELECT
      category,
      type,
      COALESCE(SUM(amount), 0) AS total,
      COUNT(*) AS count
    FROM financial_records
    WHERE isDeleted = 0
    GROUP BY category, type
    ORDER BY total DESC
  `);

  return rows;
}

async function getMonthlyTrends() {
  await getDb();

  const rows = all(`
    SELECT
      strftime('%Y-%m', date) AS month,
      COALESCE(SUM(CASE WHEN type = 'INCOME'  THEN amount ELSE 0 END), 0) AS income,
      COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0) AS expenses,
      COUNT(*) AS transactions
    FROM financial_records
    WHERE isDeleted = 0
    GROUP BY strftime('%Y-%m', date)
    ORDER BY month DESC
    LIMIT 12
  `);

  return rows.map(r => ({
    ...r,
    netBalance: r.income - r.expenses,
  }));
}

async function getRecentActivity(limit = 5) {
  await getDb();

  const rows = all(`
    SELECT
      fr.id, fr.amount, fr.type, fr.category, fr.date, fr.notes,
      u.name AS createdBy
    FROM financial_records fr
    JOIN users u ON fr.userId = u.id
    WHERE fr.isDeleted = 0
    ORDER BY fr.createdAt DESC
    LIMIT ?
  `, [limit]);

  return rows;
}

async function getWeeklyTrends() {
  await getDb();

  const rows = all(`
    SELECT
      strftime('%Y-W%W', date) AS week,
      COALESCE(SUM(CASE WHEN type = 'INCOME'  THEN amount ELSE 0 END), 0) AS income,
      COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0) AS expenses,
      COUNT(*) AS transactions
    FROM financial_records
    WHERE isDeleted = 0
    GROUP BY strftime('%Y-W%W', date)
    ORDER BY week DESC
    LIMIT 8
  `);

  return rows.map(r => ({
    ...r,
    netBalance: r.income - r.expenses,
  }));
}

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity, getWeeklyTrends };
