/**
 * services/audit/AuditService.js
 */

import auditRepository from '../../repositories/audit/AuditRepository.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';

export class AuditService {
  async listLogs(filters) {
    return auditRepository.findAll(filters);
  }

  async getLogById(id) {
    const log = await auditRepository.findById(id);
    if (!log) { throw AppError.notFound(MESSAGES.AUDIT.NOT_FOUND); }
    return log;
  }
}

export default new AuditService();
