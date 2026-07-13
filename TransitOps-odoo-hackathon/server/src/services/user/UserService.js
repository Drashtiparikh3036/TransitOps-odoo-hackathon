/**
 * services/user/UserService.js
 */

import userRepository from '../../repositories/user/UserRepository.js';
import { hashPassword } from '../../utils/crypto.js';
import { sendWelcomeEmail } from '../../config/mailer.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION } from '../../constants/status.js';

export class UserService {
  async createUser({ firstName, lastName, email, phone, password, roleIds, status, gender, dateOfBirth, address }, createdBy) {
    // Check uniqueness
    const existingEmail = await userRepository.findByEmail(email);
    if (existingEmail) { throw AppError.conflict(MESSAGES.USER.EMAIL_EXISTS, 'EMAIL_EXISTS'); }

    if (phone) {
      const existingPhone = await userRepository.findByPhone(phone);
      if (existingPhone) { throw AppError.conflict(MESSAGES.USER.PHONE_EXISTS, 'PHONE_EXISTS'); }
    }

    const passwordHash = await hashPassword(password);
    const userId = await userRepository.create({
      firstName, lastName, email, phone, passwordHash, status, gender, dateOfBirth, address, createdBy,
    });

    // Assign roles
    if (roleIds && roleIds.length > 0) {
      for (const roleId of roleIds) {
        await userRepository.assignRole(userId, roleId, createdBy);
      }
    }

    // Send welcome email (non-blocking)
    sendWelcomeEmail(email, `${firstName} ${lastName}`, password).catch(() => {});

    await createAuditLog({
      userId: createdBy,
      action: AUDIT_ACTION.CREATE,
      entity: 'users',
      entityId: userId,
      newValues: { firstName, lastName, email, phone },
      description: `Created user: ${email}`,
    });

    return this.getUserById(userId);
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) { throw AppError.notFound(MESSAGES.USER.NOT_FOUND, 'USER_NOT_FOUND'); }

    const roles = await userRepository.getUserRoles(id);
    return { ...user, roles };
  }

  async listUsers({ page = 1, limit = 20, status, search }) {
    const { users, total } = await userRepository.findAll({ page, limit, status, search });
    return { users, total };
  }

  async updateUser(id, updateData, updatedBy) {
    const user = await userRepository.findById(id);
    if (!user) { throw AppError.notFound(MESSAGES.USER.NOT_FOUND, 'USER_NOT_FOUND'); }

    if (updateData.phone && updateData.phone !== user.phone) {
      const existingPhone = await userRepository.findByPhone(updateData.phone);
      if (existingPhone && existingPhone.id !== id) {
        throw AppError.conflict(MESSAGES.USER.PHONE_EXISTS, 'PHONE_EXISTS');
      }
    }

    await userRepository.update(id, { ...updateData, updatedBy });

    await createAuditLog({
      userId: updatedBy,
      action: AUDIT_ACTION.UPDATE,
      entity: 'users',
      entityId: id,
      oldValues: user,
      newValues: updateData,
      description: `Updated user: ${user.email}`,
    });

    return this.getUserById(id);
  }

  async deleteUser(id, deletedBy) {
    if (id === deletedBy) {
      throw AppError.badRequest('You cannot delete your own account', 'SELF_DELETE');
    }

    const user = await userRepository.findById(id);
    if (!user) { throw AppError.notFound(MESSAGES.USER.NOT_FOUND, 'USER_NOT_FOUND'); }

    await userRepository.softDelete(id, deletedBy);

    await createAuditLog({
      userId: deletedBy,
      action: AUDIT_ACTION.DELETE,
      entity: 'users',
      entityId: id,
      description: `Deleted user: ${user.email}`,
    });
  }

  async assignRole(userId, roleId, assignedBy) {
    const user = await userRepository.findById(userId);
    if (!user) { throw AppError.notFound(MESSAGES.USER.NOT_FOUND, 'USER_NOT_FOUND'); }

    await userRepository.assignRole(userId, roleId, assignedBy);

    await createAuditLog({
      userId: assignedBy,
      action: AUDIT_ACTION.ASSIGN,
      entity: 'user_roles',
      entityId: userId,
      newValues: { roleId },
      description: `Role ${roleId} assigned to user ${userId}`,
    });
  }

  async removeRole(userId, roleId, removedBy) {
    await userRepository.removeRole(userId, roleId);

    await createAuditLog({
      userId: removedBy,
      action: AUDIT_ACTION.UPDATE,
      entity: 'user_roles',
      entityId: userId,
      description: `Role ${roleId} removed from user ${userId}`,
    });
  }

  async updateProfilePhoto(userId, filePath, updatedBy) {
    await userRepository.updateProfilePhoto(userId, filePath, updatedBy);
    return this.getUserById(userId);
  }
}

export default new UserService();
