/**
 * repositories/expense/ExpenseRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class ExpenseRepository {
  async findAll({ page, limit, vehicleId, driverId, tripId, status, category, startDate, endDate }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = ['e.deleted_at IS NULL'];
    const params = [];

    if (vehicleId) { conditions.push('e.vehicle_id = ?'); params.push(vehicleId); }
    if (driverId) { conditions.push('e.driver_id = ?'); params.push(driverId); }
    if (tripId) { conditions.push('e.trip_id = ?'); params.push(tripId); }
    if (status) { conditions.push('e.status = ?'); params.push(status); }
    if (category) { conditions.push('e.category = ?'); params.push(category); }
    if (startDate) { conditions.push('e.expense_date >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('e.expense_date <= ?'); params.push(endDate); }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM expenses e ${where}`, params);

    const rows = await query(
      `SELECT e.*, v.registration_number,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name,
              CONCAT(u.first_name, ' ', u.last_name) AS submitter_name
       FROM expenses e
       LEFT JOIN vehicles v ON v.id = e.vehicle_id
       LEFT JOIN drivers d ON d.id = e.driver_id
       LEFT JOIN users u ON u.id = e.created_by
       ${where} ORDER BY e.expense_date DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { expenses: rows, total };
  }

  async findById(id) {
    const [row] = await query(
      `SELECT e.*, v.registration_number,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name
       FROM expenses e
       LEFT JOIN vehicles v ON v.id = e.vehicle_id
       LEFT JOIN drivers d ON d.id = e.driver_id
       WHERE e.id = ? AND e.deleted_at IS NULL LIMIT 1`,
      [id],
    );
    return row || null;
  }

  async create(data) {
    const result = await query(
      `INSERT INTO expenses
        (vehicle_id, driver_id, trip_id, expense_date, category, description,
         amount, currency, receipt_number, notes, status, created_by, updated_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,'pending',?,?)`,
      [
        data.vehicleId || null, data.driverId || null, data.tripId || null,
        data.expenseDate, data.category, data.description,
        data.amount, data.currency || 'INR', data.receiptNumber || null,
        data.notes || null, data.createdBy, data.createdBy,
      ],
    );
    return result.insertId;
  }

  async update(id, data) {
    await query(
      `UPDATE expenses SET
         description = COALESCE(?, description), amount = COALESCE(?, amount),
         category = COALESCE(?, category), expense_date = COALESCE(?, expense_date),
         notes = COALESCE(?, notes), updated_by = ?, updated_at = NOW()
       WHERE id = ? AND deleted_at IS NULL AND status = 'pending'`,
      [data.description, data.amount, data.category, data.expenseDate, data.notes, data.updatedBy, id],
    );
  }

  async approve(id, approvedBy) {
    await query(
      `UPDATE expenses SET status = 'approved', approved_by = ?, approved_at = NOW(),
         updated_by = ?, updated_at = NOW()
       WHERE id = ? AND status = 'pending' AND deleted_at IS NULL`,
      [approvedBy, approvedBy, id],
    );
  }

  async reject(id, { rejectionReason, rejectedBy }) {
    await query(
      `UPDATE expenses SET status = 'rejected', rejection_reason = ?,
         updated_by = ?, updated_at = NOW()
       WHERE id = ? AND status = 'pending' AND deleted_at IS NULL`,
      [rejectionReason, rejectedBy, id],
    );
  }

  async softDelete(id, deletedBy) {
    await query(
      `UPDATE expenses SET deleted_at = NOW(), updated_by = ? WHERE id = ? AND deleted_at IS NULL`,
      [deletedBy, id],
    );
  }

  async updateReceiptFile(id, filePath, updatedBy) {
    await query(
      `UPDATE expenses SET receipt_file = ?, updated_by = ?, updated_at = NOW() WHERE id = ?`,
      [filePath, updatedBy, id],
    );
  }

  async getExpenseSummary({ vehicleId, startDate, endDate }) {
    const conditions = ['deleted_at IS NULL'];
    const params = [];
    if (vehicleId) { conditions.push('vehicle_id = ?'); params.push(vehicleId); }
    if (startDate) { conditions.push('expense_date >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('expense_date <= ?'); params.push(endDate); }
    const where = `WHERE ${conditions.join(' AND ')}`;

    return query(
      `SELECT category, status,
              COUNT(*) AS count,
              COALESCE(SUM(amount), 0) AS total_amount
       FROM expenses ${where}
       GROUP BY category, status ORDER BY total_amount DESC`,
      params,
    );
  }
}

export default new ExpenseRepository();
