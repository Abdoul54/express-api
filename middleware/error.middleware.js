const logger = require('../utils/logger');

// Central error handling middleware
const errorMiddleware = (err, req, res, next) => {
    // Log the error
    logger.error(`Error processing request: ${err.message}`, {
        requestId: req.requestId,
        method: req.method,
        url: req.originalUrl,
        statusCode: err.statusCode || 500,
        error: err.message,
        stack: err.stack,
        userId: req.user?.id
    });

    // Handle different types of errors
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            message: 'Validation Error',
            errors: err.errors
        });
    }

    if (err.name === 'UnauthorizedError') {
        return res.status(401).json({
            message: 'Unauthorized: Invalid token'
        });
    }

    // Default error handler
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        message,
        // Only include error stack in development
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = errorMiddleware;
