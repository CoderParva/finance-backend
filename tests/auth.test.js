require('dotenv').config();
const bcrypt = require('bcryptjs');
const authService = require('../src/services/auth.service');
const { getDb, run, get } = require('../src/utils/db');

// Use a fresh in-memory-style db for tests by wiping test users before each test
beforeEach(async () => {
  await getDb();
  run(`DELETE FROM users WHERE email LIKE '%test_unit%'`);
});

describe('Auth Service', () => {

  test('register: creates a new user and returns token', async () => {
    const result = await authService.register({
      name: 'Unit Tester',
      email: 'unit_test_register@test_unit.com',
      password: 'password123',
      role: 'VIEWER',
    });

    expect(result.user).toBeDefined();
    expect(result.user.email).toBe('unit_test_register@test_unit.com');
    expect(result.user.role).toBe('VIEWER');
    expect(result.token).toBeDefined();
    expect(typeof result.token).toBe('string');
  });

  test('register: throws 409 if email already exists', async () => {
    await authService.register({
      name: 'Dup User',
      email: 'unit_test_dup@test_unit.com',
      password: 'pass123',
    });

    await expect(
      authService.register({
        name: 'Dup User 2',
        email: 'unit_test_dup@test_unit.com',
        password: 'pass456',
      })
    ).rejects.toMatchObject({ status: 409, message: 'Email already registered' });
  });

  test('register: throws 400 for invalid role', async () => {
    await expect(
      authService.register({
        name: 'Bad Role',
        email: 'unit_test_badrole@test_unit.com',
        password: 'pass123',
        role: 'SUPERUSER',
      })
    ).rejects.toMatchObject({ status: 400 });
  });

  test('login: returns user and token for valid credentials', async () => {
    await authService.register({
      name: 'Login Test',
      email: 'unit_test_login@test_unit.com',
      password: 'mypassword',
      role: 'ANALYST',
    });

    const result = await authService.login({
      email: 'unit_test_login@test_unit.com',
      password: 'mypassword',
    });

    expect(result.user.email).toBe('unit_test_login@test_unit.com');
    expect(result.user.role).toBe('ANALYST');
    expect(result.token).toBeDefined();
    // password should NOT be in response
    expect(result.user.password).toBeUndefined();
  });

  test('login: throws 401 for wrong password', async () => {
    await authService.register({
      name: 'Wrong Pass',
      email: 'unit_test_wrongpass@test_unit.com',
      password: 'correctpass',
    });

    await expect(
      authService.login({
        email: 'unit_test_wrongpass@test_unit.com',
        password: 'wrongpass',
      })
    ).rejects.toMatchObject({ status: 401 });
  });

  test('login: throws 401 for non-existent email', async () => {
    await expect(
      authService.login({
        email: 'nobody_unit@test_unit.com',
        password: 'irrelevant',
      })
    ).rejects.toMatchObject({ status: 401 });
  });

  test('login: throws 403 if user is inactive', async () => {
    await authService.register({
      name: 'Inactive',
      email: 'unit_test_inactive@test_unit.com',
      password: 'pass123',
    });

    run(`UPDATE users SET isActive = 0 WHERE email = 'unit_test_inactive@test_unit.com'`);

    await expect(
      authService.login({
        email: 'unit_test_inactive@test_unit.com',
        password: 'pass123',
      })
    ).rejects.toMatchObject({ status: 403 });
  });

});
