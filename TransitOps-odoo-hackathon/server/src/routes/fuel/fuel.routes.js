/**
 * routes/fuel/fuel.routes.js
 * Prefix: /api/v1/fuel
 */

import { Router } from 'express';
import fuelController from '../../controllers/fuel/FuelController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { uploadRateLimiter } from '../../middleware/rateLimiter.js';
import { fuelReceiptUploader } from '../../config/multer.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  listFuelLogsValidation,
  createFuelLogValidation,
  updateFuelLogValidation,
} from '../../validators/fuel/FuelValidation.js';

const router = Router();
router.use(authenticate);

/**
 * @route   GET /api/v1/fuel
 * @access  Private — Fuel.List
 */
router.get(
  '/',
  authorize(PERMISSIONS.FUEL_LIST),
  listFuelLogsValidation,
  validate,
  fuelController.listFuelLogs.bind(fuelController),
);

/**
 * @route   POST /api/v1/fuel
 * @access  Private — Fuel.Create
 */
router.post(
  '/',
  authorize(PERMISSIONS.FUEL_CREATE),
  createFuelLogValidation,
  validate,
  fuelController.createFuelLog.bind(fuelController),
);

/**
 * @route   GET /api/v1/fuel/vehicle/:vehicleId/summary
 * @access  Private — Fuel.Read
 */
router.get(
  '/vehicle/:vehicleId/summary',
  authorize(PERMISSIONS.FUEL_READ),
  fuelController.getVehicleSummary.bind(fuelController),
);

/**
 * @route   GET /api/v1/fuel/:id
 * @access  Private — Fuel.Read
 */
router.get(
  '/:id',
  authorize(PERMISSIONS.FUEL_READ),
  fuelController.getFuelLog.bind(fuelController),
);

/**
 * @route   PUT /api/v1/fuel/:id
 * @access  Private — Fuel.Update
 */
router.put(
  '/:id',
  authorize(PERMISSIONS.FUEL_UPDATE),
  updateFuelLogValidation,
  validate,
  fuelController.updateFuelLog.bind(fuelController),
);

/**
 * @route   DELETE /api/v1/fuel/:id
 * @access  Private — Fuel.Delete
 */
router.delete(
  '/:id',
  authorize(PERMISSIONS.FUEL_DELETE),
  fuelController.deleteFuelLog.bind(fuelController),
);

/**
 * @route   POST /api/v1/fuel/:id/receipt
 * @access  Private — Fuel.Create
 */
router.post(
  '/:id/receipt',
  authorize(PERMISSIONS.FUEL_CREATE),
  uploadRateLimiter,
  fuelReceiptUploader.single('receipt'),
  fuelController.uploadReceipt.bind(fuelController),
);

export default router;
