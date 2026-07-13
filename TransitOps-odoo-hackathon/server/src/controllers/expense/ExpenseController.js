/**
 * controllers/expense/ExpenseController.js
 */

import expenseService from '../../services/expense/ExpenseService.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../utils/response.js';
import { parsePagination } from '../../utils/pagination.js';
import { MESSAGES } from '../../constants/messages.js';

export class ExpenseController {
  async listExpenses(req, res, next) {
    try {
      const { page, limit } = parsePagination(req.query);
      const { vehicleId, driverId, tripId, status, category, startDate, endDate } = req.query;
      const result = await expenseService.listExpenses({ page, limit, vehicleId, driverId, tripId, status, category, startDate, endDate });
      return sendPaginated(res, result.expenses, { page, limit, total: result.total }, MESSAGES.EXPENSE.LIST);
    } catch (err) { return next(err); }
  }

  async getExpense(req, res, next) {
    try {
      const expense = await expenseService.getExpenseById(req.params.id);
      return sendSuccess(res, { message: MESSAGES.EXPENSE.FETCHED, data: expense });
    } catch (err) { return next(err); }
  }

  async createExpense(req, res, next) {
    try {
      const expense = await expenseService.createExpense({
        vehicleId: req.body.vehicleId, driverId: req.body.driverId,
        tripId: req.body.tripId, expenseDate: req.body.expenseDate,
        category: req.body.category, description: req.body.description,
        amount: req.body.amount, currency: req.body.currency,
        receiptNumber: req.body.receiptNumber, notes: req.body.notes,
      }, req.user.id);
      return sendCreated(res, { message: MESSAGES.EXPENSE.CREATED, data: expense });
    } catch (err) { return next(err); }
  }

  async updateExpense(req, res, next) {
    try {
      const expense = await expenseService.updateExpense(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.EXPENSE.UPDATED, data: expense });
    } catch (err) { return next(err); }
  }

  async deleteExpense(req, res, next) {
    try {
      await expenseService.deleteExpense(req.params.id, req.user.id);
      return sendNoContent(res);
    } catch (err) { return next(err); }
  }

  async approveExpense(req, res, next) {
    try {
      const expense = await expenseService.approveExpense(req.params.id, req.user.id);
      return sendSuccess(res, { message: MESSAGES.EXPENSE.APPROVED, data: expense });
    } catch (err) { return next(err); }
  }

  async rejectExpense(req, res, next) {
    try {
      const expense = await expenseService.rejectExpense(req.params.id, req.body, req.user.id);
      return sendSuccess(res, { message: MESSAGES.EXPENSE.REJECTED, data: expense });
    } catch (err) { return next(err); }
  }

  async uploadReceipt(req, res, next) {
    try {
      if (!req.file) { return next(new Error('No file uploaded')); }
      const expense = await expenseService.uploadReceipt(req.params.id, req.file, req.user.id);
      return sendSuccess(res, { message: 'Receipt uploaded', data: expense });
    } catch (err) { return next(err); }
  }

  async getExpenseSummary(req, res, next) {
    try {
      const { vehicleId, startDate, endDate } = req.query;
      const summary = await expenseService.getExpenseSummary({ vehicleId, startDate, endDate });
      return sendSuccess(res, { message: 'Expense summary', data: summary });
    } catch (err) { return next(err); }
  }
}

export default new ExpenseController();
