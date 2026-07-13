/**
 * routes/audit/audit.routes.js
 */

import { Router } from 'express';
import auditController from '../../controllers/audit/AuditController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { PERMISSIONS } from '../../constants/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.SYSTEM_AUDIT), auditController.listLogs.bind(auditController));
router.get('/:id', authorize(PERMISSIONS.SYSTEM_AUDIT), auditController.getLog.bind(auditController));

export default router;
