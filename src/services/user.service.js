const bcrypt = require('bcryptjs');
const { getDb, run, get, all, lastInsertRowId } = require('../utils/db');

async function getAllUsers() {
  await getDb();
  return all('SELECT id, name, email, role, isActive, createdAt FROM users');
}

async function getUserById(id) {
  await getDb();
  const user = get('SELECT id, name, email, role, isActive, createdAt FROM users WHERE id = ?', [id]);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  return user;
}

async function updateUser(id, { name, role, isActive }) {
  await getDb();

  const user = get('SELECT * FROM users WHERE id = ?', [id]);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  const validRoles = ['VIEWER', 'ANALYST', 'ADMIN'];
  if (role && !validRoles.includes(role.toUpperCase())) {
    const err = new Error(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const updated = {
    name:     name     ?? user.name,
    role:     role     ? role.toUpperCase() : user.role,
    isActive: isActive !== undefined ? (isActive ? 1 : 0) : user.isActive,
  };

  run(
    `UPDATE users SET name = ?, role = ?, isActive = ?, updatedAt = datetime('now') WHERE id = ?`,
    [updated.name, updated.role, updated.isActive, id]
  );

  return get('SELECT id, name, email, role, isActive, createdAt FROM users WHERE id = ?', [id]);
}

async function deleteUser(id, requestingUserId) {
  await getDb();

  if (Number(id) === Number(requestingUserId)) {
    const err = new Error('You cannot delete your own account');
    err.status = 400;
    throw err;
  }

  const user = get('SELECT * FROM users WHERE id = ?', [id]);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  // Soft delete by deactivating
  run(`UPDATE users SET isActive = 0, updatedAt = datetime('now') WHERE id = ?`, [id]);
  return { message: 'User deactivated successfully' };
}

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
