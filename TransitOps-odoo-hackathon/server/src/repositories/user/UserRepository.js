/**
 * repositories/user/UserRepository.js
 */

import { query, withTransaction } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class UserRepository {
  async findById(id) {
    const [user] = await query(
      `SELECT id, first_name, last_name, email, phone, status, profile_photo,
              gender, date_of_birth, address, last_login_at, created_at, updated_at
       FROM users WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
      [id],
    );
    return user || null;
  }

  async findByEmail(email) {
    const [user] = await query(
      `SELECT id, email, status FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1`,
      [email],
    );
    return user || null;
  }

  async findByPhone(phone) {
    const [user] = await query(
      `SELECT id, phone FROM users WHERE phone = ? AND deleted_at IS NULL LIMIT 1`,
      [phone],
    );
    return user || null;
  }

  async findAll({ page, limit, status, search }) {
    const { offset } = parsePagination({ page, limit });
    const params = [];
    const conditions = ['u.deleted_at IS NULL'];

    if (status) { conditions.push('u.status = ?'); params.push(status); }
    if (search) {
      conditions.push('(u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)');
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const [totalRow] = await query(
      `SELECT COUNT(*) AS total FROM users u ${whereClause}`,
      params,
    );

    const users = await query(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.phone,
              u.status, u.profile_photo, u.last_login_at, u.created_at
       FROM users u
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { users, total: totalRow.total };
  }

  async create({ firstName, lastName, email, phone, passwordHash, status, gender, dateOfBirth, address, createdBy }) {
    const result = await query(
      `INSERT INTO users (first_name, last_name, email, phone, password_hash, status, gender, date_of_birth, address, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, email, phone || null, passwordHash, status || 'active',
       gender || null, dateOfBirth || null, address || null, createdBy, createdBy],
    );
    return result.insertId;
  }

  async update(id, { firstName, lastName, phone, status, gender, dateOfBirth, address, updatedBy }) {
    await query(
      `UPDATE users SET
         first_name = COALESCE(?, first_name),
         last_name  = COALESCE(?, last_name),
         phone      = COALESCE(?, phone),
         status     = COALESCE(?, status),
         gender     = COALESCE(?, gender),
         date_of_birth = COALESCE(?, date_of_birth),
         address    = COALESCE(?, address),
         updated_by = ?,
         updated_at = NOW()
       WHERE id = ? AND deleted_at IS NULL`,
      [firstName, lastName, phone, status, gender, dateOfBirth, address, updatedBy, id],
    );
  }

  async softDelete(id, deletedBy) {
    await query(
      `UPDATE users SET deleted_at = NOW(), updated_by = ? WHERE id = ? AND deleted_at IS NULL`,
      [deletedBy, id],
    );
  }

  async updateProfilePhoto(id, photoUrl, updatedBy) {
    await query(
      `UPDATE users SET profile_photo = ?, updated_by = ?, updated_at = NOW() WHERE id = ?`,
      [photoUrl, updatedBy, id],
    );
  }

  async assignRole(userId, roleId, assignedBy) {
    await query(
      `INSERT IGNORE INTO user_roles (user_id, role_id, created_by) VALUES (?, ?, ?)`,
      [userId, roleId, assignedBy],
    );
  }

  async removeRole(userId, roleId) {
    await query(
      `DELETE FROM user_roles WHERE user_id = ? AND role_id = ?`,
      [userId, roleId],
    );
  }

  async getUserRoles(userId) {
    return query(
      `SELECT r.id, r.name, r.slug, r.description
       FROM roles r
       INNER JOIN user_roles ur ON ur.role_id = r.id
       WHERE ur.user_id = ?`,
      [userId],
    );
  }
}

export default new UserRepository();
