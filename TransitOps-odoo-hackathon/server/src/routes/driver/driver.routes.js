/**
 * routes/driver/driver.routes.js
 * Prefix: /api/v1/drivers
 */

import { Router } from 'express';
import driverController from '../../controllers/driver/DriverController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { uploadRateLimiter } from '../../middleware/rateLimiter.js';
import { driverDocUploader } from '../../config/multer.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  listDriversValidation,
  createDriverValidation,
  updateDriverValidation,
} from '../../validators/driver/DriverValidation.js';

const router = Router();
router.use(authenticate);

/**
 * @route   GET /api/v1/drivers
 * @access  Private — Driver.List
 */
router.get(
  '/',
  authorize(PERMISSIONS.DRIVER_LIST),
  listDriversValidation,
  validate,
  driverController.listDrivers.bind(driverController),
);

/**
 * @route   POST /api/v1/drivers
 * @access  Private — Driver.Create
 */
router.post(
  '/',
  authorize(PERMISSIONS.DRIVER_CREATE),
  createDriverValidation,
  validate,
  driverController.createDriver.bind(driverController),
);

/**
 * @route   GET /api/v1/drivers/:id
 * @access  Private — Driver.Read
 */
router.get(
  '/:id',
  authorize(PERMISSIONS.DRIVER_READ),
  driverController.getDriver.bind(driverController),
);

/**
 * @route   PUT /api/v1/drivers/:id
 * @access  Private — Driver.Update
 */
router.put(
  '/:id',
  authorize(PERMISSIONS.DRIVER_UPDATE),
  updateDriverValidation,
  validate,
  driverController.updateDriver.bind(driverController),
);

/**
 * @route   DELETE /api/v1/drivers/:id
 * @access  Private — Driver.Delete
 */
router.delete(
  '/:id',
  authorize(PERMISSIONS.DRIVER_DELETE),
  driverController.deleteDriver.bind(driverController),
);

/**
 * @route   POST /api/v1/drivers/:id/documents
 * @access  Private — Driver.Document.Upload
 */
router.post(
  '/:id/documents',
  authorize(PERMISSIONS.DRIVER_DOCUMENT_UPLOAD),
  uploadRateLimiter,
  driverDocUploader.single('document'),
  driverController.uploadDocument.bind(driverController),
);

export default router;
