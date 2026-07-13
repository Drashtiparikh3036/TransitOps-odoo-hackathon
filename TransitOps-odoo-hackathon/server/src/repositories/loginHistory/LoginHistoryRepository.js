/**
 * repositories/loginHistory/LoginHistoryRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class LoginHistoryRepository {
  async findAll({ page, limit, userId, status, startDate, endDate }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = [];
    const params = [];

    if (userId) { conditions.push('lh.user_id = ?'); params.push(userId); }
    if (status) { conditions.push('lh.status = ?'); params.push(status); }
    if (startDate) { conditions.push('DATE(lh.login_time) >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('DATE(lh.login_time) <= ?'); params.push(endDate); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM login_history lh ${where}`, params);

    const history = await query(
      `SELECT lh.id, lh.login_time, lh.ip_address, lh.user_agent, lh.status, lh.failure_reason,
              CONCAT(u.first_name, ' ', u.last_name) AS user_name, u.email
       FROM login_history lh
       LEFT JOIN users u ON u.id = lh.user_id
       ${where} ORDER BY lh.login_time DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { history, total };
  }
}

export default new LoginHistoryRepository();
