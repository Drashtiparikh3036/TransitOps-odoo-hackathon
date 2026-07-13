/**
 * validators/fuel/FuelValidation.js
 * express-validator chains for all fuel log endpoints.
 */

import { body, query, param } from 'express-validator';
import { FUEL_TYPE } from '../../constants/status.js';

const fuelTypes = Object.values(FUEL_TYPE);

// ── List Fuel Logs ────────────────────────────────────────────
export const listFuelLogsValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
  query('vehicleId').optional().isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),
  query('driverId').optional().isInt({ min: 1 }).withMessage('Driver ID must be a positive integer'),
  query('tripId').optional().isInt({ min: 1 }).withMessage('Trip ID must be a positive integer'),
  query('startDate').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('startDate must be a valid date (YYYY-MM-DD)'),
  query('endDate').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('endDate must be a valid date (YYYY-MM-DD)'),
];

// ── Create Fuel Log ───────────────────────────────────────────
export const createFuelLogValidation = [
  body('vehicleId')
    .notEmpty().withMessage('Vehicle ID is required')
    .isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),

  body('driverId')
    .optional()
    .isInt({ min: 1 }).withMessage('Driver ID must be a positive integer'),

  body('tripId')
    .optional()
    .isInt({ min: 1 }).withMessage('Trip ID must be a positive integer'),

  body('fuelDate')
    .notEmpty().withMessage('Fuel date is required')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Fuel date must be a valid date (YYYY-MM-DD)')
    .custom((value) => {
      if (new Date(value) > new Date()) {
        throw new Error('Fuel date cannot be in the future');
      }
      return true;
    }),

  body('fuelType')
    .notEmpty().withMessage('Fuel type is required')
    .isIn(fuelTypes).withMessage(`Fuel type must be one of: ${fuelTypes.join(', ')}`),

  body('quantityLiters')
    .notEmpty().withMessage('Quantity (liters) is required')
    .isFloat({ min: 0.1, max: 2000 }).withMessage('Quantity must be between 0.1 and 2000 liters'),

  body('pricePerLiter')
    .notEmpty().withMessage('Price per liter is required')
    .isFloat({ min: 0.01 }).withMessage('Price per liter must be greater than 0'),

  body('totalAmount')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Total amount must be greater than 0'),

  body('odometerKm')
    .optional()
    .isFloat({ min: 0 }).withMessage('Odometer reading must be a non-negative number'),

  body('fuelStation')
    .optional()
    .trim()
    .isLength({ max: 255 }).withMessage('Fuel station name must not exceed 255 characters'),

  body('receiptNumber')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Receipt number must not exceed 100 characters'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
];

// ── Update Fuel Log ───────────────────────────────────────────
export const updateFuelLogValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid fuel log ID'),

  body('fuelDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Fuel date must be a valid date (YYYY-MM-DD)'),

  body('fuelType')
    .optional()
    .isIn(fuelTypes).withMessage(`Fuel type must be one of: ${fuelTypes.join(', ')}`),

  body('quantityLiters')
    .optional()
    .isFloat({ min: 0.1, max: 2000 }).withMessage('Quantity must be between 0.1 and 2000 liters'),

  body('pricePerLiter')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Price per liter must be greater than 0'),

  body('odometerKm')
    .optional()
    .isFloat({ min: 0 }).withMessage('Odometer reading must be a non-negative number'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }),
];

export default {
  listFuelLogsValidation,
  createFuelLogValidation,
  updateFuelLogValidation,
};
