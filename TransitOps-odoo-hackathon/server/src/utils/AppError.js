/**
 * utils/AppError.js
 * Custom application error class.
 * All thrown errors should use this class for consistent handling.
 */

export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error description
   * @param {number} statusCode - HTTP status code
   * @param {string} code - Machine-readable error code for client handling
   * @param {Array} errors - Optional validation error details
   */
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', errors = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.isOperational = true; // Operational errors = expected, don't crash server

    // Capture stack trace (V8 only)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Factory: 400 Bad Request
   */
  static badRequest(message, code = 'BAD_REQUEST', errors = []) {
    return new AppError(message, 400, code, errors);
  }

  /**
   * Factory: 401 Unauthorized
   */
  static unauthorized(message = 'Authentication required', code = 'UNAUTHORIZED') {
    return new AppError(message, 401, code);
  }

  /**
   * Factory: 403 Forbidden
   */
  static forbidden(message = 'Access denied', code = 'FORBIDDEN') {
    return new AppError(message, 403, code);
  }

  /**
   * Factory: 404 Not Found
   */
  static notFound(message = 'Resource not found', code = 'NOT_FOUND') {
    return new AppError(message, 404, code);
  }

  /**
   * Factory: 409 Conflict
   */
  static conflict(message, code = 'CONFLICT') {
    return new AppError(message, 409, code);
  }

  /**
   * Factory: 422 Unprocessable Entity (validation)
   */
  static validation(message, errors = [], code = 'VALIDATION_ERROR') {
    return new AppError(message, 422, code, errors);
  }

  /**
   * Factory: 500 Internal Server Error
   */
  static internal(message = 'Internal server error', code = 'INTERNAL_ERROR') {
    return new AppError(message, 500, code);
  }
}

export default AppError;
