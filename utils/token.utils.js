// ==========================================
// utils/token.utils.js
// ==========================================
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const jwtConfig = require('../config/jwt');
const Token = require('../models/token.model');

// Generate access token
const generateAccessToken = (user) => {
    return jwt.sign(
        { userId: user.id, username: user.username, role: user.role },
        jwtConfig.ACCESS_TOKEN_SECRET,
        { expiresIn: jwtConfig.ACCESS_TOKEN_EXPIRY }
    );
};

// Generate refresh token
const generateRefreshToken = async (user, fingerprint) => {
    const refreshToken = jwt.sign(
        { userId: user.id, tokenId: uuidv4(), fingerprint },
        jwtConfig.REFRESH_TOKEN_SECRET,
        { expiresIn: jwtConfig.REFRESH_TOKEN_EXPIRY }
    );

    // Store refresh token in the database
    await Token.create(refreshToken, user.id, fingerprint, jwtConfig.REFRESH_TOKEN_EXPIRY);

    return refreshToken;
};

// Verify access token
const verifyAccessToken = (token) => {
    try {
        // Check if token is blacklisted first
        if (global.db.blacklistedTokens.has(token)) {
            return null;
        }

        // Verify signature and expiration
        return jwt.verify(token, jwtConfig.ACCESS_TOKEN_SECRET);
    } catch (error) {
        return null;
    }
};

// Verify refresh token
const verifyRefreshToken = async (token, fingerprint) => {
    try {
        // Verify signature and expiration
        const decoded = jwt.verify(token, jwtConfig.REFRESH_TOKEN_SECRET);

        // Check if fingerprint matches
        if (decoded.fingerprint !== fingerprint) {
            return null;
        }

        // Find token in database
        const storedToken = await Token.findByToken(token);
        if (!storedToken || !storedToken.isValid(fingerprint)) {
            return null;
        }

        return { decoded, storedToken };
    } catch (error) {
        return null;
    }
};

// Blacklist an access token
const blacklistToken = (token) => {
    global.db.blacklistedTokens.add(token);

    // Set up a timer to remove the token from blacklist after it expires
    try {
        const decoded = jwt.decode(token);
        if (decoded && decoded.exp) {
            const timeToExpiry = decoded.exp * 1000 - Date.now();
            if (timeToExpiry > 0) {
                setTimeout(() => {
                    global.db.blacklistedTokens.delete(token);
                }, timeToExpiry + 10000); // Add 10s buffer
            }
        }
    } catch (error) {
        console.error('Error decoding token for blacklist cleanup:', error);
    }
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
    blacklistToken
};
