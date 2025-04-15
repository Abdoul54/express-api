// ==========================================
// config/jwt.js
// ==========================================
// JWT configuration
module.exports = {
    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET || 'access-token-secret',
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || 'refresh-token-secret',
    ACCESS_TOKEN_EXPIRY: '15m', // Short-lived access tokens (15 minutes)
    REFRESH_TOKEN_EXPIRY: '7d', // 7 days
    SECURE_COOKIE: process.env.NODE_ENV === 'production', // Only use secure cookies in production
    COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || 'localhost'
};
