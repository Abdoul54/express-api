// ==========================================
// models/user.model.js
// ==========================================
const bcrypt = require('bcrypt');

class User {
    constructor(id, username, password, role = 'user') {
        this.id = id;
        this.username = username;
        this.role = role;
        this.createdAt = new Date();
        this.setPassword(password);
    }

    async setPassword(password) {
        // Add validation to prevent null/undefined values
        if (!password) {
            throw new Error('Password is required');
        }

        const saltRounds = 12;
        try {
            this.passwordHash = await bcrypt.hash(password, saltRounds);
        } catch (error) {
            console.error('Password hashing error:', error);
            throw new Error('Failed to hash password');
        }
    }


    async verifyPassword(password) {
        return bcrypt.compare(password, this.passwordHash);
    }

    // Returns user data without sensitive information
    toSafeObject() {
        return {
            id: this.id,
            username: this.username,
            role: this.role,
            createdAt: this.createdAt
        };
    }

    // Also ensure the User.create method validates inputs
    static async create(username, password, role = 'user') {
        // Input validation
        if (!username || !password) {
            throw new Error('Username and password are required');
        }

        const newUser = new User(global.db.users.length + 1, username, null, role);
        // Set password as a separate step to ensure proper error handling
        await newUser.setPassword(password);
        global.db.users.push(newUser);
        return newUser;
    }


    static async findById(id) {
        return global.db.users.find(user => user.id === id);
    }

    static async findByUsername(username) {
        return global.db.users.find(user => user.username === username);
    }

    static async findAll() {
        return global.db.users;
    }
}

module.exports = User;
