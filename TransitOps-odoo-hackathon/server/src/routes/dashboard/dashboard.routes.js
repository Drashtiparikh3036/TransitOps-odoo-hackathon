/**
 * routes/dashboard/dashboard.routes.js
 */

import { Router } from 'express';
import dashboardService from '../../services/dashboard/DashboardService.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { sendSuccess } from '../../utils/response.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { MESSAGES } from '../../constants/messages.js';

const router = Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.DASHBOARD_VIEW), async (_req, res, next) => {
  try {
    const stats = await dashboardService.getDashboardStats();
    return sendSuccess(res, { message: MESSAGES.DASHBOARD.STATS_FETCHED, data: stats });
  } catch (err) { return next(err); }
});

export default router;
