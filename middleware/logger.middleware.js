// ==========================================
// /middleware/logger.middleware.js
// ==========================================
const logger = require('../utils/logger');

// Request logging middleware
const requestLogger = (req, res, next) => {
    // Generate a unique request ID
    req.requestId = req.headers['x-request-id'] || require('uuid').v4();

    // Log request
    logger.info(`${req.method} ${req.originalUrl}`, {
        requestId: req.requestId,
        method: req.method,
        url: req.originalUrl,
        query: logger.sanitize(req.query),
        ip: req.ip,
        userAgent: req.headers['user-agent']
    });

    // Track response time
    const start = Date.now();

    // Log response when finished
    res.on('finish', () => {
        const duration = Date.now() - start;
        const level = res.statusCode >= 400 ? 'warn' : 'info';

        logger[level](`${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`, {
            requestId: req.requestId,
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            duration,
            userId: req.user?.id
        });
    });

    next();
};

module.exports = requestLogger;
