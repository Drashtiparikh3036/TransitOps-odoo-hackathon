/**
 * routes/role/role.routes.js
 */

import { Router } from 'express';
import roleController from '../../controllers/role/RoleController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { body, param } from 'express-validator';

const router = Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.ROLE_LIST), roleController.listRoles.bind(roleController));
router.post('/', authorize(PERMISSIONS.ROLE_CREATE), [
  body('name').trim().notEmpty().withMessage('Role name is required'),
  body('description').optional().trim(),
  validate,
], roleController.createRole.bind(roleController));

router.get('/:id', authorize(PERMISSIONS.ROLE_READ), roleController.getRole.bind(roleController));
router.put('/:id', authorize(PERMISSIONS.ROLE_UPDATE), [
  param('id').isInt({ min: 1 }),
  body('name').optional().trim().notEmpty(),
  body('status').optional().isIn(['active', 'inactive']),
  validate,
], roleController.updateRole.bind(roleController));
router.delete('/:id', authorize(PERMISSIONS.ROLE_DELETE), roleController.deleteRole.bind(roleController));

// Manage permissions for a role
router.put('/:id/permissions', authorize(PERMISSIONS.PERMISSION_ASSIGN), [
  param('id').isInt({ min: 1 }),
  body('permissionIds').isArray().withMessage('permissionIds must be an array'),
  validate,
], roleController.setPermissions.bind(roleController));

export default router;
