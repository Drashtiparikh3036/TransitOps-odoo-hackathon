/**
 * validators/driver/DriverValidation.js
 * express-validator chains for all driver endpoints.
 */

import { body, query, param } from 'express-validator';
import { DRIVER_STATUS, GENDER } from '../../constants/status.js';

const driverStatuses = Object.values(DRIVER_STATUS);
const genders = Object.values(GENDER);

// ── List Drivers ──────────────────────────────────────────────
export const listDriversValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
  query('status').optional().isIn(driverStatuses)
    .withMessage(`Status must be one of: ${driverStatuses.join(', ')}`),
  query('search').optional().trim().isLength({ max: 100 })
    .withMessage('Search term must not exceed 100 characters'),
];

// ── Create Driver ─────────────────────────────────────────────
export const createDriverValidation = [
  body('firstName')
    .trim().notEmpty().withMessage('First name is required')
    .isLength({ max: 100 }).withMessage('First name must not exceed 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/).withMessage('First name contains invalid characters'),

  body('lastName')
    .trim().notEmpty().withMessage('Last name is required')
    .isLength({ max: 100 }).withMessage('Last name must not exceed 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/).withMessage('Last name contains invalid characters'),

  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('phone')
    .trim().notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Phone must be a valid 10-digit Indian mobile number'),

  body('licenseNumber')
    .trim().notEmpty().withMessage('License number is required')
    .isLength({ min: 10, max: 20 }).withMessage('License number must be 10-20 characters')
    .toUpperCase(),

  body('licenseExpiry')
    .notEmpty().withMessage('License expiry date is required')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('License expiry must be a valid date (YYYY-MM-DD)')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('License expiry date must be in the future');
      }
      return true;
    }),

  body('licenseCategory')
    .optional()
    .trim()
    .isIn(['LMV', 'HMV', 'LMV-TR', 'HMV-TR'])
    .withMessage('License category must be one of: LMV, HMV, LMV-TR, HMV-TR'),

  body('dateOfBirth')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Date of birth must be a valid date (YYYY-MM-DD)')
    .custom((value) => {
      const age = (new Date() - new Date(value)) / (365.25 * 24 * 60 * 60 * 1000);
      if (age < 18) { throw new Error('Driver must be at least 18 years old'); }
      if (age > 70) { throw new Error('Driver age cannot exceed 70 years'); }
      return true;
    }),

  body('gender')
    .optional()
    .isIn(genders).withMessage(`Gender must be one of: ${genders.join(', ')}`),

  body('experienceYears')
    .optional()
    .isInt({ min: 0, max: 60 }).withMessage('Experience years must be between 0 and 60'),

  body('address')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Address must not exceed 500 characters'),

  body('bloodGroup')
    .optional()
    .trim()
    .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    .withMessage('Invalid blood group'),

  body('emergencyContact')
    .optional()
    .trim()
    .matches(/^[6-9]\d{9}$/).withMessage('Emergency contact must be a valid 10-digit mobile number'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
];

// ── Update Driver ─────────────────────────────────────────────
export const updateDriverValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid driver ID'),

  body('firstName')
    .optional()
    .trim().notEmpty().withMessage('First name cannot be empty')
    .isLength({ max: 100 }),

  body('lastName')
    .optional()
    .trim().notEmpty().withMessage('Last name cannot be empty')
    .isLength({ max: 100 }),

  body('phone')
    .optional()
    .trim()
    .matches(/^[6-9]\d{9}$/).withMessage('Phone must be a valid 10-digit Indian mobile number'),

  body('status')
    .optional()
    .isIn(driverStatuses).withMessage(`Status must be one of: ${driverStatuses.join(', ')}`),

  body('licenseExpiry')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('License expiry must be a valid date (YYYY-MM-DD)'),

  body('experienceYears')
    .optional()
    .isInt({ min: 0, max: 60 }),

  body('emergencyContact')
    .optional()
    .trim()
    .matches(/^[6-9]\d{9}$/).withMessage('Emergency contact must be a valid 10-digit mobile number'),
];

export default {
  listDriversValidation,
  createDriverValidation,
  updateDriverValidation,
};
