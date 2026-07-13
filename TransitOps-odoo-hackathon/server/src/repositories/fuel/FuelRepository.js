/**
 * repositories/fuel/FuelRepository.js
 */

import { query } from '../../config/database.js';
import { parsePagination } from '../../utils/pagination.js';

export class FuelRepository {
  async findAll({ page, limit, vehicleId, driverId, tripId, startDate, endDate }) {
    const { offset } = parsePagination({ page, limit });
    const conditions = ['fl.deleted_at IS NULL'];
    const params = [];

    if (vehicleId) { conditions.push('fl.vehicle_id = ?'); params.push(vehicleId); }
    if (driverId) { conditions.push('fl.driver_id = ?'); params.push(driverId); }
    if (tripId) { conditions.push('fl.trip_id = ?'); params.push(tripId); }
    if (startDate) { conditions.push('fl.fuel_date >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('fl.fuel_date <= ?'); params.push(endDate); }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM fuel_logs fl ${where}`, params);

    const rows = await query(
      `SELECT fl.*, v.registration_number, v.make, v.model,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name
       FROM fuel_logs fl
       INNER JOIN vehicles v ON v.id = fl.vehicle_id
       LEFT JOIN drivers d ON d.id = fl.driver_id
       ${where} ORDER BY fl.fuel_date DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit, 10), parseInt(offset, 10)],
    );

    return { fuelLogs: rows, total };
  }

  async findById(id) {
    const [row] = await query(
      `SELECT fl.*, v.registration_number, CONCAT(d.first_name, ' ', d.last_name) AS driver_name
       FROM fuel_logs fl
       INNER JOIN vehicles v ON v.id = fl.vehicle_id
       LEFT JOIN drivers d ON d.id = fl.driver_id
       WHERE fl.id = ? AND fl.deleted_at IS NULL LIMIT 1`,
      [id],
    );
    return row || null;
  }

  async create(data) {
    const result = await query(
      `INSERT INTO fuel_logs
        (vehicle_id, driver_id, trip_id, fuel_date, fuel_type, quantity_liters,
         price_per_liter, total_amount, odometer_km, fuel_station, receipt_number,
         receipt_file, mileage_kmpl, notes, created_by, updated_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        data.vehicleId, data.driverId || null, data.tripId || null,
        data.fuelDate, data.fuelType, data.quantityLiters,
        data.pricePerLiter, data.totalAmount, data.odometerKm || null,
        data.fuelStation || null, data.receiptNumber || null,
        data.receiptFile || null, data.mileageKmpl || null,
        data.notes || null, data.createdBy, data.createdBy,
      ],
    );
    return result.insertId;
  }

  async update(id, data) {
    await query(
      `UPDATE fuel_logs SET
         fuel_date = COALESCE(?, fuel_date), quantity_liters = COALESCE(?, quantity_liters),
         price_per_liter = COALESCE(?, price_per_liter), total_amount = COALESCE(?, total_amount),
         odometer_km = COALESCE(?, odometer_km), fuel_station = COALESCE(?, fuel_station),
         notes = COALESCE(?, notes), updated_by = ?, updated_at = NOW()
       WHERE id = ? AND deleted_at IS NULL`,
      [data.fuelDate, data.quantityLiters, data.pricePerLiter, data.totalAmount,
       data.odometerKm, data.fuelStation, data.notes, data.updatedBy, id],
    );
  }

  async softDelete(id, deletedBy) {
    await query(
      `UPDATE fuel_logs SET deleted_at = NOW(), updated_by = ? WHERE id = ? AND deleted_at IS NULL`,
      [deletedBy, id],
    );
  }

  // Business: calculate mileage from previous fuel log
  async getLastOdometerForVehicle(vehicleId, beforeId) {
    const [row] = await query(
      `SELECT odometer_km FROM fuel_logs
       WHERE vehicle_id = ? AND deleted_at IS NULL AND id < ? AND odometer_km IS NOT NULL
       ORDER BY fuel_date DESC, id DESC LIMIT 1`,
      [vehicleId, beforeId],
    );
    return row ? row.odometer_km : null;
  }

  async getVehicleFuelSummary(vehicleId) {
    const [row] = await query(
      `SELECT COUNT(*) AS total_fills,
              COALESCE(SUM(quantity_liters), 0) AS total_liters,
              COALESCE(SUM(total_amount), 0) AS total_cost,
              COALESCE(AVG(mileage_kmpl), 0) AS avg_mileage
       FROM fuel_logs WHERE vehicle_id = ? AND deleted_at IS NULL`,
      [vehicleId],
    );
    return row;
  }
}

export default new FuelRepository();
