/**
 * repositories/report/ReportRepository.js
 * Complex reporting queries.
 */

import { query } from '../../config/database.js';

export class ReportRepository {
  async vehicleUtilizationReport({ startDate, endDate, vehicleId }) {
    const conditions = ['t.deleted_at IS NULL', 't.status = "completed"'];
    const params = [];

    if (startDate) { conditions.push('DATE(t.scheduled_start) >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('DATE(t.scheduled_start) <= ?'); params.push(endDate); }
    if (vehicleId) { conditions.push('t.vehicle_id = ?'); params.push(vehicleId); }

    return query(
      `SELECT v.id AS vehicle_id, v.registration_number, v.make, v.model, v.vehicle_type,
              COUNT(t.id) AS total_trips,
              COALESCE(SUM(t.distance_km), 0) AS total_distance_km,
              COALESCE(AVG(t.distance_km), 0) AS avg_trip_distance,
              COALESCE(SUM(fl.total_amount), 0) AS total_fuel_cost,
              COALESCE(SUM(fl.quantity_liters), 0) AS total_fuel_liters,
              COALESCE(AVG(fl.mileage_kmpl), 0) AS avg_fuel_efficiency
       FROM vehicles v
       LEFT JOIN trips t ON t.vehicle_id = v.id AND ${conditions.join(' AND ')}
       LEFT JOIN fuel_logs fl ON fl.vehicle_id = v.id AND fl.deleted_at IS NULL
       WHERE v.deleted_at IS NULL
       GROUP BY v.id
       ORDER BY total_distance_km DESC`,
      params,
    );
  }

  async fuelConsumptionReport({ startDate, endDate, vehicleId, driverId }) {
    const conditions = ['fl.deleted_at IS NULL'];
    const params = [];

    if (startDate) { conditions.push('fl.fuel_date >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('fl.fuel_date <= ?'); params.push(endDate); }
    if (vehicleId) { conditions.push('fl.vehicle_id = ?'); params.push(vehicleId); }
    if (driverId) { conditions.push('fl.driver_id = ?'); params.push(driverId); }

    return query(
      `SELECT fl.fuel_date, v.registration_number, v.make, v.model,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name,
              fl.fuel_type, fl.quantity_liters, fl.price_per_liter,
              fl.total_amount, fl.odometer_km, fl.mileage_kmpl, fl.fuel_station
       FROM fuel_logs fl
       INNER JOIN vehicles v ON v.id = fl.vehicle_id
       LEFT JOIN drivers d ON d.id = fl.driver_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY fl.fuel_date DESC`,
      params,
    );
  }

  async driverPerformanceReport({ startDate, endDate, driverId }) {
    const conditions = ['t.deleted_at IS NULL', 't.status = "completed"'];
    const params = [];

    if (startDate) { conditions.push('DATE(t.actual_start) >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('DATE(t.actual_end) <= ?'); params.push(endDate); }
    if (driverId) { conditions.push('t.driver_id = ?'); params.push(driverId); }

    return query(
      `SELECT d.id, CONCAT(d.first_name, ' ', d.last_name) AS driver_name,
              d.license_number, d.experience_years,
              COUNT(t.id) AS total_trips,
              COALESCE(SUM(t.distance_km), 0) AS total_distance,
              COALESCE(SUM(fl.total_amount), 0) AS total_fuel_cost,
              COALESCE(SUM(e.amount), 0) AS total_expenses
       FROM drivers d
       LEFT JOIN trips t ON t.driver_id = d.id AND ${conditions.join(' AND ')}
       LEFT JOIN fuel_logs fl ON fl.driver_id = d.id AND fl.deleted_at IS NULL
       LEFT JOIN expenses e ON e.driver_id = d.id AND e.deleted_at IS NULL AND e.status = 'approved'
       WHERE d.deleted_at IS NULL
       GROUP BY d.id ORDER BY total_trips DESC`,
      params,
    );
  }

  async tripSummaryReport({ startDate, endDate, vehicleId, driverId, status }) {
    const conditions = ['t.deleted_at IS NULL'];
    const params = [];

    if (startDate) { conditions.push('DATE(t.scheduled_start) >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('DATE(t.scheduled_start) <= ?'); params.push(endDate); }
    if (vehicleId) { conditions.push('t.vehicle_id = ?'); params.push(vehicleId); }
    if (driverId) { conditions.push('t.driver_id = ?'); params.push(driverId); }
    if (status) { conditions.push('t.status = ?'); params.push(status); }

    return query(
      `SELECT t.trip_number, t.origin, t.destination, t.status,
              t.scheduled_start, t.actual_start, t.actual_end, t.distance_km,
              v.registration_number, CONCAT(d.first_name, ' ', d.last_name) AS driver_name,
              COALESCE(fl_sum.fuel_cost, 0) AS trip_fuel_cost,
              COALESCE(exp_sum.expense_total, 0) AS trip_expense_total
       FROM trips t
       INNER JOIN vehicles v ON v.id = t.vehicle_id
       INNER JOIN drivers d ON d.id = t.driver_id
       LEFT JOIN (SELECT trip_id, SUM(total_amount) AS fuel_cost FROM fuel_logs WHERE deleted_at IS NULL GROUP BY trip_id) fl_sum ON fl_sum.trip_id = t.id
       LEFT JOIN (SELECT trip_id, SUM(amount) AS expense_total FROM expenses WHERE deleted_at IS NULL AND status != 'rejected' GROUP BY trip_id) exp_sum ON exp_sum.trip_id = t.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY t.scheduled_start DESC`,
      params,
    );
  }

  async maintenanceSummaryReport({ startDate, endDate, vehicleId, status }) {
    const conditions = ['mr.deleted_at IS NULL'];
    const params = [];

    if (startDate) { conditions.push('mr.scheduled_date >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('mr.scheduled_date <= ?'); params.push(endDate); }
    if (vehicleId) { conditions.push('mr.vehicle_id = ?'); params.push(vehicleId); }
    if (status) { conditions.push('mr.status = ?'); params.push(status); }

    return query(
      `SELECT mr.title, mr.maintenance_type, mr.scheduled_date, mr.completed_at,
              mr.status, mr.cost, mr.vendor_name, v.registration_number, v.make, v.model
       FROM maintenance_records mr
       INNER JOIN vehicles v ON v.id = mr.vehicle_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY mr.scheduled_date DESC`,
      params,
    );
  }

  async expenseSummaryReport({ startDate, endDate, vehicleId, driverId, status, category }) {
    const conditions = ['e.deleted_at IS NULL'];
    const params = [];

    if (startDate) { conditions.push('e.expense_date >= ?'); params.push(startDate); }
    if (endDate) { conditions.push('e.expense_date <= ?'); params.push(endDate); }
    if (vehicleId) { conditions.push('e.vehicle_id = ?'); params.push(vehicleId); }
    if (driverId) { conditions.push('e.driver_id = ?'); params.push(driverId); }
    if (status) { conditions.push('e.status = ?'); params.push(status); }
    if (category) { conditions.push('e.category = ?'); params.push(category); }

    return query(
      `SELECT e.expense_date, e.category, e.description, e.amount, e.status,
              v.registration_number,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name,
              CONCAT(u.first_name, ' ', u.last_name) AS submitted_by
       FROM expenses e
       LEFT JOIN vehicles v ON v.id = e.vehicle_id
       LEFT JOIN drivers d ON d.id = e.driver_id
       LEFT JOIN users u ON u.id = e.created_by
       WHERE ${conditions.join(' AND ')}
       ORDER BY e.expense_date DESC`,
      params,
    );
  }
}

export default new ReportRepository();
