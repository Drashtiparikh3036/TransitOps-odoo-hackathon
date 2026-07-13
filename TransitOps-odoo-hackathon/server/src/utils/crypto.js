/**
 * utils/crypto.js
 * Cryptographic utilities: password hashing, token generation.
 */

import bcrypt from 'bcrypt';
import crypto from 'crypto';

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS, 10) || 12;

/**
 * Hash a plaintext password.
 * @param {string} password
 * @returns {Promise<string>} Bcrypt hash
 */
export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_ROUNDS);

/**
 * Compare a plaintext password against a stored hash.
 * @param {string} password
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export const comparePassword = (password, hash) => bcrypt.compare(password, hash);

/**
 * Generate a cryptographically secure random token.
 * @param {number} bytes - Number of bytes (default 32 → 64 hex chars)
 * @returns {string} Hex token
 */
export const generateSecureToken = (bytes = 32) =>
  crypto.randomBytes(bytes).toString('hex');

/**
 * Hash a token (e.g., refresh token, reset token) for database storage.
 * We store the hash, never the raw token.
 * @param {string} token
 * @returns {string} SHA-256 hex digest
 */
export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

/**
 * Generate a random numeric OTP.
 * @param {number} length - OTP digit length (default 6)
 * @returns {string}
 */
export const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  const array = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    otp += digits[array[i] % 10];
  }
  return otp;
};

export default {
  hashPassword,
  comparePassword,
  generateSecureToken,
  hashToken,
  generateOTP,
};
