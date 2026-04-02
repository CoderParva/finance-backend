const express = require('express');
const router = express.Router();
const { authenticate, authorize, ROLES } = require('../middleware/auth.middleware');
const { getAllUsers, getUserById, updateUser, deleteUser, getMe } = require('../controllers/user.controller');

router.use(authenticate);

// GET /api/users/me  - any logged in user can see their own profile
router.get('/me', getMe);

// GET /api/users     - ADMIN only
router.get('/',     authorize(ROLES.ADMIN), getAllUsers);

// GET /api/users/:id - ADMIN only
router.get('/:id',  authorize(ROLES.ADMIN), getUserById);

// PATCH /api/users/:id - ADMIN only
router.patch('/:id', authorize(ROLES.ADMIN), updateUser);

// DELETE /api/users/:id - ADMIN only
router.delete('/:id', authorize(ROLES.ADMIN), deleteUser);

module.exports = router;
