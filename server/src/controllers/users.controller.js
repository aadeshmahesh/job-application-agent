import { getUserByEmail, createUserByEmailId } from "../services/users.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export const getUser = asyncHandler(async (req, res) => {
    const user = getUserByEmail(req.body.email);
    if (!user) {
        return res.status(400).json({ error: 'user not found' });
    }
    res.json(user);
});

export const registerUser = asyncHandler(async (req, res) => {

    if (config.nodeEnv === 'production') {
        return res.status(403).json({
            error: 'Registration is currently closed. Contact admin for access.',
        });
    }

    const { name, email, password } = req.body;

    const existing = await getUserByEmail(email);
    if (existing) {
        return res.status(409).json({ error: 'Email already registered' });
    }


    const passwordHash = await bcrypt.hash(password, 10);

    const user = await createUserByEmailId({ name, email, passwordHash });

    res.status(201).json(user);
});

export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await getUserByEmail(email);
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
        { userId: user.id, email: user.email },
        config.jwtSecret,
        { expiresIn: '24h' }
    );

    res.json({
        message: 'Login successful',
        token,
        user: { id: user.id, name: user.name, email: user.email },
    });
});