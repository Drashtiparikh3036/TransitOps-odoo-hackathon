/**
 * services/notification/NotificationService.js
 */

import notificationRepository from '../../repositories/notification/NotificationRepository.js';

export class NotificationService {
  async listNotifications(filters) {
    return notificationRepository.findAll(filters);
  }

  async getUnreadCount(userId) {
    const count = await notificationRepository.getUnreadCount(userId);
    return { unreadCount: count };
  }

  async createNotification(data) {
    return notificationRepository.create(data);
  }

  async markAsRead(id, userId) {
    await notificationRepository.markAsRead(id, userId);
  }

  async markAllAsRead(userId) {
    await notificationRepository.markAllAsRead(userId);
  }
}

export default new NotificationService();
