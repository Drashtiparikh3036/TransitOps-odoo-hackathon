/**
 * routes/expense/expense.routes.js
 * Prefix: /api/v1/expenses
 */

import { Router } from 'express';
import expenseController from '../../controllers/expense/ExpenseController.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { uploadRateLimiter } from '../../middleware/rateLimiter.js';
import { expenseReceiptUploader } from '../../config/multer.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import {
  listExpensesValidation,
  createExpenseValidation,
  updateExpenseValidation,
  rejectExpenseValidation,
} from '../../validators/expense/ExpenseValidation.js';

const router = Router();
router.use(authenticate);

/**
 * @route   GET /api/v1/expenses
 * @access  Private — Expense.List
 */
router.get(
  '/',
  authorize(PERMISSIONS.EXPENSE_LIST),
  listExpensesValidation,
  validate,
  expenseController.listExpenses.bind(expenseController),
);

/**
 * @route   POST /api/v1/expenses
 * @access  Private — Expense.Create
 */
router.post(
  '/',
  authorize(PERMISSIONS.EXPENSE_CREATE),
  createExpenseValidation,
  validate,
  expenseController.createExpense.bind(expenseController),
);

/**
 * @route   GET /api/v1/expenses/summary
 * @access  Private — Expense.Read
 */
router.get(
  '/summary',
  authorize(PERMISSIONS.EXPENSE_READ),
  expenseController.getExpenseSummary.bind(expenseController),
);

/**
 * @route   GET /api/v1/expenses/:id
 * @access  Private — Expense.Read
 */
router.get(
  '/:id',
  authorize(PERMISSIONS.EXPENSE_READ),
  expenseController.getExpense.bind(expenseController),
);

/**
 * @route   PUT /api/v1/expenses/:id
 * @access  Private — Expense.Update
 */
router.put(
  '/:id',
  authorize(PERMISSIONS.EXPENSE_UPDATE),
  updateExpenseValidation,
  validate,
  expenseController.updateExpense.bind(expenseController),
);

/**
 * @route   DELETE /api/v1/expenses/:id
 * @access  Private — Expense.Delete
 */
router.delete(
  '/:id',
  authorize(PERMISSIONS.EXPENSE_DELETE),
  expenseController.deleteExpense.bind(expenseController),
);

/**
 * @route   PATCH /api/v1/expenses/:id/approve
 * @access  Private — Expense.Approve
 */
router.patch(
  '/:id/approve',
  authorize(PERMISSIONS.EXPENSE_APPROVE),
  expenseController.approveExpense.bind(expenseController),
);

/**
 * @route   PATCH /api/v1/expenses/:id/reject
 * @access  Private — Expense.Reject
 */
router.patch(
  '/:id/reject',
  authorize(PERMISSIONS.EXPENSE_REJECT),
  rejectExpenseValidation,
  validate,
  expenseController.rejectExpense.bind(expenseController),
);

/**
 * @route   POST /api/v1/expenses/:id/receipt
 * @access  Private — Expense.Create
 */
router.post(
  '/:id/receipt',
  authorize(PERMISSIONS.EXPENSE_CREATE),
  uploadRateLimiter,
  expenseReceiptUploader.single('receipt'),
  expenseController.uploadReceipt.bind(expenseController),
);

export default router;
