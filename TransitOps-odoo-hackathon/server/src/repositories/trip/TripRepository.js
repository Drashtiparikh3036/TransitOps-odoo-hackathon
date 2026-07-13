/**
 * repositories/trip/TripRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class TripRepository {
  async findAll({ page, limit, status, vehicleId, driverId, startDate, endDate }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = ['t.deleted_at IS NULL'];
    const params = [];

    if (status) { conditions.push('t.status = ?'); params.push(status); }
    if (vehicleId) { conditions.push('t.vehicle_id = ?'); params.push(vehicleId); }
    if (driverId) { conditions.push('t.driver_id = ?'); params.push(driverId); }
    if (startDate) { conditions.push('DATE(t.scheduled_start) >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('DATE(t.scheduled_start) <= ?'); params.push(endDate); }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM trips t ${where}`, params);

    const trips = await query(
      `SELECT t.id, t.trip_number, t.origin, t.destination, t.status,
              t.scheduled_start, t.scheduled_end, t.actual_start, t.actual_end,
              t.distance_km, t.created_at,
              v.registration_number, v.make, v.model,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name
       FROM trips t
       INNER JOIN vehicles v ON v.id = t.vehicle_id
       INNER JOIN drivers d ON d.id = t.driver_id
       ${where} ORDER BY t.scheduled_start DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { trips, total };
  }

  async findById(id) {
    const [trip] = await query(
      `SELECT t.*, v.registration_number, v.make, v.model, v.fuel_type,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name,
              d.phone AS driver_phone, d.license_number
       FROM trips t
       INNER JOIN vehicles v ON v.id = t.vehicle_id
       INNER JOIN drivers d ON d.id = t.driver_id
       WHERE t.id = ? AND t.deleted_at IS NULL LIMIT 1`,
      [id],
    );
    return trip || null;
  }

  async findByTripNumber(tripNumber) {
    const [t] = await query(
      `SELECT id FROM trips WHERE trip_number = ? AND deleted_at IS NULL LIMIT 1`,
      [tripNumber],
    );
    return t || null;
  }

  async create(data) {
    const result = await query(
      `INSERT INTO trips
        (trip_number, vehicle_id, driver_id, assignment_id, origin, destination, purpose,
         scheduled_start, scheduled_end, start_odometer, passenger_count, cargo_weight_kg,
         route_notes, status, dispatched_by, created_by, updated_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'dispatched',?,?,?)`,
      [
        data.tripNumber, data.vehicleId, data.driverId, data.assignmentId || null,
        data.origin, data.destination, data.purpose || null,
        data.scheduledStart, data.scheduledEnd || null, data.startOdometer || null,
        data.passengerCount || null, data.cargoWeightKg || null,
        data.routeNotes || null, data.dispatchedBy, data.createdBy, data.createdBy,
      ],
    );
    return result.insertId;
  }

  async updateStatus(id, status, updatedBy, extra = {}) {
    await query(
      `UPDATE trips SET
         status = ?, actual_start = COALESCE(?, actual_start),
         actual_end = COALESCE(?, actual_end),
         end_odometer = COALESCE(?, end_odometer),
         distance_km = COALESCE(?, distance_km),
         cancellation_reason = COALESCE(?, cancellation_reason),
         completed_by = COALESCE(?, completed_by),
         updated_by = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        status, extra.actualStart || null, extra.actualEnd || null,
        extra.endOdometer || null, extra.distanceKm || null,
        extra.cancellationReason || null, extra.completedBy || null,
        updatedBy, id,
      ],
    );
  }

  async generateTripNumber() {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const [{ count }] = await query(
      `SELECT COUNT(*) AS count FROM trips WHERE DATE(created_at) = CURDATE()`,
    );
    const seq = String(count + 1).padStart(3, '0');
    return `TRP-${dateStr}-${seq}`;
  }

  // Get all expenses and fuel logs for a trip
  async getTripSummary(tripId) {
    const [fuelTotal] = await query(
      `SELECT COALESCE(SUM(total_amount), 0) AS total_fuel_cost, 
              COALESCE(SUM(quantity_liters), 0) AS total_fuel_liters
       FROM fuel_logs WHERE trip_id = ? AND deleted_at IS NULL`,
      [tripId],
    );
    const [expenseTotal] = await query(
      `SELECT COALESCE(SUM(amount), 0) AS total_expense
       FROM expenses WHERE trip_id = ? AND deleted_at IS NULL`,
      [tripId],
    );
    return { fuelTotal, expenseTotal };
  }
}

export default new TripRepository();
