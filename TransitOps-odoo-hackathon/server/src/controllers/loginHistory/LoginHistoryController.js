/**
 * controllers/loginHistory/LoginHistoryController.js
 */

import loginHistoryService from '../../services/loginHistory/LoginHistoryService.js';
import { sendPaginated } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';

export class LoginHistoryController {
  async listHistory(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { userId, status, startDate, endDate } = req.query;
      const result = await loginHistoryService.listHistory({ page, limit, userId, status, startDate, endDate });
      return sendPaginated(res, result.history, { page, limit, total: result.total }, 'Login history fetched');
    } catch (err) { return next(err); }
  }
}

export default new LoginHistoryController();
