/**
 * config/jwt.js
 * JWT token generation and verification utilities.
 */

import jwt from 'jsonwebtoken';

const {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN = '15m',
  JWT_REFRESH_EXPIRES_IN = '7d',
} = process.env;

if (!JWT_ACCESS_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error('Missing JWT secrets in environment variables');
}

/**
 * Generate a signed JWT access token.
 * @param {object} payload - Data to encode (userId, role, etc.)
 * @returns {string} Signed JWT
 */
export const generateAccessToken = (payload) =>
  jwt.sign(payload, JWT_ACCESS_SECRET, {
    expiresIn: JWT_ACCESS_EXPIRES_IN,
    issuer: 'fleet-management-api',
    audience: 'fleet-management-client',
  });

/**
 * Generate a signed JWT refresh token.
 * @param {object} payload
 * @returns {string} Signed JWT
 */
export const generateRefreshToken = (payload) =>
  jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
    issuer: 'fleet-management-api',
    audience: 'fleet-management-client',
  });

/**
 * Verify a JWT access token.
 * @param {string} token
 * @returns {object} Decoded payload
 * @throws {jwt.JsonWebTokenError}
 */
export const verifyAccessToken = (token) =>
  jwt.verify(token, JWT_ACCESS_SECRET, {
    issuer: 'fleet-management-api',
    audience: 'fleet-management-client',
  });

/**
 * Verify a JWT refresh token.
 * @param {string} token
 * @returns {object} Decoded payload
 * @throws {jwt.JsonWebTokenError}
 */
export const verifyRefreshToken = (token) =>
  jwt.verify(token, JWT_REFRESH_SECRET, {
    issuer: 'fleet-management-api',
    audience: 'fleet-management-client',
  });

/**
 * Decode a JWT without verification (for logging / debugging only).
 * @param {string} token
 * @returns {object|null}
 */
export const decodeToken = (token) => jwt.decode(token);

export default {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  decodeToken,
};
