/**
 * controllers/audit/AuditController.js
 */

import auditService from '../../services/audit/AuditService.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';

export class AuditController {
  async listLogs(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { userId, action, entity, startDate, endDate } = req.query;
      const result = await auditService.listLogs({ page, limit, userId, action, entity, startDate, endDate });
      return sendPaginated(res, result.logs, { page, limit, total: result.total }, 'Audit logs fetched');
    } catch (err) { return next(err); }
  }

  async getLog(req, res, next) {
    try {
      const log = await auditService.getLogById(req.params.id);
      return sendSuccess(res, { message: 'Audit log fetched', data: log });
    } catch (err) { return next(err); }
  }
}

export default new AuditController();
