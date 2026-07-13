/**
 * routes/loginHistory/loginHistory.routes.js
 */

import { Router } from 'express';
import loginHistoryController from '../../controllers/loginHistory/LoginHistoryController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { PERMISSIONS } from '../../constants/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.SYSTEM_AUDIT), loginHistoryController.listHistory.bind(loginHistoryController));

export default router;
