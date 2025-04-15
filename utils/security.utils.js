// ==========================================
// utils/security.utils.js
// ==========================================
const csrf = require('csrf');
const csrfProtection = new csrf();

// CSRF token storage - in production use Redis or similar
const csrfTokens = {};

// Generate device fingerprint
const generateFingerprint = (req) => {
    const userAgent = req.headers['user-agent'] || '';
    const ip = req.ip || '';
    return Buffer.from(`${userAgent}${ip}`).toString('base64');
};

// Generate CSRF token
const generateCsrfToken = (sessionId) => {
    const csrfToken = csrfProtection.create(sessionId);
    csrfTokens[sessionId] = csrfToken;
    return csrfToken;
};

// Verify CSRF token
const verifyCsrfToken = (sessionId, token) => {
    return sessionId &&
        token &&
        csrfTokens[sessionId] &&
        csrfProtection.verify(csrfTokens[sessionId], token);
};

// Clean up CSRF token
const cleanupCsrfToken = (sessionId) => {
    if (sessionId && csrfTokens[sessionId]) {
        delete csrfTokens[sessionId];
        return true;
    }
    return false;
};

module.exports = {
    generateFingerprint,
    generateCsrfToken,
    verifyCsrfToken,
    cleanupCsrfToken,
    csrfTokens
};
