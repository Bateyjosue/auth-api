import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUser, userExists, saveUser, createRefreshToken, consumeRefreshToken, deleteRefreshToken } from '../store';
import { requireAuth } from '../middleware/auth';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { registerSchema, loginSchema } from '../schemas/auth';
import { logger } from '../logger';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts, please try again later' },
});
const SALT_ROUNDS = 10;
const ACCESS_EXPIRY = '15m';
const REFRESH_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

function setRefreshCookie(res: any, token: string): void {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/refresh',
    maxAge: REFRESH_EXPIRY_MS,
  });
}

router.post(
  '/register',
  authLimiter,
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
  authLimiter,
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

    const accessToken = jwt.sign({ username }, JWT_SECRET, { expiresIn: ACCESS_EXPIRY });
    const refreshToken = createRefreshToken(username);
    setRefreshCookie(res, refreshToken);

    logger.info('User logged in', { username });
    res.json({ token: accessToken });
  }),
);

router.post(
  '/api/refresh',
  asyncHandler(async (req, res) => {
    const cookie = req.cookies?.refreshToken;
    if (!cookie) throw new AppError(401, 'Refresh token missing');

    const username = consumeRefreshToken(cookie);
    if (!username) throw new AppError(401, 'Refresh token invalid or expired');

    const accessToken = jwt.sign({ username }, JWT_SECRET, { expiresIn: ACCESS_EXPIRY });
    const newRefreshToken = createRefreshToken(username);
    setRefreshCookie(res, newRefreshToken);

    logger.info('Token refreshed', { username });
    res.json({ token: accessToken });
  }),
);

router.post(
  '/api/logout',
  asyncHandler(async (req, res) => {
    const cookie = req.cookies?.refreshToken;
    if (cookie) {
      deleteRefreshToken(cookie);
      res.clearCookie('refreshToken', { path: '/api/refresh' });
      logger.debug('User logged out');
    }
    res.json({ message: 'Logged out' });
  }),
);

router.get('/profile', requireAuth, (req, res) => {
  const { username } = (req as any).user;
  logger.debug('Profile accessed', { username });
  res.json({ username });
});

export default router;
