const { verifyCsrfToken } = require('../utils/security.utils');
const logger = require('../utils/logger');

// CSRF protection middleware
const csrfMiddleware = (req, res, next) => {
    // Skip CSRF check for login/register routes
    if (req.path === '/login' || req.path === '/register') {
        return next();
    }

    const token = req.headers['x-csrf-token'];
    const sessionId = req.cookies.sessionId;

    if (!verifyCsrfToken(sessionId, token)) {
        logger.security('CSRF token validation failed', {
            requestId: req.requestId,
            ip: req.ip,
            url: req.originalUrl,
            method: req.method,
            hasToken: !!token,
            hasSessionId: !!sessionId
        });

        return res.status(403).json({ message: 'Invalid CSRF token' });
    }

    next();
};

module.exports = csrfMiddleware;
