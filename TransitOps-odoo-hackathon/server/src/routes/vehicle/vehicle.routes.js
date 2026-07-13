/**
 * routes/vehicle/vehicle.routes.js
 */

import { Router } from 'express';
import vehicleController from '../../controllers/vehicle/VehicleController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { uploadRateLimiter } from '../../middleware/rateLimiter.js';
import { vehicleDocUploader, vehicleImageUploader } from '../../config/multer.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { createVehicleValidation, updateVehicleValidation, listVehiclesValidation } from '../../validators/vehicle/VehicleValidation.js';
import { body, param } from 'express-validator';

const router = Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.VEHICLE_LIST), listVehiclesValidation, validate, vehicleController.listVehicles.bind(vehicleController));
router.post('/', authorize(PERMISSIONS.VEHICLE_CREATE), createVehicleValidation, validate, vehicleController.createVehicle.bind(vehicleController));
router.get('/expiry-alerts', authorize(PERMISSIONS.VEHICLE_READ), vehicleController.getExpiryAlerts.bind(vehicleController));
router.get('/:id', authorize(PERMISSIONS.VEHICLE_READ), vehicleController.getVehicle.bind(vehicleController));
router.put('/:id', authorize(PERMISSIONS.VEHICLE_UPDATE), updateVehicleValidation, validate, vehicleController.updateVehicle.bind(vehicleController));
router.delete('/:id', authorize(PERMISSIONS.VEHICLE_DELETE), vehicleController.deleteVehicle.bind(vehicleController));

// Status update
router.patch('/:id/status', authorize(PERMISSIONS.VEHICLE_STATUS_UPDATE), [
  param('id').isInt({ min: 1 }),
  body('status').notEmpty().withMessage('Status is required'),
  validate,
], vehicleController.updateStatus.bind(vehicleController));

// Documents
router.post(
  '/:id/documents',
  authorize(PERMISSIONS.VEHICLE_DOCUMENT_UPLOAD),
  uploadRateLimiter,
  vehicleDocUploader.single('document'),
  vehicleController.uploadDocument.bind(vehicleController),
);
router.get('/:id/documents', authorize(PERMISSIONS.VEHICLE_DOCUMENT_VIEW), vehicleController.getDocuments.bind(vehicleController));

// Image
router.post(
  '/:id/image',
  authorize(PERMISSIONS.VEHICLE_UPDATE),
  uploadRateLimiter,
  vehicleImageUploader.single('image'),
  vehicleController.uploadImage.bind(vehicleController),
);

export default router;
