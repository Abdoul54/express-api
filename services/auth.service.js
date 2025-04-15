const { v4: uuidv4 } = require('uuid');
const User = require('../models/user.model');
const Token = require('../models/token.model');
const jwtConfig = require('../config/jwt');
const tokenUtils = require('../utils/token.utils');
const securityUtils = require('../utils/security.utils');
const logger = require('../utils/logger');

class AuthService {
    /**
     * User registration
     */
    async register(username, password) {
        // Check if username already exists
        const existingUser = await User.findByUsername(username);
        if (existingUser) {
            logger.security('Registration attempt with existing username', { username });
            const error = new Error('Username already exists');
            error.statusCode = 409;
            throw error;
        }

        // Create new user
        const user = await User.create(username, password);

        logger.audit('New user registered', {
            userId: user.id,
            username: user.username
        });

        return user;
    }

    /**
     * User login
     */
    async login(username, password, req) {
        // Find user
        const user = await User.findByUsername(username);
        if (!user) {
            logger.security('Failed login attempt - user not found', {
                username,
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });

            const error = new Error('Invalid username or password');
            error.statusCode = 401;
            throw error;
        }

        // Verify password
        const passwordValid = await user.verifyPassword(password);
        if (!passwordValid) {
            logger.security('Failed login attempt - invalid password', {
                username,
                userId: user.id,
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });

            const error = new Error('Invalid username or password');
            error.statusCode = 401;
            throw error;
        }

        // Generate session ID for CSRF protection
        const sessionId = uuidv4();
        const csrfToken = securityUtils.generateCsrfToken(sessionId);

        // Generate device fingerprint
        const fingerprint = securityUtils.generateFingerprint(req);

        // Generate tokens
        const accessToken = tokenUtils.generateAccessToken(user);
        const refreshToken = await tokenUtils.generateRefreshToken(user, fingerprint);

        logger.auth('User login successful', {
            userId: user.id,
            username: user.username,
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });

        return {
            accessToken,
            refreshToken,
            sessionId,
            csrfToken,
            user: user.toSafeObject()
        };
    }

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken, req) {
        if (!refreshToken) {
            logger.security('Token refresh attempt without refresh token', {
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });

            const error = new Error('Refresh token required');
            error.statusCode = 401;
            throw error;
        }

        // Generate fingerprint
        const fingerprint = securityUtils.generateFingerprint(req);

        // Verify refresh token
        const refreshTokenData = await tokenUtils.verifyRefreshToken(refreshToken, fingerprint);
        if (!refreshTokenData) {
            logger.security('Invalid refresh token used', {
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });

            const error = new Error('Invalid refresh token');
            error.statusCode = 403;
            throw error;
        }

        // Get user from decoded token
        const user = await User.findById(refreshTokenData.decoded.userId);
        if (!user) {
            logger.security('Refresh token used for non-existent user', {
                userId: refreshTokenData.decoded.userId,
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });

            const error = new Error('User not found');
            error.statusCode = 403;
            throw error;
        }

        // Delete old refresh token
        await Token.deleteByToken(refreshToken);

        // Generate new tokens
        const newAccessToken = tokenUtils.generateAccessToken(user);
        const newRefreshToken = await tokenUtils.generateRefreshToken(user, fingerprint);

        // Generate new CSRF token
        const newSessionId = uuidv4();
        const newCsrfToken = securityUtils.generateCsrfToken(newSessionId);

        logger.auth('Access token refreshed', {
            userId: user.id,
            username: user.username,
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            sessionId: newSessionId,
            csrfToken: newCsrfToken
        };
    }

    /**
     * Logout user
     */
    async logout(accessToken, refreshToken, sessionId, req) {
        // Track the user ID for logging if possible
        let userId = null;

        try {
            // Try to extract user ID from access token
            if (accessToken) {
                const decoded = tokenUtils.verifyAccessToken(accessToken);
                if (decoded) {
                    userId = decoded.userId;
                }
            }

            // If we couldn't get it from access token, try refresh token
            if (!userId && refreshToken) {
                const tokenData = await Token.findByToken(refreshToken);
                if (tokenData) {
                    userId = tokenData.userId;
                }
            }

            // Blacklist access token if it exists
            if (accessToken) {
                tokenUtils.blacklistToken(accessToken);
            }

            // Remove refresh token from storage
            if (refreshToken) {
                await Token.deleteByToken(refreshToken);
            }

            // Clean up CSRF token
            if (sessionId) {
                securityUtils.cleanupCsrfToken(sessionId);
            }

            logger.auth('User logged out', {
                userId,
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });

            return { success: true };
        } catch (error) {
            logger.error('Error during logout', {
                userId,
                error: error.message,
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });

            throw error;
        }
    }
}

module.exports = new AuthService();
