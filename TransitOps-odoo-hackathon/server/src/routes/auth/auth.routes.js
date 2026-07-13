/**
 * routes/auth/auth.routes.js
 * Authentication routes.
 * Prefix: /api/v1/auth
 */

import { Router } from 'express';
import authController from '../../controllers/auth/AuthController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { authRateLimiter } from '../../middleware/rateLimiter.js';
import {
  loginValidation,
  refreshTokenValidation,
  changePasswordValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
} from '../../validators/auth/AuthValidation.js';

const router = Router();

// ── Public Routes ─────────────────────────────────────────────

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user, return access + refresh tokens
 * @access  Public
 */
router.post(
  '/login',
  authRateLimiter,
  loginValidation,
  validate,
  authController.login.bind(authController),
);

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Rotate refresh token, return new access + refresh tokens
 * @access  Public (requires valid refresh token in body)
 */
router.post(
  '/refresh-token',
  refreshTokenValidation,
  validate,
  authController.refreshToken.bind(authController),
);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Send password reset email
 * @access  Public
 */
router.post(
  '/forgot-password',
  authRateLimiter,
  forgotPasswordValidation,
  validate,
  authController.forgotPassword.bind(authController),
);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password using token from email
 * @access  Public (requires valid reset token)
 */
router.post(
  '/reset-password',
  resetPasswordValidation,
  validate,
  authController.resetPassword.bind(authController),
);

// ── Protected Routes ──────────────────────────────────────────

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user's profile + roles + permissions
 * @access  Private
 */
router.get(
  '/me',
  authenticate,
  authController.getProfile.bind(authController),
);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout — revoke current refresh token
 * @access  Private
 */
router.post(
  '/logout',
  authenticate,
  authController.logout.bind(authController),
);

/**
 * @route   POST /api/v1/auth/logout-all
 * @desc    Logout from all devices — revoke all refresh tokens
 * @access  Private
 */
router.post(
  '/logout-all',
  authenticate,
  authController.logoutAll.bind(authController),
);

/**
 * @route   POST /api/v1/auth/change-password
 * @desc    Change password (authenticated user)
 * @access  Private
 */
router.post(
  '/change-password',
  authenticate,
  changePasswordValidation,
  validate,
  authController.changePassword.bind(authController),
);

export default router;
