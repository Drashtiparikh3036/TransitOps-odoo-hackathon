/**
 * validators/trip/TripValidation.js
 * express-validator chains for all trip endpoints.
 */

import { body, query, param } from 'express-validator';
import { TRIP_STATUS } from '../../constants/status.js';

const tripStatuses = Object.values(TRIP_STATUS);

// ── List Trips ────────────────────────────────────────────────
export const listTripsValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
  query('status').optional().isIn(tripStatuses)
    .withMessage(`Status must be one of: ${tripStatuses.join(', ')}`),
  query('vehicleId').optional().isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),
  query('driverId').optional().isInt({ min: 1 }).withMessage('Driver ID must be a positive integer'),
  query('startDate').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('startDate must be a valid date (YYYY-MM-DD)'),
  query('endDate').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('endDate must be a valid date (YYYY-MM-DD)'),
];

// ── Dispatch Trip ─────────────────────────────────────────────
export const dispatchTripValidation = [
  body('vehicleId')
    .notEmpty().withMessage('Vehicle ID is required')
    .isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),

  body('driverId')
    .notEmpty().withMessage('Driver ID is required')
    .isInt({ min: 1 }).withMessage('Driver ID must be a positive integer'),

  body('origin')
    .trim().notEmpty().withMessage('Origin is required')
    .isLength({ max: 255 }).withMessage('Origin must not exceed 255 characters'),

  body('destination')
    .trim().notEmpty().withMessage('Destination is required')
    .isLength({ max: 255 }).withMessage('Destination must not exceed 255 characters'),

  body('scheduledStart')
    .notEmpty().withMessage('Scheduled start date/time is required')
    .isISO8601().withMessage('Scheduled start must be a valid ISO 8601 datetime'),

  body('scheduledEnd')
    .optional()
    .isISO8601().withMessage('Scheduled end must be a valid ISO 8601 datetime')
    .custom((value, { req }) => {
      if (value && req.body.scheduledStart && new Date(value) <= new Date(req.body.scheduledStart)) {
        throw new Error('Scheduled end must be after scheduled start');
      }
      return true;
    }),

  body('purpose')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Purpose must not exceed 500 characters'),

  body('startOdometer')
    .optional()
    .isFloat({ min: 0 }).withMessage('Start odometer must be a non-negative number'),

  body('passengerCount')
    .optional()
    .isInt({ min: 0, max: 200 }).withMessage('Passenger count must be between 0 and 200'),

  body('cargoWeightKg')
    .optional()
    .isFloat({ min: 0 }).withMessage('Cargo weight must be a non-negative number'),

  body('routeNotes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Route notes must not exceed 1000 characters'),

  body('assignmentId')
    .optional()
    .isInt({ min: 1 }).withMessage('Assignment ID must be a positive integer'),
];

// ── Complete Trip ─────────────────────────────────────────────
export const completeTripValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid trip ID'),

  body('endOdometer')
    .optional()
    .isFloat({ min: 0 }).withMessage('End odometer must be a non-negative number'),

  body('actualEnd')
    .optional()
    .isISO8601().withMessage('Actual end must be a valid ISO 8601 datetime'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
];

// ── Cancel Trip ───────────────────────────────────────────────
export const cancelTripValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid trip ID'),

  body('cancellationReason')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Cancellation reason must not exceed 500 characters'),
];

// ── Start Trip ────────────────────────────────────────────────
export const startTripValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid trip ID'),

  body('actualStart')
    .optional()
    .isISO8601().withMessage('Actual start must be a valid ISO 8601 datetime'),

  body('startOdometer')
    .optional()
    .isFloat({ min: 0 }).withMessage('Start odometer must be a non-negative number'),
];

export default {
  listTripsValidation,
  dispatchTripValidation,
  completeTripValidation,
  cancelTripValidation,
  startTripValidation,
};
