/**
 * validators/assignment/AssignmentValidation.js
 * express-validator chains for all assignment endpoints.
 */

import { body, query, param } from 'express-validator';
import { ASSIGNMENT_STATUS } from '../../constants/status.js';

const assignmentStatuses = Object.values(ASSIGNMENT_STATUS);

// ── List Assignments ──────────────────────────────────────────
export const listAssignmentsValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
  query('vehicleId').optional().isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),
  query('driverId').optional().isInt({ min: 1 }).withMessage('Driver ID must be a positive integer'),
  query('status').optional().isIn(assignmentStatuses)
    .withMessage(`Status must be one of: ${assignmentStatuses.join(', ')}`),
];

// ── Create Assignment ─────────────────────────────────────────
export const createAssignmentValidation = [
  body('vehicleId')
    .notEmpty().withMessage('Vehicle ID is required')
    .isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),

  body('driverId')
    .notEmpty().withMessage('Driver ID is required')
    .isInt({ min: 1 }).withMessage('Driver ID must be a positive integer'),

  body('startDate')
    .notEmpty().withMessage('Start date is required')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Start date must be a valid date (YYYY-MM-DD)'),

  body('endDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('End date must be a valid date (YYYY-MM-DD)')
    .custom((value, { req }) => {
      if (value && req.body.startDate && new Date(value) < new Date(req.body.startDate)) {
        throw new Error('End date must be on or after start date');
      }
      return true;
    }),

  body('startOdometer')
    .optional()
    .isFloat({ min: 0 }).withMessage('Start odometer must be a non-negative number'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
];

// ── Update Assignment ─────────────────────────────────────────
export const updateAssignmentValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid assignment ID'),

  body('endDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('End date must be a valid date (YYYY-MM-DD)'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }),
];

// ── End Assignment ────────────────────────────────────────────
export const endAssignmentValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid assignment ID'),

  body('endDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('End date must be a valid date (YYYY-MM-DD)'),

  body('endOdometer')
    .optional()
    .isFloat({ min: 0 }).withMessage('End odometer must be a non-negative number'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }),
];

export default {
  listAssignmentsValidation,
  createAssignmentValidation,
  updateAssignmentValidation,
  endAssignmentValidation,
};
