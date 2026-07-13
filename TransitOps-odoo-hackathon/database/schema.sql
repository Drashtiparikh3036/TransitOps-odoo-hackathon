-- =====================================================================
-- TransitOps Smart Transport Operations Platform
-- Database Schema Definition for MySQL
-- =====================================================================

CREATE DATABASE IF NOT EXISTS transitops;
USE transitops;

-- Drop triggers if they exist to allow clean re-runs
DROP TRIGGER IF EXISTS before_trip_insert;
DROP TRIGGER IF EXISTS before_trip_update;
DROP TRIGGER IF EXISTS after_trip_update;
DROP TRIGGER IF EXISTS after_maintenance_insert;
DROP TRIGGER IF EXISTS after_maintenance_update;

-- Drop views if they exist
DROP VIEW IF EXISTS v_vehicle_roi;
DROP VIEW IF EXISTS v_vehicle_operational_costs;
DROP VIEW IF EXISTS v_fuel_efficiency;

-- Drop tables in dependency order
DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS fuel_logs;
DROP TABLE IF EXISTS maintenance_logs;
DROP TABLE IF EXISTS trips;
DROP TABLE IF EXISTS drivers;
DROP TABLE IF EXISTS vehicles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS settings;

-- 1. Settings Table
CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    depot_name VARCHAR(100) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR (Rs)',
    distance_unit VARCHAR(20) NOT NULL DEFAULT 'Kilometers',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Users (Authentication & RBAC) Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst') NOT NULL,
    failed_attempts INT DEFAULT 0,
    locked_until TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Vehicles Registry Table
CREATE TABLE vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    registration_no VARCHAR(20) UNIQUE NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    capacity_kg INT NOT NULL,
    odometer INT NOT NULL DEFAULT 0,
    acquisition_cost DECIMAL(12,2) NOT NULL,
    status ENUM('Available', 'In Shop', 'Retired') NOT NULL DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Drivers Registry & Safety Table
CREATE TABLE drivers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    license_no VARCHAR(50) UNIQUE NOT NULL,
    category ENUM('LMV', 'HMV') NOT NULL,
    license_expiry DATE NOT NULL,
    contact VARCHAR(20),
    trip_completion_rate DECIMAL(5,2) DEFAULT 100.00,
    safety_score DECIMAL(5,2) DEFAULT 100.00,
    status ENUM('Active', 'Suspended', 'Off Duty') NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Trips Table
CREATE TABLE trips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    trip_code VARCHAR(20) UNIQUE NOT NULL,
    source VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    vehicle_id INT NOT NULL,
    driver_id INT NOT NULL,
    cargo_weight_kg INT NOT NULL,
    planned_distance_km DECIMAL(8,2) NOT NULL,
    actual_distance_km DECIMAL(8,2) DEFAULT NULL,
    status ENUM('Draft', 'Pending', 'Dispatched', 'On Trip', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Draft',
    eta VARCHAR(50) DEFAULT NULL,
    revenue DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE RESTRICT,
    FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE RESTRICT
);

-- 6. Maintenance Logs Table
CREATE TABLE maintenance_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    service_type VARCHAR(100) NOT NULL,
    cost DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    service_date DATE NOT NULL,
    status ENUM('Active', 'Closed') NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- 7. Fuel Logs Table
CREATE TABLE fuel_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    trip_id INT DEFAULT NULL,
    log_date DATE NOT NULL,
    liters DECIMAL(8,2) NOT NULL,
    fuel_cost DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL
);

-- 8. Expenses (General & Trip-Specific) Table
CREATE TABLE expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    trip_id INT DEFAULT NULL,
    maintenance_id INT DEFAULT NULL,
    category ENUM('Toll', 'Fuel', 'Maintenance', 'Other') NOT NULL,
    cost DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    expense_date DATE NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
    FOREIGN KEY (maintenance_id) REFERENCES maintenance_logs(id) ON DELETE SET NULL
);

-- =====================================================================
-- Database Automation Triggers (Operational Controls & Business Rules)
-- =====================================================================

DELIMITER //

-- Trigger 1: Before inserting a trip, enforce safety rules, capacity limits, and statuses
CREATE TRIGGER before_trip_insert
BEFORE INSERT ON trips
FOR EACH ROW
BEGIN
    DECLARE v_capacity INT;
    DECLARE v_status VARCHAR(50);
    DECLARE d_status VARCHAR(50);
    DECLARE d_expiry DATE;
    DECLARE active_v_trips INT;
    DECLARE active_d_trips INT;

    IF @DISABLE_TRIGGERS IS NULL THEN
        -- Fetch vehicle attributes
        SELECT capacity_kg, status INTO v_capacity, v_status
        FROM vehicles WHERE id = NEW.vehicle_id;

        -- Fetch driver attributes
        SELECT status, license_expiry INTO d_status, d_expiry
        FROM drivers WHERE id = NEW.driver_id;

        -- Rule: Check vehicle existence
        IF v_capacity IS NULL THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Assign failed: Vehicle does not exist';
        END IF;

        -- Rule: Check driver existence
        IF d_status IS NULL THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Assign failed: Driver does not exist';
        END IF;

        -- Rule: Cargo weight must not exceed vehicle capacity
        IF NEW.cargo_weight_kg > v_capacity THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Dispatch blocked: Cargo weight exceeds vehicle capacity limit';
        END IF;

        -- Rule: Vehicle must be available (cannot be Retired or In Shop)
        IF v_status != 'Available' THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Dispatch blocked: Selected vehicle is In Shop or Retired';
        END IF;

        -- Rule: Driver must be active
        IF d_status != 'Active' THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Dispatch blocked: Driver is Suspended or Off Duty';
        END IF;

        -- Rule: Driver license must not be expired
        IF d_expiry < CURDATE() THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Dispatch blocked: Driver driver license has expired';
        END IF;

        -- Rule: Vehicle must not be on another active trip
        SELECT COUNT(*) INTO active_v_trips
        FROM trips
        WHERE vehicle_id = NEW.vehicle_id AND status IN ('Dispatched', 'On Trip');

        IF active_v_trips > 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Dispatch blocked: Vehicle is currently on another active trip';
        END IF;

        -- Rule: Driver must not be on another active trip
        SELECT COUNT(*) INTO active_d_trips
        FROM trips
        WHERE driver_id = NEW.driver_id AND status IN ('Dispatched', 'On Trip');

        IF active_d_trips > 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Dispatch blocked: Driver is currently assigned to another active trip';
        END IF;
    END IF;
END;
//

-- Trigger 2: Before updating a trip, enforce same safety checks if dispatched or vehicle/driver is modified
CREATE TRIGGER before_trip_update
BEFORE UPDATE ON trips
FOR EACH ROW
BEGIN
    DECLARE v_capacity INT;
    DECLARE v_status VARCHAR(50);
    DECLARE d_status VARCHAR(50);
    DECLARE d_expiry DATE;
    DECLARE active_v_trips INT;
    DECLARE active_d_trips INT;

    IF @DISABLE_TRIGGERS IS NULL THEN
        -- Run checks if the trip is changing from non-active (Draft/Pending/Cancelled) to active (Dispatched/On Trip)
        -- OR if the vehicle/driver/cargo weight is modified during active trip statuses.
        IF (NEW.status IN ('Dispatched', 'On Trip') AND OLD.status NOT IN ('Dispatched', 'On Trip'))
           OR (NEW.status IN ('Dispatched', 'On Trip') AND 
              (NEW.vehicle_id != OLD.vehicle_id OR NEW.driver_id != OLD.driver_id OR NEW.cargo_weight_kg != OLD.cargo_weight_kg)) THEN
            
            -- Fetch vehicle attributes
            SELECT capacity_kg, status INTO v_capacity, v_status
            FROM vehicles WHERE id = NEW.vehicle_id;

            -- Fetch driver attributes
            SELECT status, license_expiry INTO d_status, d_expiry
            FROM drivers WHERE id = NEW.driver_id;

            -- Rule: Cargo weight limit check
            IF NEW.cargo_weight_kg > v_capacity THEN
                SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Dispatch blocked: Cargo weight exceeds vehicle capacity limit';
            END IF;

            -- Rule: Selected vehicle status check (allow if vehicle was already assigned on this trip)
            IF v_status != 'Available' AND NEW.vehicle_id != OLD.vehicle_id THEN
                SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Dispatch blocked: Selected vehicle is In Shop or Retired';
            END IF;

            -- Rule: Selected driver active check (allow if driver was already assigned on this trip)
            IF d_status != 'Active' AND NEW.driver_id != OLD.driver_id THEN
                SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Dispatch blocked: Driver is Suspended or Off Duty';
            END IF;

            -- Rule: Expiration date validation
            IF d_expiry < CURDATE() THEN
                SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Dispatch blocked: Driver driver license has expired';
            END IF;

            -- Rule: Vehicle double-booking check
            SELECT COUNT(*) INTO active_v_trips
            FROM trips
            WHERE vehicle_id = NEW.vehicle_id AND status IN ('Dispatched', 'On Trip') AND id != NEW.id;

            IF active_v_trips > 0 THEN
                SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Dispatch blocked: Vehicle is currently on another active trip';
            END IF;

            -- Rule: Driver double-booking check
            SELECT COUNT(*) INTO active_d_trips
            FROM trips
            WHERE driver_id = NEW.driver_id AND status IN ('Dispatched', 'On Trip') AND id != NEW.id;

            IF active_d_trips > 0 THEN
                SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Dispatch blocked: Driver is currently assigned to another active trip';
            END IF;
        END IF;
    END IF;
END;
//

-- Trigger 3: After trip is completed, automatically sync odometer, record completion time
CREATE TRIGGER after_trip_update
AFTER UPDATE ON trips
FOR EACH ROW
BEGIN
    DECLARE dist DECIMAL(8,2);
    
    IF @DISABLE_TRIGGERS IS NULL THEN
        IF NEW.status = 'Completed' AND OLD.status != 'Completed' THEN
            SET dist = COALESCE(NEW.actual_distance_km, NEW.planned_distance_km);

            -- Rule: Increment odometer on vehicle
            UPDATE vehicles 
            SET odometer = odometer + ROUND(dist)
            WHERE id = NEW.vehicle_id;
        END IF;
    END IF;
END;
//

-- Trigger 4: Active maintenance automatically marks a vehicle "In Shop"
CREATE TRIGGER after_maintenance_insert
AFTER INSERT ON maintenance_logs
FOR EACH ROW
BEGIN
    IF @DISABLE_TRIGGERS IS NULL THEN
        IF NEW.status = 'Active' THEN
            UPDATE vehicles 
            SET status = 'In Shop' 
            WHERE id = NEW.vehicle_id;
        END IF;
    END IF;
END;
//

-- Trigger 5: Closing maintenance updates vehicle back to "Available" (unless Retired or other active maintenance exists)
CREATE TRIGGER after_maintenance_update
AFTER UPDATE ON maintenance_logs
FOR EACH ROW
BEGIN
    DECLARE active_count INT;
    
    IF @DISABLE_TRIGGERS IS NULL THEN
        -- If a log becomes active, send vehicle to shop
        IF NEW.status = 'Active' AND OLD.status != 'Active' THEN
            UPDATE vehicles 
            SET status = 'In Shop' 
            WHERE id = NEW.vehicle_id;
            
        -- If log is closed, check other active maintenance for this vehicle
        ELSEIF NEW.status = 'Closed' AND OLD.status != 'Closed' THEN
            SELECT COUNT(*) INTO active_count 
            FROM maintenance_logs 
            WHERE vehicle_id = NEW.vehicle_id AND status = 'Active';
            
            IF active_count = 0 THEN
                UPDATE vehicles 
                SET status = 'Available' 
                WHERE id = NEW.vehicle_id AND status = 'In Shop';
            END IF;
        END IF;
    END IF;
END;
//

DELIMITER ;

-- =====================================================================
-- Database Views (Analytics, Reports, and Metrics)
-- =====================================================================

-- View 1: Vehicle Operational Costs (Aggregates Fuel + Maintenance + Tolls + Misc)
CREATE VIEW v_vehicle_operational_costs AS
SELECT 
    v.id AS vehicle_id,
    v.registration_no,
    v.model_name,
    COALESCE((SELECT SUM(fuel_cost) FROM fuel_logs WHERE vehicle_id = v.id), 0.00) AS total_fuel_cost,
    COALESCE((SELECT SUM(cost) FROM maintenance_logs WHERE vehicle_id = v.id), 0.00) AS total_maintenance_cost,
    COALESCE((
        SELECT SUM(e.cost) 
        FROM expenses e
        LEFT JOIN trips t ON e.trip_id = t.id
        WHERE e.category IN ('Toll', 'Other') AND (t.vehicle_id = v.id OR e.trip_id IS NULL)
    ), 0.00) AS total_other_expenses,
    (
        COALESCE((SELECT SUM(fuel_cost) FROM fuel_logs WHERE vehicle_id = v.id), 0.00) +
        COALESCE((SELECT SUM(cost) FROM maintenance_logs WHERE vehicle_id = v.id), 0.00) +
        COALESCE((
            SELECT SUM(e.cost) 
            FROM expenses e
            LEFT JOIN trips t ON e.trip_id = t.id
            WHERE e.category IN ('Toll', 'Other') AND (t.vehicle_id = v.id OR e.trip_id IS NULL)
        ), 0.00)
    ) AS total_operational_cost
FROM vehicles v;

-- View 2: Vehicle Return on Investment (ROI)
-- ROI = (Total Revenue - (Maintenance + Fuel + Expenses)) / Acquisition Cost
CREATE VIEW v_vehicle_roi AS
SELECT 
    voc.vehicle_id,
    voc.registration_no,
    voc.model_name,
    v.acquisition_cost,
    COALESCE((SELECT SUM(revenue) FROM trips WHERE vehicle_id = voc.vehicle_id AND status = 'Completed'), 0.00) AS total_revenue,
    voc.total_operational_cost,
    -- ROI Calculation formatted as percentage
    ROUND(
        ((COALESCE((SELECT SUM(revenue) FROM trips WHERE vehicle_id = voc.vehicle_id AND status = 'Completed'), 0.00) - voc.total_operational_cost) / v.acquisition_cost) * 100, 
        2
    ) AS roi_percentage
FROM v_vehicle_operational_costs voc
JOIN vehicles v ON voc.vehicle_id = v.id;

-- View 3: Fuel Efficiency (in kilometers per liter - km/l)
CREATE VIEW v_fuel_efficiency AS
SELECT 
    v.id AS vehicle_id,
    v.registration_no,
    v.model_name,
    -- Total distance computed from completed trips
    COALESCE((SELECT SUM(COALESCE(actual_distance_km, planned_distance_km)) FROM trips WHERE vehicle_id = v.id AND status = 'Completed'), 0.00) AS total_distance_traveled,
    -- Total fuel liters consumed
    COALESCE((SELECT SUM(liters) FROM fuel_logs WHERE vehicle_id = v.id), 0.00) AS total_liters_consumed,
    -- km/l calculation
    CASE 
        WHEN COALESCE((SELECT SUM(liters) FROM fuel_logs WHERE vehicle_id = v.id), 0) = 0 THEN 0.00
        ELSE ROUND(
            COALESCE((SELECT SUM(COALESCE(actual_distance_km, planned_distance_km)) FROM trips WHERE vehicle_id = v.id AND status = 'Completed'), 0.00) / 
            (SELECT SUM(liters) FROM fuel_logs WHERE vehicle_id = v.id), 
            2
        )
    END AS km_per_liter
FROM vehicles v;
