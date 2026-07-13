/**
 * repositories/auth/AuthRepository.js
 * All SQL queries for authentication.
 * No business logic here.
 */

import { query, withTransaction } from '../../config/database.js';

export class AuthRepository {
  /**
   * Find a user by email (including password hash).
   */
  async findUserByEmail(email) {
    const [user] = await query(
      `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name,
              u.status, u.profile_photo
       FROM users u
       WHERE u.email = ? AND u.deleted_at IS NULL
       LIMIT 1`,
      [email],
    );
    return user || null;
  }

  /**
   * Find a user by ID (safe — no password).
   */
  async findUserById(id) {
    const [user] = await query(
      `SELECT id, first_name, last_name, email, phone, status, 
              profile_photo, gender, date_of_birth, address, last_login_at,
              created_at, updated_at
       FROM users
       WHERE id = ? AND deleted_at IS NULL
       LIMIT 1`,
      [id],
    );
    return user || null;
  }

  /**
   * Get all permissions for a user (via roles).
   */
  async getUserPermissions(userId) {
    const rows = await query(
      `SELECT DISTINCT p.name
       FROM permissions p
       INNER JOIN role_permissions rp ON rp.permission_id = p.id
       INNER JOIN user_roles ur ON ur.role_id = rp.role_id
       WHERE ur.user_id = ?`,
      [userId],
    );
    return rows.map((r) => r.name);
  }

  /**
   * Get roles for a user.
   */
  async getUserRoles(userId) {
    const rows = await query(
      `SELECT r.id, r.name, r.slug
       FROM roles r
       INNER JOIN user_roles ur ON ur.role_id = r.id
       WHERE ur.user_id = ?`,
      [userId],
    );
    return rows;
  }

  /**
   * Store a hashed refresh token.
   */
  async saveRefreshToken({ userId, tokenHash, expiresAt, ipAddress, userAgent }) {
    const result = await query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, tokenHash, expiresAt, ipAddress, userAgent],
    );
    return result.insertId;
  }

  /**
   * Find a refresh token by hash.
   */
  async findRefreshToken(tokenHash) {
    const [token] = await query(
      `SELECT rt.id, rt.user_id, rt.expires_at, rt.revoked_at,
              u.status AS user_status, u.email
       FROM refresh_tokens rt
       INNER JOIN users u ON u.id = rt.user_id
       WHERE rt.token_hash = ?
       LIMIT 1`,
      [tokenHash],
    );
    return token || null;
  }

  /**
   * Revoke a specific refresh token.
   */
  async revokeRefreshToken(tokenHash) {
    await query(
      `UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = ?`,
      [tokenHash],
    );
  }

  /**
   * Revoke ALL refresh tokens for a user (logout everywhere).
   */
  async revokeAllUserRefreshTokens(userId) {
    await query(
      `UPDATE refresh_tokens SET revoked_at = NOW() 
       WHERE user_id = ? AND revoked_at IS NULL`,
      [userId],
    );
  }

  /**
   * Update the last login timestamp.
   */
  async updateLastLogin(userId) {
    await query(
      `UPDATE users SET last_login_at = NOW() WHERE id = ?`,
      [userId],
    );
  }

  /**
   * Save a password reset token.
   */
  async savePasswordResetToken({ userId, tokenHash, expiresAt, ipAddress }) {
    // Invalidate any existing active tokens
    await query(
      `UPDATE password_resets SET used_at = NOW() 
       WHERE user_id = ? AND used_at IS NULL`,
      [userId],
    );

    const result = await query(
      `INSERT INTO password_resets (user_id, token_hash, expires_at, ip_address)
       VALUES (?, ?, ?, ?)`,
      [userId, tokenHash, expiresAt, ipAddress],
    );
    return result.insertId;
  }

  /**
   * Find a valid (unused, unexpired) reset token.
   */
  async findValidResetToken(tokenHash) {
    const [token] = await query(
      `SELECT pr.id, pr.user_id, pr.expires_at,
              u.email, u.first_name, u.last_name
       FROM password_resets pr
       INNER JOIN users u ON u.id = pr.user_id
       WHERE pr.token_hash = ?
         AND pr.used_at IS NULL
         AND pr.expires_at > NOW()
       LIMIT 1`,
      [tokenHash],
    );
    return token || null;
  }

  /**
   * Reset user password and mark token as used (atomic transaction).
   */
  async resetPassword(userId, tokenId, newPasswordHash) {
    return withTransaction(async (conn) => {
      await conn.execute(
        `UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?`,
        [newPasswordHash, userId],
      );
      await conn.execute(
        `UPDATE password_resets SET used_at = NOW() WHERE id = ?`,
        [tokenId],
      );
      // Revoke all refresh tokens on password reset (security)
      await conn.execute(
        `UPDATE refresh_tokens SET revoked_at = NOW() 
         WHERE user_id = ? AND revoked_at IS NULL`,
        [userId],
      );
    });
  }

  /**
   * Change password for authenticated user.
   */
  async changePassword(userId, newPasswordHash) {
    await query(
      `UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?`,
      [newPasswordHash, userId],
    );
    // Revoke all other refresh tokens
    await query(
      `UPDATE refresh_tokens SET revoked_at = NOW() 
       WHERE user_id = ? AND revoked_at IS NULL`,
      [userId],
    );
  }

  /**
   * Log a login attempt.
   */
  async logLogin({ userId, ipAddress, userAgent, status, failureReason }) {
    await query(
      `INSERT INTO login_history (user_id, ip_address, user_agent, status, failure_reason)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, ipAddress, userAgent, status, failureReason || null],
    );
  }

  /**
   * Clean up expired refresh tokens (scheduled cleanup).
   */
  async deleteExpiredTokens() {
    const result = await query(
      `DELETE FROM refresh_tokens WHERE expires_at < NOW()`,
    );
    return result.affectedRows;
  }
}

export default new AuthRepository();
