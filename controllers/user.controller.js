// ==========================================
// controllers/user.controller.js
// ==========================================
// Get user profile
const getProfile = async (req, res, next) => {
    try {
        // User is available from auth middleware
        res.json({
            user: req.user.toSafeObject()
        });
    } catch (error) {
        next(error);
    }
};

// Update user profile
const updateProfile = async (req, res, next) => {
    try {
        // In a real app, update user data in database
        // For this example, we just return the current user
        res.json({
            message: 'Profile updated successfully',
            user: req.user.toSafeObject()
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProfile,
    updateProfile
};
