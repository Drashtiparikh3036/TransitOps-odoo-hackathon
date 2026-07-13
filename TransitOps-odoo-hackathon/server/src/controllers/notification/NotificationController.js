/**
 * controllers/notification/NotificationController.js
 */

import notificationService from '../../services/notification/NotificationService.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';

export class NotificationController {
  async listNotifications(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { status, type } = req.query;
      const result = await notificationService.listNotifications({ page, limit, userId: req.user.id, status, type });
      return sendPaginated(res, result.notifications, { page, limit, total: result.total }, 'Notifications fetched');
    } catch (err) { return next(err); }
  }

  async getUnreadCount(req, res, next) {
    try {
      const data = await notificationService.getUnreadCount(req.user.id);
      return sendSuccess(res, { message: 'Unread count fetched', data });
    } catch (err) { return next(err); }
  }

  async markAsRead(req, res, next) {
    try {
      await notificationService.markAsRead(req.params.id, req.user.id);
      return sendSuccess(res, { message: 'Notification marked as read' });
    } catch (err) { return next(err); }
  }

  async markAllAsRead(req, res, next) {
    try {
      await notificationService.markAllAsRead(req.user.id);
      return sendSuccess(res, { message: 'All notifications marked as read' });
    } catch (err) { return next(err); }
  }
}

export default new NotificationController();
