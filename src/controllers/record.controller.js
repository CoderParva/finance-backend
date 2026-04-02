const { z } = require('zod');
const recordService = require('../services/record.service');

const recordSchema = z.object({
  amount:   z.number().positive('Amount must be positive'),
  type:     z.enum(['INCOME', 'EXPENSE'], { errorMap: () => ({ message: 'Type must be INCOME or EXPENSE' }) }),
  category: z.string().min(1, 'Category is required'),
  date:     z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  notes:    z.string().optional(),
});

const updateSchema = recordSchema.partial();

async function createRecord(req, res, next) {
  try {
    const parsed = recordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const record = await recordService.createRecord({ ...parsed.data, userId: req.user.id });
    return res.status(201).json({ success: true, message: 'Record created', data: record });
  } catch (err) { next(err); }
}

async function getRecords(req, res, next) {
  try {
    const { type, category, startDate, endDate, search, page, limit } = req.query;
    const result = await recordService.getRecords({ type, category, startDate, endDate, search, page, limit });
    return res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getRecordById(req, res, next) {
  try {
    const record = await recordService.getRecordById(Number(req.params.id));
    return res.status(200).json({ success: true, data: record });
  } catch (err) { next(err); }
}

async function updateRecord(req, res, next) {
  try {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const record = await recordService.updateRecord(Number(req.params.id), parsed.data);
    return res.status(200).json({ success: true, message: 'Record updated', data: record });
  } catch (err) { next(err); }
}

async function deleteRecord(req, res, next) {
  try {
    const result = await recordService.deleteRecord(Number(req.params.id));
    return res.status(200).json({ success: true, message: result.message });
  } catch (err) { next(err); }
}

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
