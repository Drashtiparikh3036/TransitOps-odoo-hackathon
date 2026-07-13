/**
 * repositories/maintenance/MaintenanceRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class MaintenanceRepository {
  async findAll({ page, limit, vehicleId, status, maintenanceType, startDate, endDate }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = ['mr.deleted_at IS NULL'];
    const params = [];

    if (vehicleId) { conditions.push('mr.vehicle_id = ?'); params.push(vehicleId); }
    if (status) { conditions.push('mr.status = ?'); params.push(status); }
    if (maintenanceType) { conditions.push('mr.maintenance_type = ?'); params.push(maintenanceType); }
    if (startDate) { conditions.push('mr.scheduled_date >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('mr.scheduled_date <= ?'); params.push(endDate); }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM maintenance_records mr ${where}`, params);

    const rows = await query(
      `SELECT mr.id, mr.vehicle_id, mr.maintenance_type, mr.title, mr.scheduled_date,
              mr.started_at, mr.completed_at, mr.status, mr.cost, mr.vendor_name,
              mr.next_service_date, v.registration_number, v.make, v.model
       FROM maintenance_records mr
       INNER JOIN vehicles v ON v.id = mr.vehicle_id
       ${where} ORDER BY mr.scheduled_date DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { records: rows, total };
  }

  async findById(id) {
    const [row] = await query(
      `SELECT mr.*, v.registration_number, v.make, v.model, v.odometer_km
       FROM maintenance_records mr
       INNER JOIN vehicles v ON v.id = mr.vehicle_id
       WHERE mr.id = ? AND mr.deleted_at IS NULL LIMIT 1`,
      [id],
    );
    return row || null;
  }

  async create(data) {
    const result = await query(
      `INSERT INTO maintenance_records
        (vehicle_id, maintenance_type, title, description, vendor_name, vendor_contact,
         scheduled_date, cost, odometer_at_service, next_service_date, next_service_km,
         notes, status, created_by, updated_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        data.vehicleId, data.maintenanceType, data.title, data.description || null,
        data.vendorName || null, data.vendorContact || null,
        data.scheduledDate, data.cost || null, data.odometerAtService || null,
        data.nextServiceDate || null, data.nextServiceKm || null,
        data.notes || null, data.status || 'scheduled',
        data.createdBy, data.createdBy,
      ],
    );
    return result.insertId;
  }

  async update(id, data) {
    await query(
      `UPDATE maintenance_records SET
         title = COALESCE(?, title),
         description = COALESCE(?, description),
         vendor_name = COALESCE(?, vendor_name),
         scheduled_date = COALESCE(?, scheduled_date),
         started_at = COALESCE(?, started_at),
         completed_at = COALESCE(?, completed_at),
         cost = COALESCE(?, cost),
         bill_number = COALESCE(?, bill_number),
         status = COALESCE(?, status),
         next_service_date = COALESCE(?, next_service_date),
         notes = COALESCE(?, notes),
         updated_by = ?, updated_at = NOW()
       WHERE id = ? AND deleted_at IS NULL`,
      [
        data.title, data.description, data.vendorName, data.scheduledDate,
        data.startedAt, data.completedAt, data.cost, data.billNumber,
        data.status, data.nextServiceDate, data.notes, data.updatedBy, id,
      ],
    );
  }

  async softDelete(id, deletedBy) {
    await query(
      `UPDATE maintenance_records SET deleted_at = NOW(), updated_by = ? WHERE id = ? AND deleted_at IS NULL`,
      [deletedBy, id],
    );
  }

  async updateBillFile(id, filePath, updatedBy) {
    await query(
      `UPDATE maintenance_records SET bill_file = ?, updated_by = ?, updated_at = NOW() WHERE id = ?`,
      [filePath, updatedBy, id],
    );
  }

  // Get overdue maintenance (scheduled date passed, status still scheduled)
  async getOverdueRecords() {
    return query(
      `SELECT mr.id, mr.title, mr.scheduled_date, v.registration_number,
              DATEDIFF(CURDATE(), mr.scheduled_date) AS days_overdue
       FROM maintenance_records mr
       INNER JOIN vehicles v ON v.id = mr.vehicle_id
       WHERE mr.status = 'scheduled'
         AND mr.scheduled_date < CURDATE()
         AND mr.deleted_at IS NULL
       ORDER BY mr.scheduled_date ASC`,
    );
  }

  async getUpcomingRecords(days = 30) {
    return query(
      `SELECT mr.id, mr.title, mr.scheduled_date, v.registration_number,
              DATEDIFF(mr.scheduled_date, CURDATE()) AS days_remaining
       FROM maintenance_records mr
       INNER JOIN vehicles v ON v.id = mr.vehicle_id
       WHERE mr.status = 'scheduled'
         AND mr.scheduled_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ? DAY)
         AND mr.deleted_at IS NULL
       ORDER BY mr.scheduled_date ASC`,
      [days],
    );
  }
}

export default new MaintenanceRepository();
