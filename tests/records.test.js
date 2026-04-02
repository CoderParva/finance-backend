require('dotenv').config();
const recordService = require('../src/services/record.service');
const { getDb, run } = require('../src/utils/db');

const TEST_USER_ID = 1;

beforeAll(async () => {
  await getDb();
});

describe('Record Service', () => {

  test('createRecord: creates and returns a record', async () => {
    const record = await recordService.createRecord({
      amount: 1500,
      type: 'INCOME',
      category: 'TestCategory',
      date: '2024-06-01',
      notes: 'Test note',
      userId: TEST_USER_ID,
    });

    expect(record).toBeDefined();
    expect(record.amount).toBe(1500);
    expect(record.type).toBe('INCOME');
    expect(record.category).toBe('TestCategory');
    expect(record.isDeleted).toBe(0);
  });

  test('createRecord: normalizes type to uppercase', async () => {
    const record = await recordService.createRecord({
      amount: 200,
      type: 'expense',
      category: 'Food',
      date: '2024-06-05',
      userId: TEST_USER_ID,
    });

    expect(record.type).toBe('EXPENSE');
  });

  test('getRecords: returns paginated records', async () => {
    const result = await recordService.getRecords({ page: 1, limit: 5 });

    expect(result.records).toBeDefined();
    expect(Array.isArray(result.records)).toBe(true);
    expect(result.pagination).toBeDefined();
    expect(result.pagination.limit).toBe(5);
  });

  test('getRecords: filters by type', async () => {
    const result = await recordService.getRecords({ type: 'INCOME' });
    result.records.forEach(r => {
      expect(r.type).toBe('INCOME');
    });
  });

  test('getRecords: search works on category and notes', async () => {
    await recordService.createRecord({
      amount: 50,
      type: 'EXPENSE',
      category: 'UniqueSearchCategory',
      date: '2024-07-01',
      notes: 'unique search note',
      userId: TEST_USER_ID,
    });

    const result = await recordService.getRecords({ search: 'UniqueSearch' });
    expect(result.records.length).toBeGreaterThan(0);
    expect(result.records[0].category).toBe('UniqueSearchCategory');
  });

  test('getRecordById: returns the correct record', async () => {
    const created = await recordService.createRecord({
      amount: 750,
      type: 'INCOME',
      category: 'Freelance',
      date: '2024-05-10',
      userId: TEST_USER_ID,
    });

    const found = await recordService.getRecordById(created.id);
    expect(found.id).toBe(created.id);
    expect(found.amount).toBe(750);
  });

  test('getRecordById: throws 404 for non-existent record', async () => {
    await expect(
      recordService.getRecordById(999999)
    ).rejects.toMatchObject({ status: 404 });
  });

  test('updateRecord: updates fields correctly', async () => {
    const created = await recordService.createRecord({
      amount: 300,
      type: 'EXPENSE',
      category: 'Utilities',
      date: '2024-05-15',
      userId: TEST_USER_ID,
    });

    const updated = await recordService.updateRecord(created.id, {
      amount: 450,
      notes: 'Updated note',
    });

    expect(updated.amount).toBe(450);
    expect(updated.notes).toBe('Updated note');
    expect(updated.category).toBe('Utilities'); // unchanged
  });

  test('deleteRecord: soft deletes — record not visible after deletion', async () => {
    const created = await recordService.createRecord({
      amount: 100,
      type: 'EXPENSE',
      category: 'ToDelete',
      date: '2024-05-20',
      userId: TEST_USER_ID,
    });

    await recordService.deleteRecord(created.id);

    await expect(
      recordService.getRecordById(created.id)
    ).rejects.toMatchObject({ status: 404 });
  });

  test('deleteRecord: throws 404 for already deleted record', async () => {
    const created = await recordService.createRecord({
      amount: 100,
      type: 'INCOME',
      category: 'DeleteTwice',
      date: '2024-05-21',
      userId: TEST_USER_ID,
    });

    await recordService.deleteRecord(created.id);

    await expect(
      recordService.deleteRecord(created.id)
    ).rejects.toMatchObject({ status: 404 });
  });

});
