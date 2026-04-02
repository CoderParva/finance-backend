const { getDb, run, get, all, lastInsertRowId } = require('../utils/db');

async function createRecord({ amount, type, category, date, notes, userId }) {
  await getDb();

  const id = run(
    `INSERT INTO financial_records (amount, type, category, date, notes, userId)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [amount, type.toUpperCase(), category, date, notes || null, userId]
  );
  return get('SELECT * FROM financial_records WHERE id = ?', [id]);
}

async function getRecords({ type, category, startDate, endDate, search, page = 1, limit = 10 }) {
  await getDb();

  const conditions = ['isDeleted = 0'];
  const params = [];

  if (type) {
    conditions.push('type = ?');
    params.push(type.toUpperCase());
  }
  if (category) {
    conditions.push('LOWER(category) = LOWER(?)');
    params.push(category);
  }
  if (startDate) {
    conditions.push('date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('date <= ?');
    params.push(endDate);
  }
  if (search) {
    conditions.push('(LOWER(category) LIKE LOWER(?) OR LOWER(notes) LIKE LOWER(?))');
    params.push(`%${search}%`, `%${search}%`);
  }

  const where = 'WHERE ' + conditions.join(' AND ');
  const offset = (page - 1) * limit;

  const records = all(
    `SELECT * FROM financial_records ${where} ORDER BY date DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const countResult = get(
    `SELECT COUNT(*) as total FROM financial_records ${where}`,
    params
  );

  return {
    records,
    pagination: {
      total: countResult.total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(countResult.total / limit),
    },
  };
}

async function getRecordById(id) {
  await getDb();
  const record = get('SELECT * FROM financial_records WHERE id = ? AND isDeleted = 0', [id]);
  if (!record) {
    const err = new Error('Record not found');
    err.status = 404;
    throw err;
  }
  return record;
}

async function updateRecord(id, { amount, type, category, date, notes }) {
  await getDb();

  const record = get('SELECT * FROM financial_records WHERE id = ? AND isDeleted = 0', [id]);
  if (!record) {
    const err = new Error('Record not found');
    err.status = 404;
    throw err;
  }

  const updated = {
    amount:   amount   ?? record.amount,
    type:     type     ? type.toUpperCase() : record.type,
    category: category ?? record.category,
    date:     date     ?? record.date,
    notes:    notes    !== undefined ? notes : record.notes,
  };

  run(
    `UPDATE financial_records
     SET amount = ?, type = ?, category = ?, date = ?, notes = ?, updatedAt = datetime('now')
     WHERE id = ?`,
    [updated.amount, updated.type, updated.category, updated.date, updated.notes, id]
  );

  return get('SELECT * FROM financial_records WHERE id = ?', [id]);
}

async function deleteRecord(id) {
  await getDb();

  const record = get('SELECT * FROM financial_records WHERE id = ? AND isDeleted = 0', [id]);
  if (!record) {
    const err = new Error('Record not found');
    err.status = 404;
    throw err;
  }

  run(
    `UPDATE financial_records SET isDeleted = 1, updatedAt = datetime('now') WHERE id = ?`,
    [id]
  );

  return { message: 'Record deleted successfully' };
}

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
