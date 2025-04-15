// ==========================================
// config/app.js
// ==========================================
const cors = require('cors');

// Production vs Development settings
const configureApp = (app) => {
    // Configure CORS
    app.use(cors({
        origin: process.env.NODE_ENV === 'production'
            ? process.env.ALLOWED_ORIGINS.split(',')
            : 'http://localhost:3000',
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        allowedHeaders: ['Content-Type', 'Authorization', 'x-csrf-token']
    }));

    // Trust proxy if behind load balancer
    if (process.env.NODE_ENV === 'production') {
        app.set('trust proxy', 1);
    }

    return app;
};

module.exports = { configureApp };