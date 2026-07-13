/**
 * controllers/role/RoleController.js
 */

import roleService from '../../services/role/RoleService.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response.js';
import { MESSAGES } from '../../constants/messages.js';

export class RoleController {
  async listRoles(req, res, next) {
    try {
      const roles = await roleService.listRoles({ status: req.query.status });
      return sendSuccess(res, { message: MESSAGES.ROLE.LIST, data: roles });
    } catch (err) { return next(err); }
  }

  async getRole(req, res, next) {
    try {
      const role = await roleService.getRoleById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.ROLE.FETCHED, data: role });
    } catch (err) { return next(err); }
  }

  async createRole(req, res, next) {
    try {
      const role = await roleService.createRole(req.body, req.user.id);
      return sendCreated(res, { message: MESSAGES.ROLE.CREATED, data: role });
    } catch (err) { return next(err); }
  }

  async updateRole(req, res, next) {
    try {
      const role = await roleService.updateRole(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.ROLE.UPDATED, data: role });
    } catch (err) { return next(err); }
  }

  async deleteRole(req, res, next) {
    try {
      await roleService.deleteRole(req.params.id, req.user.id);
      return sendNoContent(res);
    } catch (err) { return next(err); }
  }

  async setPermissions(req, res, next) {
    try {
      const role = await roleService.setRolePermissions(req.params.id, req.body.permissionIds, req.user.id);
      return sendSuccess(res, { message: MESSAGES.ROLE.PERMISSIONS_UPDATED, data: role });
    } catch (err) { return next(err); }
  }
}

export default new RoleController();
