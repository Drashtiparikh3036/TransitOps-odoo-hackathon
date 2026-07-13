/**
 * repositories/role/RoleRepository.js
 */

import { query } from '../../config/database.js';

export class RoleRepository {
  async findAll({ status } = {}) {
    const conditions = ['r.deleted_at IS NULL'];
    const params = [];
    if (status) { conditions.push('r.status = ?'); params.push(status); }

    return query(
      `SELECT r.id, r.name, r.slug, r.description, r.is_system, r.status, r.created_at,
              COUNT(DISTINCT ur.user_id) AS user_count
       FROM roles r
       LEFT JOIN user_roles ur ON ur.role_id = r.id
       WHERE ${conditions.join(' AND ')}
       GROUP BY r.id ORDER BY r.created_at ASC`,
      params,
    );
  }

  async findById(id) {
    const [role] = await query(
      `SELECT id, name, slug, description, is_system, status, created_at, updated_at
       FROM roles WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
      [id],
    );
    return role || null;
  }

  async findBySlug(slug) {
    const [role] = await query(
      `SELECT id, slug FROM roles WHERE slug = ? AND deleted_at IS NULL LIMIT 1`,
      [slug],
    );
    return role || null;
  }

  async create({ name, slug, description, createdBy }) {
    const result = await query(
      `INSERT INTO roles (name, slug, description, is_system, status, created_by, updated_by)
       VALUES (?, ?, ?, 0, 'active', ?, ?)`,
      [name, slug, description || null, createdBy, createdBy],
    );
    return result.insertId;
  }

  async update(id, { name, description, status, updatedBy }) {
    await query(
      `UPDATE roles SET
         name        = COALESCE(?, name),
         description = COALESCE(?, description),
         status      = COALESCE(?, status),
         updated_by  = ?,
         updated_at  = NOW()
       WHERE id = ? AND deleted_at IS NULL AND is_system = 0`,
      [name, description, status, updatedBy, id],
    );
  }

  async softDelete(id, deletedBy) {
    const result = await query(
      `UPDATE roles SET deleted_at = NOW(), updated_by = ?
       WHERE id = ? AND deleted_at IS NULL AND is_system = 0`,
      [deletedBy, id],
    );
    return result.affectedRows;
  }

  async getRolePermissions(roleId) {
    return query(
      `SELECT p.id, p.name, p.module, p.action, p.description
       FROM permissions p
       INNER JOIN role_permissions rp ON rp.permission_id = p.id
       WHERE rp.role_id = ?
       ORDER BY p.module, p.action`,
      [roleId],
    );
  }

  async setRolePermissions(roleId, permissionIds, setBy) {
    await query(`DELETE FROM role_permissions WHERE role_id = ?`, [roleId]);
    for (const permId of permissionIds) {
      await query(
        `INSERT IGNORE INTO role_permissions (role_id, permission_id, created_by) VALUES (?, ?, ?)`,
        [roleId, permId, setBy],
      );
    }
  }
}

export default new RoleRepository();
