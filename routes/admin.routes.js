// ==========================================
// routes/admin.routes.js
// ==========================================
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticateToken, authorize } = require('../middleware/auth.middleware');
const { apiLimiter } = require('../middleware/rate-limit.middleware');
const csrfMiddleware = require('../middleware/csrf.middleware');

// Apply rate limiting
router.use(apiLimiter);

// Apply authentication
router.use(authenticateToken);

// Apply CSRF protection
router.use(csrfMiddleware);

// Apply admin authorization to all routes
router.use(authorize(['admin']));

// Get all users
router.get('/users', adminController.getAllUsers);

// Revoke all tokens for a user
router.post('/users/:userId/revoke-tokens', adminController.revokeUserTokens);

module.exports = router;
