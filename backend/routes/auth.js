import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { checkAuth } from '../middleware/auth.js';
import { validateRegister, validateLogin } from '../middleware/validation.js';

const router = express.Router();

// Register
router.post('/register', validateRegister, async (req, res, next) => {
    try {
        const { email, password, first_name, last_name } = req.body;

        // Check if user already exists
        const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const result = await pool.query(
            'INSERT INTO users (email, password_hash, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING id, email, first_name, last_name, role',
            [email, hashedPassword, first_name, last_name]
        );

        const user = result.rows[0];

        // Create session
        req.session.user = user;

        res.status(201).json({
            message: 'User registered successfully',
            user,
        });
    } catch (error) {
        next(error);
    }
});

// Login
router.post('/login', validateLogin, async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = result.rows[0];

        // Compare password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Create session
        req.session.user = {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            role: user.role,
        };

        res.status(200).json({
            message: 'Login successful',
            user: req.session.user,
        });
    } catch (error) {
        next(error);
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: 'Logout failed' });
        }
        res.clearCookie('connect.sid');
        res.status(200).json({ message: 'Logout successful' });
    });
});

// Get current user
router.get('/me', checkAuth, (req, res) => {
    res.status(200).json({
        user: req.session.user,
    });
});

export default router;
