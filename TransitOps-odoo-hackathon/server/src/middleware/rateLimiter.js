/**
 * middleware/rateLimiter.js
 * Rate limiting middleware using express-rate-limit.
 */

import rateLimit from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

const {
  RATE_LIMIT_WINDOW_MS = '900000',
  RATE_LIMIT_MAX_REQUESTS = '100',
  AUTH_RATE_LIMIT_WINDOW_MS = '900000',
  AUTH_RATE_LIMIT_MAX_REQUESTS = '10',
} = process.env;

/**
 * Standard error handler for rate limit exceeded.
 */
const rateLimitHandler = (_req, res) => {
  const error = new AppError(
    'Too many requests. Please slow down and try again later.',
    429,
    'RATE_LIMIT_EXCEEDED',
  );
  res.status(429).json({
    success: false,
    message: error.message,
    code: error.code,
  });
};

/**
 * Global rate limiter – applied to ALL routes.
 */
export const globalRateLimiter = rateLimit({
  windowMs: parseInt(RATE_LIMIT_WINDOW_MS, 10),
  max: parseInt(RATE_LIMIT_MAX_REQUESTS, 10),
  standardHeaders: true,  // Return RateLimit-* headers
  legacyHeaders: false,
  handler: rateLimitHandler,
  skip: (req) => req.path === '/health', // Don't rate-limit health checks
});

/**
 * Auth-specific rate limiter – stricter, applied to /auth routes.
 * Prevents brute-force attacks on login/forgot-password.
 */
export const authRateLimiter = rateLimit({
  windowMs: parseInt(AUTH_RATE_LIMIT_WINDOW_MS, 10),
  max: parseInt(AUTH_RATE_LIMIT_MAX_REQUESTS, 10),
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  keyGenerator: (req) => req.body?.email || req.ip, // Rate-limit by email OR IP
});

/**
 * File upload rate limiter.
 */
export const uploadRateLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 20,              // 20 uploads per minute
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export default { globalRateLimiter, authRateLimiter, uploadRateLimiter };
