// ==========================================
// server.js - Entry Point
// ==========================================
const express = require('express');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const logger = require('./utils/logger');
const requestLogger = require('./middleware/logger.middleware');
const { connectDb } = require('./config/database');
const { configureApp } = require('./config/app');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const adminRoutes = require('./routes/admin.routes');
const errorMiddleware = require('./middleware/error.middleware');

// Initialize Express app
const app = express();

// Apply base middleware
app.use(express.json());
app.use(cookieParser());
app.use(helmet()); // Security headers

// Apply request logging middleware
app.use(requestLogger);

// Configure app
configureApp(app);

// Connect to database
connectDb()
    .then(() => {
        logger.info('Database connected successfully');
    })
    .catch((err) => {
        logger.error('Database connection failed', { error: err.message });
        process.exit(1);
    });

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);

// Error handling middleware (must be last)
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    logger.info(`Server started on port ${PORT}`, {
        port: PORT,
        env: process.env.NODE_ENV || 'development',
        time: new Date().toISOString()
    });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    logger.error('Uncaught exception', { error: err.message, stack: err.stack });

    // Graceful shutdown
    setTimeout(() => {
        process.exit(1);
    }, 1000);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection', {
        reason: reason.toString(),
        stack: reason.stack
    });
});

// Handle shutdown signals
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    // Close server, database connections, etc.
    process.exit(0);
});

process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    // Close server, database connections, etc.
    process.exit(0);
});
