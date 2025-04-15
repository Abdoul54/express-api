// ==========================================
// services/token.service.js
// ==========================================
const Token = require('../models/token.model');

class TokenService {
    /**
     * Clean up expired tokens
     */
    async cleanExpiredTokens() {
        const removedCount = await Token.cleanExpired();
        return { removedCount };
    }

    /**
     * Revoke all tokens for a user
     */
    async revokeAllUserTokens(userId) {
        await Token.deleteAllForUser(userId);
        return { success: true };
    }
}

module.exports = new TokenService();
