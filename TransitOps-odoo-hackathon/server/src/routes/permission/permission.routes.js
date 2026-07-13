/**
 * routes/permission/permission.routes.js
 */

import { Router } from 'express';
import permissionRepository from '../../repositories/permission/PermissionRepository.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { sendSuccess } from '../../utils/response.js';
import { PERMISSIONS } from '../../constants/permissions.js';

const router = Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.PERMISSION_READ), async (req, res, next) => {
  try {
    const { module: mod } = req.query;
    const permissions = await permissionRepository.findAll({ module: mod });
    return sendSuccess(res, { message: 'Permissions retrieved', data: permissions });
  } catch (err) { return next(err); }
});

router.get('/modules', authorize(PERMISSIONS.PERMISSION_READ), async (_req, res, next) => {
  try {
    const modules = await permissionRepository.findModules();
    return sendSuccess(res, { message: 'Permission modules retrieved', data: modules });
  } catch (err) { return next(err); }
});

export default router;
