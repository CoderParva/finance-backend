const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb, run, get, lastInsertRowId } = require('../utils/db');

const JWT_SECRET = process.env.JWT_SECRET || 'finance_secret';
const JWT_EXPIRES_IN = '7d';

async function register({ name, email, password, role = 'VIEWER' }) {
  await getDb();

  const existing = get('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) {
    const err = new Error('Email already registered');
    err.status = 409;
    throw err;
  }

  const validRoles = ['VIEWER', 'ANALYST', 'ADMIN'];
  if (!validRoles.includes(role.toUpperCase())) {
    const err = new Error(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const hashed = await bcrypt.hash(password, 10);
  const id = run(
    `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
    [name, email, hashed, role.toUpperCase()]
  );
  const user = get('SELECT id, name, email, role, isActive, createdAt FROM users WHERE id = ?', [id]);

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

  return { user, token };
}

async function login({ email, password }) {
  await getDb();

  const user = get('SELECT * FROM users WHERE email = ?', [email]);

  if (!user) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  if (!user.isActive) {
    const err = new Error('Account is deactivated. Contact admin.');
    err.status = 403;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

  const { password: _, ...safeUser } = user;
  return { user: safeUser, token };
}

module.exports = { register, login };
