/**
 * repositories/notification/NotificationRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class NotificationRepository {
  async findAll({ page, limit, userId, status, type }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = ['deleted_at IS NULL'];
    const params = [];

    if (userId) { conditions.push('user_id = ?'); params.push(userId); }
    if (status) { conditions.push('status = ?'); params.push(status); }
    if (type) { conditions.push('type = ?'); params.push(type); }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM notifications ${where}`, params);

    const notifications = await query(
      `SELECT id, title, message, type, status, related_entity, related_id, email_sent, read_at, created_at
       FROM notifications
       ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { notifications, total };
  }

  async getUnreadCount(userId) {
    const [row] = await query(
      `SELECT COUNT(*) AS unread_count FROM notifications WHERE user_id = ? AND status = 'unread' AND deleted_at IS NULL`,
      [userId],
    );
    return row.unread_count;
  }

  async create(data) {
    const result = await query(
      `INSERT INTO notifications
        (user_id, title, message, type, related_entity, related_id, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.userId, data.title, data.message, data.type || 'info',
        data.relatedEntity || null, data.relatedId || null, data.createdBy || null,
      ],
    );
    return result.insertId;
  }

  async markAsRead(id, userId) {
    await query(
      `UPDATE notifications SET status = 'read', read_at = NOW() WHERE id = ? AND user_id = ? AND status = 'unread'`,
      [id, userId],
    );
  }

  async markAllAsRead(userId) {
    await query(
      `UPDATE notifications SET status = 'read', read_at = NOW() WHERE user_id = ? AND status = 'unread'`,
      [userId],
    );
  }
}

export default new NotificationRepository();
