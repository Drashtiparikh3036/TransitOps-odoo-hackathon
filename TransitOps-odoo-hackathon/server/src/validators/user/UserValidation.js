/**
 * validators/user/UserValidation.js
 */

import { body, query, param } from 'express-validator';
import { USER_STATUS, GENDER } from '../../constants/status.js';

export const createUserValidation = [
  body('firstName').trim().notEmpty().withMessage('First name is required')
    .isLength({ max: 100 }).withMessage('First name max 100 characters'),
  body('lastName').trim().notEmpty().withMessage('Last name is required')
    .isLength({ max: 100 }).withMessage('Last name max 100 characters'),
  body('email').trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address').normalizeEmail(),
  body('phone').optional().trim()
    .matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number'),
  body('password').notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must include uppercase, lowercase, and a number'),
  body('roleIds').optional().isArray().withMessage('roleIds must be an array')
    .custom((arr) => arr.every((id) => Number.isInteger(Number(id))))
    .withMessage('Each roleId must be an integer'),
  body('status').optional().isIn(Object.values(USER_STATUS))
    .withMessage(`Status must be one of: ${Object.values(USER_STATUS).join(', ')}`),
  body('gender').optional().isIn(Object.values(GENDER))
    .withMessage(`Gender must be one of: ${Object.values(GENDER).join(', ')}`),
  body('dateOfBirth').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('Date of birth must be YYYY-MM-DD'),
];

export const updateUserValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid user ID'),
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty')
    .isLength({ max: 100 }),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty')
    .isLength({ max: 100 }),
  body('phone').optional().trim()
    .matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number'),
  body('status').optional().isIn(Object.values(USER_STATUS))
    .withMessage(`Status must be one of: ${Object.values(USER_STATUS).join(', ')}`),
  body('gender').optional().isIn(Object.values(GENDER)),
  body('dateOfBirth').optional().isDate({ format: 'YYYY-MM-DD' }),
];

export const listUsersValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
  query('status').optional().isIn(Object.values(USER_STATUS)),
  query('search').optional().trim().isLength({ max: 100 }),
];

export const assignRoleValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid user ID'),
  body('roleId').notEmpty().withMessage('Role ID is required')
    .isInt({ min: 1 }).withMessage('Invalid role ID'),
];

export default {
  createUserValidation,
  updateUserValidation,
  listUsersValidation,
  assignRoleValidation,
};
