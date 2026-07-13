-- =====================================================================
-- TransitOps Smart Transport Operations Platform
-- Initial Seed Data
-- =====================================================================

USE transitops;

-- Disable triggers and foreign keys temporarily to ensure clean seeding
SET @OLD_FOREIGN_KEY_CHECKS = @@FOREIGN_KEY_CHECKS;
SET FOREIGN_KEY_CHECKS = 0;

-- Clear any existing data
TRUNCATE TABLE expenses;
TRUNCATE TABLE fuel_logs;
TRUNCATE TABLE maintenance_logs;
TRUNCATE TABLE trips;
TRUNCATE TABLE drivers;
TRUNCATE TABLE vehicles;
TRUNCATE TABLE users;
TRUNCATE TABLE settings;

-- Restore foreign keys
SET FOREIGN_KEY_CHECKS = @OLD_FOREIGN_KEY_CHECKS;

-- 1. Seed Settings
INSERT INTO settings (depot_name, currency, distance_unit)
VALUES ('Gandhinagar Depot GJ4', 'INR (Rs)', 'Kilometers');

-- 2. Seed Users (Authentication & RBAC)
-- Password hashes represent dummy hashes for 'transitops2026'
INSERT INTO users (email, password_hash, role)
VALUES 
('raven.k@transitops.in', '$2b$12$K1r5eN2i3sO4p5s6p7l8a9t10f11m12g13m14s15h16a17s18h19a20', 'Fleet Manager'),
('dispatcher@transitops.in', '$2b$12$K1r5eN2i3sO4p5s6p7l8a9t10f11m12g13m14s15h16a17s18h19a20', 'Dispatcher'),
('safety.off@transitops.in', '$2b$12$K1r5eN2i3sO4p5s6p7l8a9t10f11m12g13m14s15h16a17s18h19a20', 'Safety Officer'),
('finance.anl@transitops.in', '$2b$12$K1r5eN2i3sO4p5s6p7l8a9t10f11m12g13m14s15h16a17s18h19a20', 'Financial Analyst');

-- 3. Seed Vehicles
INSERT INTO vehicles (id, registration_no, model_name, type, capacity_kg, odometer, acquisition_cost, status)
VALUES 
(1, 'GJ01AB4521', 'VAN-05', 'Van', 500, 74000, 620000.00, 'Available'),
(2, 'GJ01AB9981', 'TRUCK-11', 'Truck', 5000, 182000, 2450000.00, 'Available'),
(3, 'GJ01AB1120', 'MINI-03', 'Mini', 1000, 66000, 410000.00, 'Available'),
(4, 'GJ01AB0087', 'VAN-09', 'Van', 750, 241900, 590000.00, 'Available'),
(5, 'GJ01AB1104', 'TRUCK-04', 'Truck', 5000, 120000, 2000000.00, 'Available');

-- 4. Seed Drivers
INSERT INTO drivers (id, name, license_no, category, license_expiry, contact, trip_completion_rate, safety_score, status)
VALUES 
(1, 'Alex', 'DL-88213', 'LMV', '2028-12-31', '98765xxxxx', 96.00, 96.00, 'Active'),
-- John is suspended and has an expired license (March 2025)
(2, 'John', 'DL-44120', 'HMV', '2025-03-31', '98220xxxxx', 90.00, 70.00, 'Suspended'),
(3, 'Suresh', 'DL-77031', 'HMV', '2027-08-31', '99110xxxxx', 99.00, 99.00, 'Active'),
(4, 'Priya', 'DL-90045', 'LMV', '2027-01-31', '97440xxxxx', 88.00, 88.00, 'Off Duty');

-- 5. Seed Trips
-- Disable triggers temporarily during seeding so we can insert historical data 
-- without violating the double-booking rules of our active triggers.
SET @DISABLE_TRIGGERS = 1;

INSERT INTO trips (id, trip_code, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, actual_distance_km, status, eta, revenue, completed_at)
VALUES 
-- TR001 is currently active (On Trip)
(1, 'TR001', 'Gandhinagar Depot', 'Ahmedabad Hub', 1, 1, 350, 38.00, NULL, 'On Trip', '45 min', 0.00, NULL),
-- TR002 is historical (Completed)
(2, 'TR002', 'Gandhinagar Depot', 'Ahmedabad Hub', 2, 3, 3000, 38.00, 38.00, 'Completed', NULL, 8500.00, '2026-07-06 14:00:00'),
-- TR003 is dispatched (Dispatched)
(3, 'TR003', 'Gandhinagar Depot', 'Ahmedabad Hub', 3, 4, 600, 38.00, NULL, 'Dispatched', '1h 10m', 0.00, NULL),
-- TR004 is active on TRUCK-04
(4, 'TR004', 'Vatva Industrial Area', 'Sanand Warehouse', 5, 3, 4500, 45.00, NULL, 'On Trip', '1h 30m', 0.00, NULL),
-- TR006 is a draft trip awaiting assignment
(5, 'TR006', 'Mansa', 'Kalol Depot', 3, 1, 400, 25.00, NULL, 'Draft', NULL, 0.00, NULL);

SET @DISABLE_TRIGGERS = NULL;

-- 6. Seed Maintenance Logs
INSERT INTO maintenance_logs (id, vehicle_id, service_type, cost, service_date, status)
VALUES 
(1, 1, 'Oil Change', 2500.00, '2026-07-07', 'Closed'),
(2, 2, 'Engine Repair', 18000.00, '2026-07-06', 'Closed'),
(3, 3, 'Tyre Replace', 6200.00, '2026-07-05', 'Closed');

-- 7. Seed Fuel Logs
INSERT INTO fuel_logs (id, vehicle_id, trip_id, log_date, liters, fuel_cost)
VALUES 
(1, 1, 1, '2026-07-05', 42.00, 3150.00),
(2, 2, 2, '2026-07-06', 110.00, 8400.00),
(3, 3, 3, '2026-07-05', 28.00, 2050.00);

-- 8. Seed Expenses
INSERT INTO expenses (trip_id, maintenance_id, category, cost, expense_date, description)
VALUES 
-- Toll for trip TR002
(2, NULL, 'Toll', 120.00, '2026-07-06', 'NH8 Highway Toll charge'),
-- Maintenance links
(NULL, 1, 'Maintenance', 2500.00, '2026-07-07', 'Oil Change log linked expense'),
(NULL, 2, 'Maintenance', 18000.00, '2026-07-06', 'Engine Repair log linked expense'),
(NULL, 3, 'Maintenance', 6200.00, '2026-07-05', 'Tyre Replace log linked expense'),
-- Fuel links
(NULL, NULL, 'Fuel', 3150.00, '2026-07-05', 'Fuel purchase 42L - VAN-05'),
(NULL, NULL, 'Fuel', 8400.00, '2026-07-06', 'Fuel purchase 110L - TRUCK-11'),
(NULL, NULL, 'Fuel', 2050.00, '2026-07-05', 'Fuel purchase 28L - MINI-03');
