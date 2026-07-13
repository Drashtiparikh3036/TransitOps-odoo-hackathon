/**
 * middleware/authenticate.js
 * JWT authentication middleware.
 * Attaches the decoded user payload to req.user on success.
 */

import { verifyAccessToken } from '../config/jwt.js';
import { AppError } from '../utils/AppError.js';
import { MESSAGES } from '../constants/messages.js';
import { query } from '../config/database.js';

/**
 * Authenticate middleware.
 * Expects: Authorization: Bearer <token>
 */
export const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized(MESSAGES.AUTH.TOKEN_MISSING, 'TOKEN_MISSING');
    }

    const token = authHeader.slice(7); // Remove "Bearer "

    if (!token) {
      throw AppError.unauthorized(MESSAGES.AUTH.TOKEN_MISSING, 'TOKEN_MISSING');
    }

    // Verify the access token
    const decoded = verifyAccessToken(token);

    // Verify user still exists and is active in DB
    const [user] = await query(
      `SELECT id, email, status, first_name, last_name 
       FROM users 
       WHERE id = ? AND deleted_at IS NULL`,
      [decoded.userId],
    );

    if (!user) {
      throw AppError.unauthorized('User account no longer exists', 'USER_NOT_FOUND');
    }

    if (user.status !== 'active') {
      throw AppError.unauthorized(MESSAGES.AUTH.ACCOUNT_INACTIVE, 'ACCOUNT_INACTIVE');
    }

    // Attach user info to request
    req.user = {
      id: decoded.userId,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      permissions: decoded.permissions || [],
    };

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Optional authentication — does NOT throw if no token present.
 * Useful for routes that behave differently when authenticated.
 */
export const authenticateOptional = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.slice(7);
    if (!token) { return next(); }

    const decoded = verifyAccessToken(token);

    const [user] = await query(
      `SELECT id, email, status FROM users WHERE id = ? AND deleted_at IS NULL`,
      [decoded.userId],
    );

    if (user && user.status === 'active') {
      req.user = {
        id: decoded.userId,
        email: user.email,
        permissions: decoded.permissions || [],
      };
    }

    return next();
  } catch (_err) {
    // Ignore errors — this is optional auth
    return next();
  }
};

export default authenticate;
