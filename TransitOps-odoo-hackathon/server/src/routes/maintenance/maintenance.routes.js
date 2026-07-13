/**
 * routes/maintenance/maintenance.routes.js
 * Prefix: /api/v1/maintenance
 */

import { Router } from 'express';
import maintenanceController from '../../controllers/maintenance/MaintenanceController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { uploadRateLimiter } from '../../middleware/rateLimiter.js';
import { maintenanceBillUploader } from '../../config/multer.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  listMaintenanceValidation,
  createMaintenanceValidation,
  updateMaintenanceValidation,
} from '../../validators/maintenance/MaintenanceValidation.js';

const router = Router();
router.use(authenticate);

/**
 * @route   GET /api/v1/maintenance
 * @access  Private — Maintenance.List
 */
router.get(
  '/',
  authorize(PERMISSIONS.MAINTENANCE_LIST),
  listMaintenanceValidation,
  validate,
  maintenanceController.listRecords.bind(maintenanceController),
);

/**
 * @route   POST /api/v1/maintenance
 * @access  Private — Maintenance.Create
 */
router.post(
  '/',
  authorize(PERMISSIONS.MAINTENANCE_CREATE),
  createMaintenanceValidation,
  validate,
  maintenanceController.createRecord.bind(maintenanceController),
);

/**
 * @route   GET /api/v1/maintenance/overdue
 * @access  Private — Maintenance.Read
 */
router.get(
  '/overdue',
  authorize(PERMISSIONS.MAINTENANCE_READ),
  maintenanceController.getOverdue.bind(maintenanceController),
);

/**
 * @route   GET /api/v1/maintenance/upcoming
 * @access  Private — Maintenance.Read
 */
router.get(
  '/upcoming',
  authorize(PERMISSIONS.MAINTENANCE_READ),
  maintenanceController.getUpcoming.bind(maintenanceController),
);

/**
 * @route   POST /api/v1/maintenance/send-reminders
 * @access  Private — Maintenance.Schedule
 */
router.post(
  '/send-reminders',
  authorize(PERMISSIONS.MAINTENANCE_SCHEDULE),
  maintenanceController.sendReminders.bind(maintenanceController),
);

/**
 * @route   GET /api/v1/maintenance/:id
 * @access  Private — Maintenance.Read
 */
router.get(
  '/:id',
  authorize(PERMISSIONS.MAINTENANCE_READ),
  maintenanceController.getRecord.bind(maintenanceController),
);

/**
 * @route   PUT /api/v1/maintenance/:id
 * @access  Private — Maintenance.Update
 */
router.put(
  '/:id',
  authorize(PERMISSIONS.MAINTENANCE_UPDATE),
  updateMaintenanceValidation,
  validate,
  maintenanceController.updateRecord.bind(maintenanceController),
);

/**
 * @route   DELETE /api/v1/maintenance/:id
 * @access  Private — Maintenance.Delete
 */
router.delete(
  '/:id',
  authorize(PERMISSIONS.MAINTENANCE_DELETE),
  maintenanceController.deleteRecord.bind(maintenanceController),
);

/**
 * @route   POST /api/v1/maintenance/:id/bill
 * @access  Private — Maintenance.Update
 */
router.post(
  '/:id/bill',
  authorize(PERMISSIONS.MAINTENANCE_UPDATE),
  uploadRateLimiter,
  maintenanceBillUploader.single('bill'),
  maintenanceController.uploadBill.bind(maintenanceController),
);

export default router;
