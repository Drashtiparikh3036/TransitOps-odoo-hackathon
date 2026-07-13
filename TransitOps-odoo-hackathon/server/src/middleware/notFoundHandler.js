/**
 * middleware/notFoundHandler.js
 * 404 middleware for unmatched routes.
 */

import { AppError } from '../utils/AppError.js';

export const notFoundHandler = (req, _res, next) => {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
};

export default notFoundHandler;
