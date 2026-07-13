/**
 * controllers/user/UserController.js
 */

import userService from '../../services/user/UserService.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import { MESSAGES } from '../../constants/messages.js';
import path from 'path';

export class UserController {
  async createUser(req, res, next) {
    try {
      const user = await userService.createUser(
        {
          firstName: req.body.firstName,
          lastName: req.body.lastName,
          email: req.body.email,
          phone: req.body.phone,
          password: req.body.password,
          roleIds: req.body.roleIds,
          status: req.body.status,
          gender: req.body.gender,
          dateOfBirth: req.body.dateOfBirth,
          address: req.body.address,
        },
        req.user.id,
      );
      return sendCreated(res, { message: MESSAGES.USER.CREATED, data: user });
    } catch (err) { return next(err); }
  }

  async getUser(req, res, next) {
    try {
      const user = await userService.getUserById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.USER.FETCHED, data: user });
    } catch (err) { return next(err); }
  }

  async listUsers(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { status, search } = req.query;
      const { users, total } = await userService.listUsers({ page, limit, status, search });
      return sendPaginated(res, users, { page, limit, total }, MESSAGES.USER.LIST);
    } catch (err) { return next(err); }
  }

  async updateUser(req, res, next) {
    try {
      const user = await userService.updateUser(
        req.params.id,
        {
          firstName: req.body.firstName,
          lastName: req.body.lastName,
          phone: req.body.phone,
          status: req.body.status,
          gender: req.body.gender,
          dateOfBirth: req.body.dateOfBirth,
          address: req.body.address,
        },
        req.user.id,
      );
      return sendSuccess(res, { message: MESSAGES.USER.UPDATED, data: user });
    } catch (err) { return next(err); }
  }

  async deleteUser(req, res, next) {
    try {
      await userService.deleteUser(req.params.id, req.user.id);
      return sendNoContent(res);
    } catch (err) { return next(err); }
  }

  async assignRole(req, res, next) {
    try {
      await userService.assignRole(req.params.id, req.body.roleId, req.user.id);
      return sendSuccess(res, { message: MESSAGES.ROLE.ASSIGNED });
    } catch (err) { return next(err); }
  }

  async removeRole(req, res, next) {
    try {
      await userService.removeRole(req.params.id, req.params.roleId, req.user.id);
      return sendSuccess(res, { message: MESSAGES.ROLE.UNASSIGNED });
    } catch (err) { return next(err); }
  }

  async uploadProfilePhoto(req, res, next) {
    try {
      if (!req.file) {
        return next(new Error('No file uploaded'));
      }
      const filePath = req.file.path.replace(/\\/g, '/');
      const user = await userService.updateProfilePhoto(req.params.id, filePath, req.user.id);
      return sendSuccess(res, { message: 'Profile photo updated', data: user });
    } catch (err) { return next(err); }
  }
}

export default new UserController();
