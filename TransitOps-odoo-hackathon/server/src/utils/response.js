/**
 * utils/response.js
 * Standardized JSON response helpers.
 * Every controller uses these instead of raw res.json().
 */

/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {object} options
 */
export const sendSuccess = (res, {
  message = 'Success',
  data = null,
  meta = null,
  statusCode = 200,
} = {}) => {
  const body = { success: true, message };
  if (data !== null) { body.data = data; }
  if (meta !== null) { body.meta = meta; }
  return res.status(statusCode).json(body);
};

/**
 * Send a created (201) response.
 */
export const sendCreated = (res, { message = 'Created', data = null } = {}) =>
  sendSuccess(res, { message, data, statusCode: 201 });

/**
 * Send a paginated list response.
 * @param {import('express').Response} res
 * @param {Array} data
 * @param {object} pagination - { page, limit, total }
 * @param {string} message
 */
export const sendPaginated = (res, data, pagination, message = 'Data retrieved') => {
  const { page, limit, total } = pagination;
  return sendSuccess(res, {
    message,
    data,
    meta: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      pages: Math.ceil(total / limit),
    },
  });
};

/**
 * Send an error response (for use outside express error handler).
 * @param {import('express').Response} res
 * @param {object} options
 */
export const sendError = (res, {
  message = 'Error',
  errors = [],
  code = 'ERROR',
  statusCode = 400,
} = {}) => {
  const body = { success: false, message, code };
  if (errors.length > 0) { body.errors = errors; }
  return res.status(statusCode).json(body);
};

/**
 * Send a no-content (204) response.
 */
export const sendNoContent = (res) => res.status(204).send();

export default {
  sendSuccess,
  sendCreated,
  sendPaginated,
  sendError,
  sendNoContent,
};
