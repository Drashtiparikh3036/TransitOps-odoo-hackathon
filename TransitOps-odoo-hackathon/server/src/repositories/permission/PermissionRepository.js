/**
 * repositories/permission/PermissionRepository.js
 */

import { query } from '../../config/database.js';

export class PermissionRepository {
  async findAll({ module } = {}) {
    const conditions = [];
    const params = [];
    if (module) { conditions.push('module = ?'); params.push(module); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    return query(`SELECT id, name, module, action, description FROM permissions ${where} ORDER BY module, action`, params);
  }

  async findById(id) {
    const [p] = await query(`SELECT id, name, module, action, description FROM permissions WHERE id = ? LIMIT 1`, [id]);
    return p || null;
  }

  async findModules() {
    const rows = await query(`SELECT DISTINCT module FROM permissions ORDER BY module`);
    return rows.map((r) => r.module);
  }
}

export default new PermissionRepository();
