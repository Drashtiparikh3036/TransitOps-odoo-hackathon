/**
 * services/expense/ExpenseService.js
 */

import expenseRepository from '../../repositories/expense/ExpenseRepository.js';
import { AppError } from '../../utils/AppError.js';
import { MESSAGES } from '../../constants/messages.js';
import { createAuditLog } from '../../middleware/auditLog.js';
import { AUDIT_ACTION } from '../../constants/status.js';

export class ExpenseService {
  async listExpenses(filters) {
    return expenseRepository.findAll(filters);
  }

  async getExpenseById(id) {
    const expense = await expenseRepository.findById(id);
    if (!expense) { throw AppError.notFound(MESSAGES.EXPENSE.NOT_FOUND); }
    return expense;
  }

  async createExpense(data, createdBy) {
    const id = await expenseRepository.create({ ...data, createdBy });
    await createAuditLog({
      userId: createdBy, action: AUDIT_ACTION.CREATE, entity: 'expenses', entityId: id,
      description: `Expense submitted: ${data.category} - ${data.amount} ${data.currency || 'INR'}`,
    });
    return this.getExpenseById(id);
  }

  async updateExpense(id, data, updatedBy) {
    const expense = await expenseRepository.findById(id);
    if (!expense) { throw AppError.notFound(MESSAGES.EXPENSE.NOT_FOUND); }
    if (expense.status !== 'pending') {
      throw AppError.badRequest(MESSAGES.EXPENSE.CANNOT_MODIFY, 'CANNOT_MODIFY');
    }
    await expenseRepository.update(id, { ...data, updatedBy });
    return this.getExpenseById(id);
  }

  async deleteExpense(id, deletedBy) {
    const expense = await expenseRepository.findById(id);
    if (!expense) { throw AppError.notFound(MESSAGES.EXPENSE.NOT_FOUND); }
    if (expense.status !== 'pending') {
      throw AppError.badRequest(MESSAGES.EXPENSE.CANNOT_MODIFY, 'CANNOT_MODIFY');
    }
    await expenseRepository.softDelete(id, deletedBy);
  }

  async approveExpense(id, approvedBy) {
    const expense = await expenseRepository.findById(id);
    if (!expense) { throw AppError.notFound(MESSAGES.EXPENSE.NOT_FOUND); }
    if (expense.status !== 'pending') {
      throw AppError.badRequest('Only pending expenses can be approved', 'NOT_PENDING');
    }
    await expenseRepository.approve(id, approvedBy);
    await createAuditLog({
      userId: approvedBy, action: AUDIT_ACTION.APPROVE, entity: 'expenses', entityId: id,
    });
    return this.getExpenseById(id);
  }

  async rejectExpense(id, { rejectionReason }, rejectedBy) {
    const expense = await expenseRepository.findById(id);
    if (!expense) { throw AppError.notFound(MESSAGES.EXPENSE.NOT_FOUND); }
    if (expense.status !== 'pending') {
      throw AppError.badRequest('Only pending expenses can be rejected', 'NOT_PENDING');
    }
    await expenseRepository.reject(id, { rejectionReason, rejectedBy });
    await createAuditLog({
      userId: rejectedBy, action: AUDIT_ACTION.REJECT, entity: 'expenses', entityId: id,
      description: `Expense rejected: ${rejectionReason}`,
    });
    return this.getExpenseById(id);
  }

  async uploadReceipt(id, file, userId) {
    const expense = await expenseRepository.findById(id);
    if (!expense) { throw AppError.notFound(MESSAGES.EXPENSE.NOT_FOUND); }
    const filePath = file.path.replace(/\\/g, '/');
    await expenseRepository.updateReceiptFile(id, filePath, userId);
    return this.getExpenseById(id);
  }

  async getExpenseSummary(filters) {
    return expenseRepository.getExpenseSummary(filters);
  }
}

export default new ExpenseService();
