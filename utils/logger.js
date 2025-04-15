// ==========================================
// /utils/logger.js
// ==========================================
const winston = require('winston');
const fs = require('fs');
const path = require('path');

// Ensure log directory exists
const logDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

// Define log format
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
);

// Create logger instance
const logger = winston.createLogger({
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    format: logFormat,
    defaultMeta: { service: 'auth-service' },
    transports: [
        // Write all logs to console
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.printf(
                    info => `${info.timestamp} ${info.level}: ${info.message} ${info.meta ? JSON.stringify(info.meta) : ''}`
                )
            )
        }),
        // Write all logs with level 'info' and below to combined.log
        new winston.transports.File({
            filename: path.join(logDir, 'combined.log'),
            maxsize: 10485760, // 10MB
            maxFiles: 5,
        }),
        // Write all logs with level 'error' and below to error.log
        new winston.transports.File({
            filename: path.join(logDir, 'error.log'),
            level: 'error',
            maxsize: 10485760, // 10MB
            maxFiles: 5,
        }),
        // Write auth-related logs to auth.log
        new winston.transports.File({
            filename: path.join(logDir, 'auth.log'),
            maxsize: 10485760, // 10MB
            maxFiles: 5,
        })
    ],
    // Don't exit on uncaught exceptions
    exitOnError: false
});

// Add security event logging
logger.security = (message, meta = {}) => {
    logger.warn(message, { ...meta, logType: 'SECURITY' });
};

// Add audit logging for important system events
logger.audit = (message, meta = {}) => {
    logger.info(message, { ...meta, logType: 'AUDIT' });
};

// Add specific auth logging
logger.auth = (message, meta = {}) => {
    logger.info(message, { ...meta, logType: 'AUTH' });
};

// Sanitize sensitive data from logs
logger.sanitize = (obj) => {
    if (!obj) return obj;

    const sanitized = { ...obj };

    // List of fields to sanitize
    const sensitiveFields = [
        'password', 'passwordHash', 'token', 'refreshToken',
        'accessToken', 'authorization', 'cookie'
    ];

    // Recursively sanitize objects
    const sanitizeObj = (obj) => {
        if (!obj || typeof obj !== 'object') return;

        Object.keys(obj).forEach(key => {
            // Check if this is a sensitive field
            if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
                obj[key] = '[REDACTED]';
            } else if (typeof obj[key] === 'object') {
                // Recurse into nested objects
                sanitizeObj(obj[key]);
            }
        });
    };

    sanitizeObj(sanitized);
    return sanitized;
};

module.exports = logger;