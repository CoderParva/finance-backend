const { z } = require('zod');
const userService = require('../services/user.service');

const updateSchema = z.object({
  name:     z.string().min(2).optional(),
  role:     z.enum(['VIEWER', 'ANALYST', 'ADMIN']).optional(),
  isActive: z.boolean().optional(),
});

async function getAllUsers(req, res, next) {
  try {
    const data = await userService.getAllUsers();
    return res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

async function getUserById(req, res, next) {
  try {
    const data = await userService.getUserById(Number(req.params.id));
    return res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

async function updateUser(req, res, next) {
  try {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
    }
    const data = await userService.updateUser(Number(req.params.id), parsed.data);
    return res.status(200).json({ success: true, message: 'User updated', data });
  } catch (err) { next(err); }
}

async function deleteUser(req, res, next) {
  try {
    const result = await userService.deleteUser(Number(req.params.id), req.user.id);
    return res.status(200).json({ success: true, message: result.message });
  } catch (err) { next(err); }
}

async function getMe(req, res) {
  return res.status(200).json({ success: true, data: req.user });
}

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, getMe };
