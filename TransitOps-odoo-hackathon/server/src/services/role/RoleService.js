/**
 * services/role/RoleService.js
 */

import roleRepository from '../../repositories/role/RoleRepository.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';

const slugify = (name) => name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

export class RoleService {
  async listRoles({ status } = {}) {
    const roles = await roleRepository.findAll({ status });
    return roles;
  }

  async getRoleById(id) {
    const role = await roleRepository.findById(id);
    if (!role) { throw AppError.notFound(MESSAGES.ROLE.NOT_FOUND, 'ROLE_NOT_FOUND'); }
    const permissions = await roleRepository.getRolePermissions(id);
    return { ...role, permissions };
  }

  async createRole({ name, description }, createdBy) {
    const slug = slugify(name);
    const existing = await roleRepository.findBySlug(slug);
    if (existing) { throw AppError.conflict(MESSAGES.ROLE.NAME_EXISTS, 'ROLE_EXISTS'); }

    const id = await roleRepository.create({ name, slug, description, createdBy });
    return this.getRoleById(id);
  }

  async updateRole(id, updateData, updatedBy) {
    const role = await roleRepository.findById(id);
    if (!role) { throw AppError.notFound(MESSAGES.ROLE.NOT_FOUND, 'ROLE_NOT_FOUND'); }
    if (role.is_system) { throw AppError.forbidden('System roles cannot be modified', 'SYSTEM_ROLE'); }

    await roleRepository.update(id, { ...updateData, updatedBy });
    return this.getRoleById(id);
  }

  async deleteRole(id, deletedBy) {
    const role = await roleRepository.findById(id);
    if (!role) { throw AppError.notFound(MESSAGES.ROLE.NOT_FOUND, 'ROLE_NOT_FOUND'); }
    if (role.is_system) { throw AppError.forbidden(MESSAGES.ROLE.CANNOT_DELETE_SYSTEM, 'SYSTEM_ROLE'); }

    const affected = await roleRepository.softDelete(id, deletedBy);
    if (!affected) { throw AppError.badRequest('Could not delete role', 'DELETE_FAILED'); }
  }

  async setRolePermissions(roleId, permissionIds, setBy) {
    const role = await roleRepository.findById(roleId);
    if (!role) { throw AppError.notFound(MESSAGES.ROLE.NOT_FOUND, 'ROLE_NOT_FOUND'); }
    if (role.is_system) { throw AppError.forbidden('System role permissions cannot be changed', 'SYSTEM_ROLE'); }

    await roleRepository.setRolePermissions(roleId, permissionIds, setBy);
    return this.getRoleById(roleId);
  }
}

export default new RoleService();
