/**
 * validators/maintenance/MaintenanceValidation.js
 * express-validator chains for all maintenance record endpoints.
 */

import { body, query, param } from 'express-validator';
import { MAINTENANCE_STATUS, MAINTENANCE_TYPE } from '../../constants/status.js';

const maintenanceStatuses = Object.values(MAINTENANCE_STATUS);
const maintenanceTypes = Object.values(MAINTENANCE_TYPE);

// ── List Maintenance Records ──────────────────────────────────
export const listMaintenanceValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
  query('vehicleId').optional().isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),
  query('status').optional().isIn(maintenanceStatuses)
    .withMessage(`Status must be one of: ${maintenanceStatuses.join(', ')}`),
  query('maintenanceType').optional().isIn(maintenanceTypes)
    .withMessage(`Type must be one of: ${maintenanceTypes.join(', ')}`),
  query('startDate').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('startDate must be a valid date (YYYY-MM-DD)'),
  query('endDate').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('endDate must be a valid date (YYYY-MM-DD)'),
];

// ── Create Maintenance Record ─────────────────────────────────
export const createMaintenanceValidation = [
  body('vehicleId')
    .notEmpty().withMessage('Vehicle ID is required')
    .isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),

  body('maintenanceType')
    .notEmpty().withMessage('Maintenance type is required')
    .isIn(maintenanceTypes)
    .withMessage(`Maintenance type must be one of: ${maintenanceTypes.join(', ')}`),

  body('title')
    .trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 255 }).withMessage('Title must not exceed 255 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description must not exceed 2000 characters'),

  body('scheduledDate')
    .notEmpty().withMessage('Scheduled date is required')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Scheduled date must be a valid date (YYYY-MM-DD)'),

  body('vendorName')
    .optional()
    .trim()
    .isLength({ max: 255 }).withMessage('Vendor name must not exceed 255 characters'),

  body('vendorContact')
    .optional()
    .trim()
    .matches(/^[6-9]\d{9}$/).withMessage('Vendor contact must be a valid 10-digit mobile number'),

  body('estimatedCost')
    .optional()
    .isFloat({ min: 0 }).withMessage('Estimated cost must be a non-negative number'),

  body('odometerAtService')
    .optional()
    .isFloat({ min: 0 }).withMessage('Odometer reading must be a non-negative number'),

  body('nextServiceDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Next service date must be a valid date (YYYY-MM-DD)')
    .custom((value, { req }) => {
      if (value && req.body.scheduledDate && new Date(value) <= new Date(req.body.scheduledDate)) {
        throw new Error('Next service date must be after the scheduled date');
      }
      return true;
    }),

  body('nextServiceKm')
    .optional()
    .isFloat({ min: 0 }).withMessage('Next service odometer reading must be a non-negative number'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
];

// ── Update Maintenance Record ─────────────────────────────────
export const updateMaintenanceValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid maintenance record ID'),

  body('title')
    .optional()
    .trim().notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 255 }),

  body('status')
    .optional()
    .isIn(maintenanceStatuses)
    .withMessage(`Status must be one of: ${maintenanceStatuses.join(', ')}`),

  body('scheduledDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Scheduled date must be a valid date (YYYY-MM-DD)'),

  body('startedAt')
    .optional()
    .isISO8601().withMessage('Started at must be a valid ISO 8601 datetime'),

  body('completedAt')
    .optional()
    .isISO8601().withMessage('Completed at must be a valid ISO 8601 datetime'),

  body('cost')
    .optional()
    .isFloat({ min: 0 }).withMessage('Cost must be a non-negative number'),

  body('vendorName')
    .optional()
    .trim()
    .isLength({ max: 255 }),

  body('billNumber')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Bill number must not exceed 100 characters'),

  body('nextServiceDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Next service date must be a valid date (YYYY-MM-DD)'),

  body('nextServiceKm')
    .optional()
    .isFloat({ min: 0 }),
];

export default {
  listMaintenanceValidation,
  createMaintenanceValidation,
  updateMaintenanceValidation,
};
