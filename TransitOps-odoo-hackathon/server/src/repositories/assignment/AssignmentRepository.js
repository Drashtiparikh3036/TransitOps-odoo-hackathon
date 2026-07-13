/**
 * repositories/assignment/AssignmentRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class AssignmentRepository {
  async findAll({ page, limit, status, vehicleId, driverId }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = ['va.deleted_at IS NULL'];
    const params = [];

    if (status) { conditions.push('va.status = ?'); params.push(status); }
    if (vehicleId) { conditions.push('va.vehicle_id = ?'); params.push(vehicleId); }
    if (driverId) { conditions.push('va.driver_id = ?'); params.push(driverId); }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM vehicle_assignments va ${where}`, params);

    const rows = await query(
      `SELECT va.id, va.vehicle_id, va.driver_id, va.start_date, va.end_date,
              va.start_odometer, va.end_odometer, va.status, va.notes, va.created_at,
              v.registration_number, v.make, v.model,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name, d.phone AS driver_phone
       FROM vehicle_assignments va
       INNER JOIN vehicles v ON v.id = va.vehicle_id
       INNER JOIN drivers d ON d.id = va.driver_id
       ${where} ORDER BY va.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { assignments: rows, total };
  }

  async findById(id) {
    const [row] = await query(
      `SELECT va.*, v.registration_number, v.make, v.model, v.status AS vehicle_status,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name,
              d.phone AS driver_phone, d.license_number, d.status AS driver_status
       FROM vehicle_assignments va
       INNER JOIN vehicles v ON v.id = va.vehicle_id
       INNER JOIN drivers d ON d.id = va.driver_id
       WHERE va.id = ? AND va.deleted_at IS NULL LIMIT 1`,
      [id],
    );
    return row || null;
  }

  async findActiveByVehicle(vehicleId) {
    const [row] = await query(
      `SELECT id FROM vehicle_assignments WHERE vehicle_id = ? AND status = 'active' AND deleted_at IS NULL LIMIT 1`,
      [vehicleId],
    );
    return row || null;
  }

  async findActiveByDriver(driverId) {
    const [row] = await query(
      `SELECT id FROM vehicle_assignments WHERE driver_id = ? AND status = 'active' AND deleted_at IS NULL LIMIT 1`,
      [driverId],
    );
    return row || null;
  }

  async create(data) {
    const result = await query(
      `INSERT INTO vehicle_assignments
        (vehicle_id, driver_id, start_date, end_date, start_odometer, notes, status, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
      [data.vehicleId, data.driverId, data.startDate, data.endDate || null,
       data.startOdometer || null, data.notes || null, data.createdBy, data.createdBy],
    );
    return result.insertId;
  }

  async endAssignment(id, { endDate, endOdometer, updatedBy }) {
    await query(
      `UPDATE vehicle_assignments SET
         status = 'ended', end_date = ?, end_odometer = ?,
         updated_by = ?, updated_at = NOW()
       WHERE id = ?`,
      [endDate, endOdometer || null, updatedBy, id],
    );
  }

  async update(id, { notes, endDate, updatedBy }) {
    await query(
      `UPDATE vehicle_assignments SET
         notes = COALESCE(?, notes), end_date = COALESCE(?, end_date),
         updated_by = ?, updated_at = NOW()
       WHERE id = ?`,
      [notes, endDate, updatedBy, id],
    );
  }
}

export default new AssignmentRepository();
