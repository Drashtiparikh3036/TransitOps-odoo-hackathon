/**
 * routes/notification/notification.routes.js
 */

import { Router } from 'express';
import notificationController from '../../controllers/notification/NotificationController.js';
import { authenticate } from '../../middleware/authenticate.js';

const router = Router();

// All notification routes are protected but do NOT require specific RBAC permissions
// (every user can view their own notifications)
router.use(authenticate);

router.get('/', notificationController.listNotifications.bind(notificationController));
router.get('/unread-count', notificationController.getUnreadCount.bind(notificationController));
router.patch('/read-all', notificationController.markAllAsRead.bind(notificationController));
router.patch('/:id/read', notificationController.markAsRead.bind(notificationController));

export default router;
