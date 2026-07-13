/**
 * repositories/audit/AuditRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class AuditRepository {
  async findAll({ page, limit, userId, action, entity, startDate, endDate }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = [];
    const params = [];

    if (userId) { conditions.push('al.user_id = ?'); params.push(userId); }
    if (action) { conditions.push('al.action = ?'); params.push(action); }
    if (entity) { conditions.push('al.entity = ?'); params.push(entity); }
    if (startDate) { conditions.push('DATE(al.created_at) >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('DATE(al.created_at) <= ?'); params.push(endDate); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM audit_logs al ${where}`, params);

    const logs = await query(
      `SELECT al.id, al.action, al.entity, al.entity_id, al.description,
              al.ip_address, al.user_agent, al.created_at,
              CONCAT(u.first_name, ' ', u.last_name) AS user_name, u.email
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id
       ${where} ORDER BY al.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { logs, total };
  }

  async findById(id) {
    const [log] = await query(
      `SELECT al.*, CONCAT(u.first_name, ' ', u.last_name) AS user_name, u.email
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id
       WHERE al.id = ? LIMIT 1`,
      [id],
    );
    return log || null;
  }
}

export default new AuditRepository();
