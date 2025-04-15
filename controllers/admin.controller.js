// ==========================================
// controllers/admin.controller.js
// ==========================================
const User = require('../models/user.model');
const tokenService = require('../services/token.service');

// Get all users
const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.findAll();

        // Map to safe objects
        const safeUsers = users.map(user => user.toSafeObject());

        res.json({ users: safeUsers });
    } catch (error) {
        next(error);
    }
};

// Revoke all tokens for a user
const revokeUserTokens = async (req, res, next) => {
    try {
        const { userId } = req.params;

        // Check if user exists
        const user = await User.findById(parseInt(userId));
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Revoke all tokens
        await tokenService.revokeAllUserTokens(parseInt(userId));

        res.json({
            message: `All tokens revoked for user ${userId}`,
            user: user.toSafeObject()
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllUsers,
    revokeUserTokens
};
