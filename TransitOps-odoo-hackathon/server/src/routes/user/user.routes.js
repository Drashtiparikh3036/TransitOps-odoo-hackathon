/**
 * routes/user/user.routes.js
 */

import { Router } from 'express';
import userController from '../../controllers/user/UserController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { profilePhotoUploader } from '../../config/multer.js';
import { uploadRateLimiter } from '../../middleware/rateLimiter.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  createUserValidation,
  updateUserValidation,
  listUsersValidation,
  assignRoleValidation,
} from '../../validators/user/UserValidation.js';

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.USER_LIST), listUsersValidation, validate, userController.listUsers.bind(userController));
router.post('/', authorize(PERMISSIONS.USER_CREATE), createUserValidation, validate, userController.createUser.bind(userController));
router.get('/:id', authorize(PERMISSIONS.USER_READ), userController.getUser.bind(userController));
router.put('/:id', authorize(PERMISSIONS.USER_UPDATE), updateUserValidation, validate, userController.updateUser.bind(userController));
router.delete('/:id', authorize(PERMISSIONS.USER_DELETE), userController.deleteUser.bind(userController));

// Profile photo upload
router.post(
  '/:id/photo',
  authorize(PERMISSIONS.USER_UPDATE),
  uploadRateLimiter,
  profilePhotoUploader.single('photo'),
  userController.uploadProfilePhoto.bind(userController),
);

// Role management
router.post('/:id/roles', authorize(PERMISSIONS.ROLE_ASSIGN), assignRoleValidation, validate, userController.assignRole.bind(userController));
router.delete('/:id/roles/:roleId', authorize(PERMISSIONS.ROLE_ASSIGN), userController.removeRole.bind(userController));

export default router;
