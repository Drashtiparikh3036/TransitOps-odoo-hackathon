/**
 * middleware/auditLog.js
 * Middleware to record audit entries after successful operations.
 * Use as a route-level middleware after the handler.
 */

import { query } from '../config/database.js';
import logger from '../config/logger.js';
import { AUDIT_ACTION } from '../constants/status.js';

/**
 * Create an audit log entry.
 * Called directly from services or as middleware.
 *
 * @param {object} params
 * @param {number} params.userId - Who performed the action
 * @param {string} params.action - AUDIT_ACTION constant
 * @param {string} params.entity - Table/resource name
 * @param {number|null} params.entityId - The record ID affected
 * @param {object|null} params.oldValues - State before the change
 * @param {object|null} params.newValues - State after the change
 * @param {string|null} params.ipAddress
 * @param {string|null} params.userAgent
 * @param {string|null} params.description - Human-readable summary
 */
export const createAuditLog = async ({
  userId,
  action,
  entity,
  entityId = null,
  oldValues = null,
  newValues = null,
  ipAddress = null,
  userAgent = null,
  description = null,
}) => {
  try {
    await query(
      `INSERT INTO audit_logs 
        (user_id, action, entity, entity_id, old_values, new_values, ip_address, user_agent, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        action,
        entity,
        entityId,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress,
        userAgent,
        description,
      ],
    );
  } catch (err) {
    // Audit log failures must NEVER break the main operation
    logger.error({ err }, 'Failed to write audit log');
  }
};

/**
 * Factory that returns a middleware to log an action after a route completes.
 * @param {string} action - AUDIT_ACTION constant
 * @param {string} entity - Entity/table name
 * @param {Function} getEntityId - Optional function (req) => entityId
 * @param {Function} getDescription - Optional function (req) => string
 */
export const auditMiddleware = (action, entity, getEntityId = null, getDescription = null) =>
  async (req, res, next) => {
    const originalJson = res.json.bind(res);

    res.json = (body) => {
      // Only log on success (2xx)
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        const entityId = getEntityId ? getEntityId(req, body) : null;
        const description = getDescription ? getDescription(req, body) : null;

        createAuditLog({
          userId: req.user.id,
          action,
          entity,
          entityId,
          newValues: req.body || null,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          description,
        }).catch(() => {}); // Fire-and-forget
      }

      return originalJson(body);
    };

    next();
  };

export { AUDIT_ACTION };
export default { createAuditLog, auditMiddleware };
