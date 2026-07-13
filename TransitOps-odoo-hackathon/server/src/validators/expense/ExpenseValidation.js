/**
 * validators/expense/ExpenseValidation.js
 * express-validator chains for all expense endpoints.
 */

import { body, query, param } from 'express-validator';
import { EXPENSE_STATUS, EXPENSE_CATEGORY } from '../../constants/status.js';

const expenseStatuses = Object.values(EXPENSE_STATUS);
const expenseCategories = Object.values(EXPENSE_CATEGORY);

// ── List Expenses ─────────────────────────────────────────────
export const listExpensesValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
  query('vehicleId').optional().isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),
  query('driverId').optional().isInt({ min: 1 }).withMessage('Driver ID must be a positive integer'),
  query('tripId').optional().isInt({ min: 1 }).withMessage('Trip ID must be a positive integer'),
  query('status').optional().isIn(expenseStatuses)
    .withMessage(`Status must be one of: ${expenseStatuses.join(', ')}`),
  query('category').optional().isIn(expenseCategories)
    .withMessage(`Category must be one of: ${expenseCategories.join(', ')}`),
  query('startDate').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('startDate must be a valid date (YYYY-MM-DD)'),
  query('endDate').optional().isDate({ format: 'YYYY-MM-DD' })
    .withMessage('endDate must be a valid date (YYYY-MM-DD)'),
];

// ── Create Expense ────────────────────────────────────────────
export const createExpenseValidation = [
  body('vehicleId')
    .optional()
    .isInt({ min: 1 }).withMessage('Vehicle ID must be a positive integer'),

  body('driverId')
    .optional()
    .isInt({ min: 1 }).withMessage('Driver ID must be a positive integer'),

  body('tripId')
    .optional()
    .isInt({ min: 1 }).withMessage('Trip ID must be a positive integer'),

  body('expenseDate')
    .notEmpty().withMessage('Expense date is required')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Expense date must be a valid date (YYYY-MM-DD)')
    .custom((value) => {
      if (new Date(value) > new Date()) {
        throw new Error('Expense date cannot be in the future');
      }
      return true;
    }),

  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(expenseCategories)
    .withMessage(`Category must be one of: ${expenseCategories.join(', ')}`),

  body('description')
    .trim().notEmpty().withMessage('Description is required')
    .isLength({ max: 1000 }).withMessage('Description must not exceed 1000 characters'),

  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),

  body('currency')
    .optional()
    .trim()
    .isLength({ min: 3, max: 3 }).withMessage('Currency must be a 3-letter ISO code (e.g. INR)')
    .toUpperCase(),

  body('receiptNumber')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Receipt number must not exceed 100 characters'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
];

// ── Update Expense ────────────────────────────────────────────
export const updateExpenseValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid expense ID'),

  body('expenseDate')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Expense date must be a valid date (YYYY-MM-DD)'),

  body('category')
    .optional()
    .isIn(expenseCategories)
    .withMessage(`Category must be one of: ${expenseCategories.join(', ')}`),

  body('description')
    .optional()
    .trim().notEmpty().withMessage('Description cannot be empty')
    .isLength({ max: 1000 }),

  body('amount')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
];

// ── Reject Expense ────────────────────────────────────────────
export const rejectExpenseValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid expense ID'),

  body('rejectionReason')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Rejection reason must not exceed 500 characters'),
];

export default {
  listExpensesValidation,
  createExpenseValidation,
  updateExpenseValidation,
  rejectExpenseValidation,
};
