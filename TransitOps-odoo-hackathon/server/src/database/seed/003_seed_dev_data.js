/**
 * seed/003_seed_dev_data.js
 * Populates test data for vehicles, drivers, trips, fuel, expenses, and maintenance.
 */

import { query } from '../../config/database.js';
import logger from '../../config/logger.js';

export const seedDevData = async () => {
  logger.info('Seeding development operational data...');

  // 1. Vehicles
  const vehicles = [
    [1, 'GJ01AB4521', 'Tata', 'Winger', 2022, 'van', 'diesel', 500, 74000, 620000, 'available', 1],
    [2, 'GJ01AB9981', 'Ashok Leyland', 'Dost', 2021, 'truck', 'diesel', 5000, 182000, 2450000, 'available', 1],
    [3, 'GJ01AB1120', 'Mahindra', 'Bolero', 2023, 'van', 'diesel', 1000, 66000, 410000, 'available', 1],
    [4, 'GJ01AB0087', 'Tata', 'Ace', 2020, 'van', 'diesel', 750, 241900, 590000, 'available', 1],
    [5, 'GJ01AB1104', 'BharatBenz', '1617R', 2022, 'truck', 'diesel', 5000, 120000, 2000000, 'available', 1]
  ];

  for (const v of vehicles) {
    await query(`
      INSERT IGNORE INTO vehicles (id, registration_number, make, model, year, vehicle_type, fuel_type, payload_capacity_kg, odometer_km, purchase_price, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, v);
  }

  // 2. Drivers
  const drivers = [
    [1, 'Alex', 'Smith', '9876543210', 'DL-88213', 'LMV', '2028-12-31', 'available', 1],
    [2, 'John', 'Doe', '9822012345', 'DL-44120', 'HMV', '2025-03-31', 'suspended', 1],
    [3, 'Suresh', 'Kumar', '9911012345', 'DL-77031', 'HMV', '2027-08-31', 'available', 1],
    [4, 'Priya', 'Patel', '9744012345', 'DL-90045', 'LMV', '2027-01-31', 'available', 1]
  ];

  for (const d of drivers) {
    await query(`
      INSERT IGNORE INTO drivers (id, first_name, last_name, phone, license_number, license_type, license_expiry, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, d);
  }

  // 3. Trips
  const trips = [
    [1, 'TR001', 1, 1, 'Gandhinagar Depot', 'Ahmedabad Hub', '2026-07-06 08:00:00', 350, null, 'in_progress', 1],
    [2, 'TR002', 2, 3, 'Gandhinagar Depot', 'Ahmedabad Hub', '2026-07-06 09:00:00', 3000, 38.00, 'completed', 1],
    [3, 'TR003', 3, 4, 'Gandhinagar Depot', 'Ahmedabad Hub', '2026-07-06 10:00:00', 600, null, 'scheduled', 1],
    [4, 'TR004', 5, 3, 'Vatva Industrial Area', 'Sanand Warehouse', '2026-07-06 11:00:00', 4500, null, 'in_progress', 1],
    [5, 'TR006', 3, 1, 'Mansa', 'Kalol Depot', '2026-07-06 12:00:00', 400, null, 'scheduled', 1]
  ];

  for (const t of trips) {
    await query(`
      INSERT IGNORE INTO trips (id, trip_number, vehicle_id, driver_id, origin, destination, scheduled_start, cargo_weight_kg, distance_km, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, t);
  }

  // 4. Maintenance Records
  const maintenance = [
    [1, 1, 'oil_change', 'Oil Change', '2026-07-07', 2500.00, 'completed', 1],
    [2, 2, 'other', 'Engine Repair', '2026-07-06', 18000.00, 'completed', 1],
    [3, 3, 'tire_rotation', 'Tyre Replace', '2026-07-05', 6200.00, 'completed', 1]
  ];

  for (const m of maintenance) {
    await query(`
      INSERT IGNORE INTO maintenance_records (id, vehicle_id, maintenance_type, title, scheduled_date, cost, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, m);
  }

  // 5. Fuel Logs
  const fuel = [
    [1, 1, 1, '2026-07-05', 'diesel', 42.00, 75.00, 3150.00, 1],
    [2, 2, 2, '2026-07-06', 'diesel', 110.00, 76.36, 8400.00, 1],
    [3, 3, 3, '2026-07-05', 'diesel', 28.00, 73.21, 2050.00, 1]
  ];

  for (const f of fuel) {
    await query(`
      INSERT IGNORE INTO fuel_logs (id, vehicle_id, trip_id, fuel_date, fuel_type, quantity_liters, price_per_liter, total_amount, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, f);
  }

  // 6. Expenses
  const expenses = [
    [1, 2, 'toll', 'NH8 Highway Toll charge', 120.00, '2026-07-06', 'approved', 1],
    [2, null, 'repair', 'Oil Change log linked expense', 2500.00, '2026-07-07', 'approved', 1],
    [3, null, 'repair', 'Engine Repair log linked expense', 18000.00, '2026-07-06', 'approved', 1]
  ];

  for (const e of expenses) {
    await query(`
      INSERT IGNORE INTO expenses (id, trip_id, category, description, amount, expense_date, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, e);
  }

  logger.info('✅ Development operational data seeded successfully');
};
