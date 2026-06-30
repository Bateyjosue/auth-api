import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUser, userExists, saveUser } from '../store';
import { requireAuth } from '../middleware/auth';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { registerSchema, loginSchema } from '../schemas/auth';
import { logger } from '../logger';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = '15m';

router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    if (userExists(username)) {
      logger.warn('Registration failed', { username, reason: 'already exists' });
      throw new AppError(409, 'Username already exists');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    saveUser(username, passwordHash);

    logger.info('User registered', { username });
    res.status(201).json({ message: 'User created successfully' });
  }),
);

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    const user = findUser(username);
    if (!user) {
      logger.warn('Login failed', { username, reason: 'user not found' });
      throw new AppError(401, 'Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      logger.warn('Login failed', { username, reason: 'wrong password' });
      throw new AppError(401, 'Invalid credentials');
    }

    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
    logger.info('User logged in', { username });
    res.json({ token });
  }),
);

router.get('/profile', requireAuth, (req, res) => {
  const { username } = (req as any).user;
  logger.debug('Profile accessed', { username });
  res.json({ username });
});

export default router;
