// ==========================================
// routes/auth.routes.js
// ==========================================
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authLimiter } = require('../middleware/rate-limit.middleware');
const csrfMiddleware = require('../middleware/csrf.middleware');

// Apply rate limiting to auth routes
router.use(authLimiter);

// Register route
router.post('/register', authController.register);

// Login route
router.post('/login', authController.login);

// CSRF protection for token refresh and logout
router.use(csrfMiddleware);

// Refresh token route
router.post('/refresh', authController.refreshToken);

// Logout route
router.post('/logout', authController.logout);

module.exports = router;
