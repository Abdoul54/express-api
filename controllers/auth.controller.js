const authService = require('../services/auth.service');
const jwtConfig = require('../config/jwt');
const logger = require('../utils/logger');

// Register new user
const register = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        // Log the registration attempt
        logger.debug('Registration attempt', {
            requestId: req.requestId,
            username,
            ip: req.ip
        });

        // Validate input
        if (!username || !password) {
            logger.warn('Registration attempt with missing fields', {
                requestId: req.requestId,
                hasUsername: !!username,
                hasPassword: !!password,
                ip: req.ip
            });

            return res.status(400).json({ message: 'Username and password are required' });
        }

        // Register user
        const user = await authService.register(username, password);

        // Log in the user automatically
        const authData = await authService.login(username, password, req);

        // Set cookies
        setAuthCookies(res, authData.refreshToken, authData.sessionId);

        // Return response
        res.status(201).json({
            message: 'User registered successfully',
            accessToken: authData.accessToken,
            csrfToken: authData.csrfToken,
            user: authData.user
        });
    } catch (error) {
        next(error);
    }
};

// Login user
const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        // Log the login attempt
        logger.debug('Login attempt', {
            requestId: req.requestId,
            username,
            ip: req.ip
        });

        // Login user
        const authData = await authService.login(username, password, req);

        // Set cookies
        setAuthCookies(res, authData.refreshToken, authData.sessionId);

        // Return response
        res.json({
            message: 'Login successful',
            accessToken: authData.accessToken,
            csrfToken: authData.csrfToken,
            user: authData.user
        });
    } catch (error) {
        next(error);
    }
};

// Refresh access token
const refreshToken = async (req, res, next) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        logger.debug('Token refresh attempt', {
            requestId: req.requestId,
            ip: req.ip,
            hasRefreshToken: !!refreshToken
        });

        // Refresh token
        const tokenData = await authService.refreshToken(refreshToken, req);

        // Set new cookies
        setAuthCookies(res, tokenData.refreshToken, tokenData.sessionId);

        // Return new tokens
        res.json({
            accessToken: tokenData.accessToken,
            csrfToken: tokenData.csrfToken
        });
    } catch (error) {
        // Clear cookies on error
        clearAuthCookies(res);
        next(error);
    }
};

// Logout user
const logout = async (req, res, next) => {
    try {
        // Get tokens
        const refreshToken = req.cookies.refreshToken;
        const sessionId = req.cookies.sessionId;
        const authHeader = req.headers['authorization'];
        const accessToken = authHeader && authHeader.split(' ')[1];

        logger.debug('Logout attempt', {
            requestId: req.requestId,
            ip: req.ip,
            hasRefreshToken: !!refreshToken,
            hasAccessToken: !!accessToken
        });

        // Logout
        await authService.logout(accessToken, refreshToken, sessionId, req);

        // Clear cookies
        clearAuthCookies(res);

        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
};

// Helper function to set auth cookies
const setAuthCookies = (res, refreshToken, sessionId) => {
    // Set refresh token cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: jwtConfig.SECURE_COOKIE,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        domain: jwtConfig.COOKIE_DOMAIN
    });

    // Set session ID cookie for CSRF protection
    res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: jwtConfig.SECURE_COOKIE,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        domain: jwtConfig.COOKIE_DOMAIN
    });
};

// Helper function to clear auth cookies
const clearAuthCookies = (res) => {
    res.clearCookie('refreshToken', {
        domain: jwtConfig.COOKIE_DOMAIN
    });
    res.clearCookie('sessionId', {
        domain: jwtConfig.COOKIE_DOMAIN
    });
};

module.exports = {
    register,
    login,
    refreshToken,
    logout
};
