/**
 * middleware/authorize.js
 * RBAC authorization middleware.
 * Checks if the authenticated user holds the required permission(s).
 */

import { AppError } from '../utils/AppError.js';
import { MESSAGES } from '../constants/messages.js';

/**
 * Require ONE or MORE permissions (AND logic by default, OR with anyOf=true).
 *
 * Usage:
 *   // Single permission
 *   router.get('/', authenticate, authorize('Vehicle.Read'), handler);
 *
 *   // All permissions required (AND)
 *   router.post('/', authenticate, authorize(['Vehicle.Create', 'Driver.Read']), handler);
 *
 *   // Any one of the permissions (OR)
 *   router.get('/', authenticate, authorize(['Report.View', 'Dashboard.View'], true), handler);
 *
 * @param {string|string[]} requiredPermissions
 * @param {boolean} anyOf - If true, user needs at least ONE of the permissions
 */
export const authorize = (requiredPermissions, anyOf = false) => (req, _res, next) => {
  try {
    if (!req.user) {
      throw AppError.unauthorized(MESSAGES.UNAUTHORIZED, 'UNAUTHORIZED');
    }

    const userPermissions = new Set(req.user.permissions || []);
    const required = Array.isArray(requiredPermissions)
      ? requiredPermissions
      : [requiredPermissions];

    const hasAccess = anyOf
      ? required.some((p) => userPermissions.has(p))
      : required.every((p) => userPermissions.has(p));

    if (!hasAccess) {
      throw AppError.forbidden(MESSAGES.FORBIDDEN, 'INSUFFICIENT_PERMISSIONS');
    }

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Allow only the resource owner OR users with an admin permission.
 * @param {string} adminPermission - Permission that bypasses ownership check
 * @param {Function} getOwnerId - (req) => ownerId from request context
 */
export const authorizeOwnerOrAdmin = (adminPermission, getOwnerId) => (req, _res, next) => {
  try {
    if (!req.user) {
      throw AppError.unauthorized(MESSAGES.UNAUTHORIZED, 'UNAUTHORIZED');
    }

    const isAdmin = req.user.permissions?.includes(adminPermission);
    const ownerId = getOwnerId(req);
    const isOwner = String(req.user.id) === String(ownerId);

    if (!isAdmin && !isOwner) {
      throw AppError.forbidden(MESSAGES.FORBIDDEN, 'INSUFFICIENT_PERMISSIONS');
    }

    next();
  } catch (err) {
    next(err);
  }
};

export default { authorize, authorizeOwnerOrAdmin };
