/**
 * services/auth/AuthService.js
 * All authentication business logic.
 * No SQL here — delegates to AuthRepository.
 */

import authRepository from '../../repositories/auth/AuthRepository.js';
import { comparePassword, hashPassword, generateSecureToken, hashToken } from '../../utils/crypto.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../config/jwt.js';
import { sendPasswordResetEmail } from '../../config/mailer.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { addDaysToNow, addMinutesToNow, toMySQLDateTime } from '../../utils/dateHelper.js';
import logger from '../../config/logger.js';

const PASSWORD_RESET_EXPIRES_MIN = parseInt(process.env.PASSWORD_RESET_EXPIRES_MIN, 10) || 30;
const REFRESH_TOKEN_DAYS = 7;

export class AuthService {
  /**
   * Authenticate user with email + password.
   * Returns access token, refresh token, and user data.
   */
  async login({ email, password, ipAddress, userAgent }) {
    const user = await authRepository.findUserByEmail(email);

    // Generic error message to prevent user enumeration
    if (!user) {
      await this.#recordFailedLogin(null, email, ipAddress, userAgent, 'User not found');
      throw AppError.unauthorized(MESSAGES.AUTH.INVALID_CREDENTIALS, 'INVALID_CREDENTIALS');
    }

    if (user.status !== 'active') {
      await authRepository.logLogin({
        userId: user.id,
        ipAddress,
        userAgent,
        status: 'failed',
        failureReason: 'Account inactive',
      });
      throw AppError.unauthorized(MESSAGES.AUTH.ACCOUNT_INACTIVE, 'ACCOUNT_INACTIVE');
    }

    const isPasswordValid = await comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      await authRepository.logLogin({
        userId: user.id,
        ipAddress,
        userAgent,
        status: 'failed',
        failureReason: 'Invalid password',
      });
      throw AppError.unauthorized(MESSAGES.AUTH.INVALID_CREDENTIALS, 'INVALID_CREDENTIALS');
    }

    // Load permissions & roles
    const permissions = await authRepository.getUserPermissions(user.id);
    const roles = await authRepository.getUserRoles(user.id);

    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      permissions,
    };

    const accessToken = generateAccessToken(tokenPayload);

    // Refresh token: raw token sent to client, hash stored in DB
    const rawRefreshToken = generateSecureToken(48);
    const refreshTokenHash = hashToken(rawRefreshToken);
    const refreshTokenExpiry = addDaysToNow(REFRESH_TOKEN_DAYS);

    await authRepository.saveRefreshToken({
      userId: user.id,
      tokenHash: refreshTokenHash,
      expiresAt: toMySQLDateTime(refreshTokenExpiry),
      ipAddress,
      userAgent,
    });

    // Update last login
    await authRepository.updateLastLogin(user.id);

    // Record successful login
    await authRepository.logLogin({
      userId: user.id,
      ipAddress,
      userAgent,
      status: 'success',
      failureReason: null,
    });

    logger.info({ userId: user.id, email: user.email }, 'User logged in');

    return {
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        profilePhoto: user.profile_photo,
        roles: roles.map((r) => r.name),
        permissions,
      },
      accessToken,
      refreshToken: rawRefreshToken,
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    };
  }

  /**
   * Rotate refresh token — invalidate old, issue new.
   */
  async refreshToken({ rawRefreshToken, ipAddress, userAgent }) {
    const tokenHash = hashToken(rawRefreshToken);
    const storedToken = await authRepository.findRefreshToken(tokenHash);

    if (!storedToken) {
      throw AppError.unauthorized(MESSAGES.AUTH.REFRESH_INVALID, 'REFRESH_TOKEN_INVALID');
    }

    if (storedToken.revoked_at) {
      // Possible token reuse attack — revoke all tokens for this user
      logger.warn({ userId: storedToken.user_id }, 'Refresh token reuse detected — revoking all tokens');
      await authRepository.revokeAllUserRefreshTokens(storedToken.user_id);
      throw AppError.unauthorized('Security violation: Token reuse detected', 'TOKEN_REUSE');
    }

    if (new Date(storedToken.expires_at) < new Date()) {
      throw AppError.unauthorized(MESSAGES.AUTH.TOKEN_EXPIRED, 'TOKEN_EXPIRED');
    }

    if (storedToken.user_status !== 'active') {
      throw AppError.unauthorized(MESSAGES.AUTH.ACCOUNT_INACTIVE, 'ACCOUNT_INACTIVE');
    }

    // Revoke old token
    await authRepository.revokeRefreshToken(tokenHash);

    // Load fresh permissions
    const permissions = await authRepository.getUserPermissions(storedToken.user_id);

    // Issue new tokens
    const newAccessToken = generateAccessToken({
      userId: storedToken.user_id,
      email: storedToken.email,
      permissions,
    });

    const newRawRefreshToken = generateSecureToken(48);
    const newRefreshTokenHash = hashToken(newRawRefreshToken);

    await authRepository.saveRefreshToken({
      userId: storedToken.user_id,
      tokenHash: newRefreshTokenHash,
      expiresAt: toMySQLDateTime(addDaysToNow(REFRESH_TOKEN_DAYS)),
      ipAddress,
      userAgent,
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRawRefreshToken,
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    };
  }

  /**
   * Logout — revoke the provided refresh token.
   */
  async logout(rawRefreshToken, userId) {
    if (rawRefreshToken) {
      const tokenHash = hashToken(rawRefreshToken);
      await authRepository.revokeRefreshToken(tokenHash);
    }
    logger.info({ userId }, 'User logged out');
  }

  /**
   * Logout from all devices — revoke all refresh tokens.
   */
  async logoutAll(userId) {
    await authRepository.revokeAllUserRefreshTokens(userId);
    logger.info({ userId }, 'User logged out from all devices');
  }

  /**
   * Change password for an authenticated user.
   */
  async changePassword({ userId, currentPassword, newPassword }) {
    const user = await authRepository.findUserByEmail(
      await this.#getUserEmail(userId),
    );

    const isCurrentValid = await comparePassword(currentPassword, user.password_hash);
    if (!isCurrentValid) {
      throw AppError.badRequest(MESSAGES.AUTH.CURRENT_PASSWORD_WRONG, 'WRONG_PASSWORD');
    }

    if (currentPassword === newPassword) {
      throw AppError.badRequest(
        'New password must be different from current password',
        'SAME_PASSWORD',
      );
    }

    const newHash = await hashPassword(newPassword);
    await authRepository.changePassword(userId, newHash);
    logger.info({ userId }, 'Password changed');
  }

  /**
   * Initiate forgot password — send reset email.
   */
  async forgotPassword({ email, ipAddress }) {
    const user = await authRepository.findUserByEmail(email);

    // Always return success to prevent user enumeration
    if (!user || user.status !== 'active') {
      logger.info({ email }, 'Forgot password requested for non-existent email');
      return;
    }

    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = toMySQLDateTime(addMinutesToNow(PASSWORD_RESET_EXPIRES_MIN));

    await authRepository.savePasswordResetToken({
      userId: user.id,
      tokenHash,
      expiresAt,
      ipAddress,
    });

    // Send reset email
    await sendPasswordResetEmail(
      user.email,
      `${user.first_name} ${user.last_name}`,
      rawToken,
      PASSWORD_RESET_EXPIRES_MIN,
    );

    logger.info({ userId: user.id, email }, 'Password reset email sent');
  }

  /**
   * Reset password using a valid reset token.
   */
  async resetPassword({ token, newPassword }) {
    const tokenHash = hashToken(token);
    const resetRecord = await authRepository.findValidResetToken(tokenHash);

    if (!resetRecord) {
      throw AppError.badRequest(MESSAGES.AUTH.RESET_TOKEN_INVALID, 'INVALID_RESET_TOKEN');
    }

    const newHash = await hashPassword(newPassword);
    await authRepository.resetPassword(resetRecord.user_id, resetRecord.id, newHash);

    logger.info({ userId: resetRecord.user_id }, 'Password reset successfully');
  }

  /**
   * Get the authenticated user's profile.
   */
  async getProfile(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw AppError.notFound(MESSAGES.USER.NOT_FOUND, 'USER_NOT_FOUND');
    }

    const roles = await authRepository.getUserRoles(userId);
    const permissions = await authRepository.getUserPermissions(userId);

    return {
      ...user,
      roles: roles.map((r) => ({ id: r.id, name: r.name, slug: r.slug })),
      permissions,
    };
  }

  // ── Private Helpers ────────────────────────────────────────

  async #getUserEmail(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) { throw AppError.notFound(MESSAGES.USER.NOT_FOUND); }
    return user.email;
  }

  /**
   * Record a failed login attempt.
   * userId may be null when the email does not exist in the system.
   * We still record a null-user failed login to audit brute-force attempts.
   *
   * @param {number|null} userId
   * @param {string|null} email    - email attempted (for description when userId is null)
   * @param {string|null} ipAddress
   * @param {string|null} userAgent
   * @param {string}      reason
   */
  async #recordFailedLogin(userId, email, ipAddress, userAgent, reason) {
    try {
      if (userId) {
        // Known user — log against their account
        await authRepository.logLogin({
          userId,
          ipAddress,
          userAgent,
          status: 'failed',
          failureReason: reason,
        });
      } else {
        // Unknown email — log without a userId using direct query so we still capture it
        const { query } = await import('../../config/database.js');
        await query(
          `INSERT INTO login_history (user_id, ip_address, user_agent, status, failure_reason)
           VALUES (NULL, ?, ?, 'failed', ?)`,
          [ipAddress, userAgent, `${reason} (email: ${email})`],
        );
      }
    } catch (_) {
      // Audit failures must NEVER propagate
    }
  }
}

export default new AuthService();
