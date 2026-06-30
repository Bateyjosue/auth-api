import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUser, userExists, saveUser } from '../store';
import { requireAuth } from '../middleware/auth';
import { AppError, asyncHandler } from '../middleware/errorHandler';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = '15m';

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) throw new AppError(400, 'Username and password are required');
    if (typeof username !== 'string' || typeof password !== 'string') {
      throw new AppError(400, 'Username and password must be strings');
    }
    if (userExists(username)) throw new AppError(409, 'Username already exists');

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    saveUser(username, passwordHash);

    res.status(201).json({ message: 'User created successfully' });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) throw new AppError(400, 'Username and password are required');

    const user = findUser(username);
    if (!user) throw new AppError(401, 'Invalid credentials');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError(401, 'Invalid credentials');

    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
    res.json({ token });
  }),
);

router.get('/profile', requireAuth, (req, res) => {
  const { username } = (req as any).user;
  res.json({ username });
});

export default router;
