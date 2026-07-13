/**
 * middleware/errorHandler.js
 * Centralized error handling middleware.
 * Must be registered LAST in the middleware chain.
 */

import logger from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

/**
 * Determine if the MySQL error is a known operational error.
 * @param {Error} err
 * @returns {AppError|null}
 */
const handleMySQLError = (err) => {
  // Duplicate entry
  if (err.code === 'ER_DUP_ENTRY') {
    const match = err.message.match(/for key '(.+?)'/);
    const key = match ? match[1] : 'record';
    return AppError.conflict(`Duplicate entry: ${key} already exists`, 'DUPLICATE_ENTRY');
  }

  // Foreign key constraint violation
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return AppError.conflict(
      'Cannot delete this record because it is referenced by other records',
      'FOREIGN_KEY_CONSTRAINT',
    );
  }

  // Foreign key reference not found
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return AppError.badRequest(
      'Referenced resource does not exist',
      'INVALID_REFERENCE',
    );
  }

  // Data too long
  if (err.code === 'ER_DATA_TOO_LONG') {
    return AppError.badRequest('Input data exceeds maximum allowed length', 'DATA_TOO_LONG');
  }

  return null;
};

/**
 * Handle JWT errors.
 * @param {Error} err
 * @returns {AppError|null}
 */
const handleJWTError = (err) => {
  if (err.name === 'JsonWebTokenError') {
    return AppError.unauthorized('Invalid authentication token', 'TOKEN_INVALID');
  }
  if (err.name === 'TokenExpiredError') {
    return AppError.unauthorized('Session expired. Please log in again.', 'TOKEN_EXPIRED');
  }
  if (err.name === 'NotBeforeError') {
    return AppError.unauthorized('Token not yet active', 'TOKEN_NOT_ACTIVE');
  }
  return null;
};

/**
 * Handle Multer errors.
 * @param {Error} err
 * @returns {AppError|null}
 */
const handleMulterError = (err) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return AppError.badRequest(
      `File too large. Maximum size is ${parseInt(process.env.UPLOAD_MAX_FILE_SIZE, 10) / 1024 / 1024}MB`,
      'FILE_TOO_LARGE',
    );
  }
  if (err.code === 'LIMIT_FILE_COUNT') {
    return AppError.badRequest('Too many files uploaded at once', 'TOO_MANY_FILES');
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return AppError.badRequest(`Unexpected file field: ${err.field}`, 'UNEXPECTED_FIELD');
  }
  return null;
};

/**
 * Global error handler middleware.
 * eslint-disable-next-line no-unused-vars
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  // Attempt to convert known error types to AppError
  let error = err;

  if (!(error instanceof AppError)) {
    const mysqlError = handleMySQLError(err);
    const jwtError = handleJWTError(err);
    const multerError = handleMulterError(err);

    if (mysqlError) {
      error = mysqlError;
    } else if (jwtError) {
      error = jwtError;
    } else if (multerError) {
      error = multerError;
    } else {
      // Unknown / programming error
      logger.error(
        {
          err,
          method: req.method,
          url: req.url,
          userId: req.user?.id,
        },
        'Unhandled error',
      );

      // In production, hide internals
      if (process.env.NODE_ENV === 'production') {
        error = AppError.internal();
      } else {
        error = new AppError(err.message || 'Internal server error', 500, 'INTERNAL_ERROR');
        error.stack = err.stack;
      }
    }
  }

  if (error.statusCode >= 500) {
    logger.error(
      { err: error, method: req.method, url: req.url, userId: req.user?.id },
      error.message,
    );
  } else {
    logger.warn(
      { err: error, method: req.method, url: req.url, userId: req.user?.id },
      error.message,
    );
  }

  const response = {
    success: false,
    message: error.message,
    code: error.code || 'ERROR',
  };

  if (error.errors && error.errors.length > 0) {
    response.errors = error.errors;
  }

  if (process.env.NODE_ENV === 'development' && error.stack) {
    response.stack = error.stack;
  }

  return res.status(error.statusCode || 500).json(response);
};

export default errorHandler;
