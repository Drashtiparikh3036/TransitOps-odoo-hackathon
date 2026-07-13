/**
 * repositories/dashboard/DashboardRepository.js
 * All aggregation queries for the dashboard.
 */

import { query } from '../../config/database.js';

export class DashboardRepository {
  async getVehicleStats() {
    return query(
      `SELECT status, COUNT(*) AS count
       FROM vehicles WHERE deleted_at IS NULL GROUP BY status`,
    );
  }

  async getDriverStats() {
    return query(
      `SELECT status, COUNT(*) AS count
       FROM drivers WHERE deleted_at IS NULL GROUP BY status`,
    );
  }

  async getTripStats() {
    const [stats] = await query(
      `SELECT
         COUNT(*) AS total_trips,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_trips,
         SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS active_trips,
         SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_trips,
         SUM(CASE WHEN DATE(scheduled_start) = CURDATE() THEN 1 ELSE 0 END) AS todays_trips,
         COALESCE(SUM(distance_km), 0) AS total_distance_km
       FROM trips WHERE deleted_at IS NULL`,
    );
    return stats;
  }

  async getMonthlyFuelCost() {
    return query(
      `SELECT DATE_FORMAT(fuel_date, '%Y-%m') AS month,
              COALESCE(SUM(total_amount), 0) AS total_cost,
              COALESCE(SUM(quantity_liters), 0) AS total_liters
       FROM fuel_logs WHERE deleted_at IS NULL
         AND fuel_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY month ORDER BY month ASC`,
    );
  }

  async getMonthlyExpense() {
    return query(
      `SELECT DATE_FORMAT(expense_date, '%Y-%m') AS month,
              category,
              COALESCE(SUM(amount), 0) AS total_amount
       FROM expenses WHERE deleted_at IS NULL AND status != 'rejected'
         AND expense_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY month, category ORDER BY month ASC`,
    );
  }

  async getActiveTripsSummary() {
    return query(
      `SELECT t.id, t.trip_number, t.origin, t.destination, t.status,
              t.scheduled_start, t.actual_start,
              v.registration_number, v.make, v.model,
              CONCAT(d.first_name, ' ', d.last_name) AS driver_name
       FROM trips t
       INNER JOIN vehicles v ON v.id = t.vehicle_id
       INNER JOIN drivers d ON d.id = t.driver_id
       WHERE t.status IN ('dispatched', 'in_progress') AND t.deleted_at IS NULL
       ORDER BY t.scheduled_start ASC`,
    );
  }

  async getRecentActivities(limit = 10) {
    return query(
      `SELECT al.id, al.action, al.entity, al.entity_id, al.description, al.created_at,
              CONCAT(u.first_name, ' ', u.last_name) AS user_name
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id
       ORDER BY al.created_at DESC LIMIT ?`,
      [limit],
    );
  }

  async getMaintenanceAlerts() {
    return query(
      `SELECT v.registration_number, mr.title, mr.scheduled_date, mr.status,
              DATEDIFF(mr.scheduled_date, CURDATE()) AS days_remaining
       FROM maintenance_records mr
       INNER JOIN vehicles v ON v.id = mr.vehicle_id
       WHERE mr.deleted_at IS NULL
         AND mr.status IN ('scheduled', 'overdue')
         AND mr.scheduled_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
       ORDER BY mr.scheduled_date ASC LIMIT 10`,
    );
  }

  async getDocumentExpiryAlerts() {
    return query(
      `SELECT v.registration_number, vd.document_type, vd.expiry_date,
              DATEDIFF(vd.expiry_date, CURDATE()) AS days_remaining
       FROM vehicle_documents vd
       INNER JOIN vehicles v ON v.id = vd.vehicle_id
       WHERE vd.deleted_at IS NULL AND v.deleted_at IS NULL
         AND vd.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
       ORDER BY vd.expiry_date ASC LIMIT 10`,
    );
  }

  async getTopVehiclesByDistance(limit = 5) {
    return query(
      `SELECT v.registration_number, v.make, v.model,
              COUNT(t.id) AS trip_count,
              COALESCE(SUM(t.distance_km), 0) AS total_distance,
              COALESCE(SUM(fl.total_amount), 0) AS total_fuel_cost
       FROM vehicles v
       LEFT JOIN trips t ON t.vehicle_id = v.id AND t.status = 'completed' AND t.deleted_at IS NULL
       LEFT JOIN fuel_logs fl ON fl.vehicle_id = v.id AND fl.deleted_at IS NULL
       WHERE v.deleted_at IS NULL
       GROUP BY v.id ORDER BY total_distance DESC LIMIT ?`,
      [limit],
    );
  }
}

export default new DashboardRepository();
