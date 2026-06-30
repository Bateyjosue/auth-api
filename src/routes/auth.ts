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
    const { email, password } = req.body;
    if (userExists(email)) {
      logger.warn('Registration failed', { email, reason: 'already exists' });
      throw new AppError(409, 'Email already registered');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    saveUser(email, passwordHash);

    logger.info('User registered', { email });
    res.status(201).json({ message: 'User created successfully' });
  }),
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = findUser(email);
    if (!user) {
      logger.warn('Login failed', { email, reason: 'user not found' });
      throw new AppError(401, 'Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      logger.warn('Login failed', { email, reason: 'wrong password' });
      throw new AppError(401, 'Invalid credentials');
    }

    const accessToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: ACCESS_EXPIRY });
    const refreshToken = createRefreshToken(email);
    setRefreshCookie(res, refreshToken);

    logger.info('User logged in', { email });
    res.json({ token: accessToken });
  }),
);

router.post(
  '/api/refresh',
  asyncHandler(async (req, res) => {
    const cookie = req.cookies?.refreshToken;
    if (!cookie) throw new AppError(401, 'Refresh token missing');

    const email = consumeRefreshToken(cookie);
    if (!email) throw new AppError(401, 'Refresh token invalid or expired');

    const accessToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: ACCESS_EXPIRY });
    const newRefreshToken = createRefreshToken(email);
    setRefreshCookie(res, newRefreshToken);

    logger.info('Token refreshed', { email });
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
  const { email } = (req as any).user;
  logger.debug('Profile accessed', { email });
  res.json({ email });
});

export default router;
