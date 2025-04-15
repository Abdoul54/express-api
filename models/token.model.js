// ==========================================
// models/token.model.js
// ==========================================
class Token {
    constructor(token, userId, fingerprint, expiresIn = '7d') {
        this.token = token;
        this.userId = userId;
        this.fingerprint = fingerprint;
        this.createdAt = Date.now();

        // Calculate expiry date in milliseconds
        const expiryMs = this._parseExpiryString(expiresIn);
        this.expiresAt = this.createdAt + expiryMs;
    }

    _parseExpiryString(expiresIn) {
        const unit = expiresIn.slice(-1);
        const value = parseInt(expiresIn.slice(0, -1));

        switch (unit) {
            case 's': return value * 1000; // seconds
            case 'm': return value * 60 * 1000; // minutes
            case 'h': return value * 60 * 60 * 1000; // hours
            case 'd': return value * 24 * 60 * 60 * 1000; // days
            default: return 7 * 24 * 60 * 60 * 1000; // default 7 days
        }
    }

    isExpired() {
        return Date.now() > this.expiresAt;
    }

    isValid(fingerprint) {
        return !this.isExpired() && this.fingerprint === fingerprint;
    }

    // Static methods
    static async create(token, userId, fingerprint, expiresIn) {
        const tokenObj = new Token(token, userId, fingerprint, expiresIn);
        global.db.refreshTokens.push(tokenObj);
        return tokenObj;
    }

    static async findByToken(token) {
        return global.db.refreshTokens.find(t => t.token === token);
    }

    static async deleteByToken(token) {
        const index = global.db.refreshTokens.findIndex(t => t.token === token);
        if (index !== -1) {
            global.db.refreshTokens.splice(index, 1);
            return true;
        }
        return false;
    }

    static async deleteAllForUser(userId) {
        global.db.refreshTokens = global.db.refreshTokens.filter(t => t.userId !== userId);
        return true;
    }

    static async cleanExpired() {
        const now = Date.now();
        const initialCount = global.db.refreshTokens.length;
        global.db.refreshTokens = global.db.refreshTokens.filter(token => token.expiresAt > now);
        return initialCount - global.db.refreshTokens.length;
    }
}

module.exports = Token;
