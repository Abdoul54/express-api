// ==========================================
// config/database.js
// ==========================================
// In a real app, this would connect to MongoDB, PostgreSQL, etc.
const connectDb = () => {
    // Mock database for demo purposes
    global.db = {
        users: [],
        refreshTokens: [],
        blacklistedTokens: new Set()
    };

    console.log('Database connected');
    return Promise.resolve();
};

module.exports = { connectDb };
