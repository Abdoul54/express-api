// ==========================================
// routes/user.routes.js
// ==========================================
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken } = require('../middleware/auth.middleware');
const { apiLimiter } = require('../middleware/rate-limit.middleware');
const csrfMiddleware = require('../middleware/csrf.middleware');

// Apply rate limiting
router.use(apiLimiter);

// Apply authentication
router.use(authenticateToken);

// Apply CSRF protection
router.use(csrfMiddleware);

// Get user profile
router.get('/profile', userController.getProfile);

// Update user profile
router.put('/profile', userController.updateProfile);

module.exports = router;
