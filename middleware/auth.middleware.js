const { verifyAccessToken } = require('../utils/token.utils');
const User = require('../models/user.model');
const logger = require('../utils/logger');

// Authentication middleware
const authenticateToken = async (req, res, next) => {
    // Get token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        logger.security('Authentication attempt without token', {
            requestId: req.requestId,
            ip: req.ip,
            url: req.originalUrl,
            method: req.method
        });

        return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = verifyAccessToken(token);
    if (!decoded) {
        logger.security('Invalid or expired access token used', {
            requestId: req.requestId,
            ip: req.ip,
            url: req.originalUrl,
            method: req.method
        });

        return res.status(403).json({ message: 'Invalid or expired token' });
    }

    // Get full user data
    const user = await User.findById(decoded.userId);
    if (!user) {
        logger.security('Access token used for non-existent user', {
            requestId: req.requestId,
            userId: decoded.userId,
            ip: req.ip,
            url: req.originalUrl,
            method: req.method
        });

        return res.status(403).json({ message: 'User not found' });
    }

    // Attach user data to request
    req.user = user;

    logger.debug('User authenticated', {
        requestId: req.requestId,
        userId: user.id,
        username: user.username,
        role: user.role
    });

    next();
};

// Authorization middleware
const authorize = (roles = []) => {
    return (req, res, next) => {
        if (!req.user) {
            logger.security('Authorization attempt without authentication', {
                requestId: req.requestId,
                ip: req.ip,
                url: req.originalUrl,
                method: req.method
            });

            return res.status(401).json({ message: 'Authentication required' });
        }

        if (roles.length && !roles.includes(req.user.role)) {
            logger.security('Insufficient permissions for resource', {
                requestId: req.requestId,
                userId: req.user.id,
                username: req.user.username,
                role: req.user.role,
                requiredRoles: roles,
                url: req.originalUrl,
                method: req.method
            });

            return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
        }

        logger.debug('User authorized', {
            requestId: req.requestId,
            userId: req.user.id,
            username: req.user.username,
            role: req.user.role,
            url: req.originalUrl,
            method: req.method
        });

        next();
    };
};

module.exports = {
    authenticateToken,
    authorize
};
