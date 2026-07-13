/**
 * middleware/sanitize.js
 * XSS input sanitization middleware.
 * Recursively sanitizes req.body, req.query, and req.params.
 */

import xss from 'xss';

/**
 * Recursively sanitize an object's string values.
 * @param {*} data
 * @returns {*} Sanitized data
 */
const sanitize = (data) => {
  if (typeof data === 'string') {
    return xss(data.trim());
  }

  if (Array.isArray(data)) {
    return data.map(sanitize);
  }

  if (data !== null && typeof data === 'object') {
    return Object.keys(data).reduce((acc, key) => {
      acc[key] = sanitize(data[key]);
      return acc;
    }, {});
  }

  return data;
};

/**
 * Express middleware to sanitize all request inputs.
 */
export const sanitizeRequest = (req, _res, next) => {
  if (req.body) {
    req.body = sanitize(req.body);
  }
  if (req.query) {
    req.query = sanitize(req.query);
  }
  if (req.params) {
    req.params = sanitize(req.params);
  }
  next();
};

export default sanitizeRequest;
