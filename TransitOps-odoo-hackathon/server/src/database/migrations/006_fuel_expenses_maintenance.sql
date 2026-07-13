-- ============================================================
-- Migration 006: Fuel, Expenses & Maintenance
-- ============================================================

USE fleet_management;

-- ── Fuel Logs ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fuel_logs (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id      BIGINT UNSIGNED NOT NULL,
  driver_id       BIGINT UNSIGNED NULL,
  trip_id         BIGINT UNSIGNED NULL,
  fuel_date       DATE            NOT NULL,
  fuel_type       ENUM('petrol','diesel','cng','electric','lpg','hybrid') NOT NULL,
  quantity_liters DECIMAL(8,2)    NOT NULL,
  price_per_liter DECIMAL(8,2)    NOT NULL,
  total_amount    DECIMAL(10,2)   NOT NULL,
  odometer_km     DECIMAL(12,2)   NULL,
  fuel_station    VARCHAR(255)    NULL,
  receipt_number  VARCHAR(100)    NULL,
  receipt_file    VARCHAR(500)    NULL,
  mileage_kmpl    DECIMAL(8,2)    NULL COMMENT 'Calculated: km / liters',
  notes           TEXT            NULL,
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP       NULL,
  created_by      BIGINT UNSIGNED NULL,
  updated_by      BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  INDEX idx_fl_vehicle_id (vehicle_id),
  INDEX idx_fl_driver_id (driver_id),
  INDEX idx_fl_trip_id (trip_id),
  INDEX idx_fl_fuel_date (fuel_date),
  INDEX idx_fl_deleted_at (deleted_at),
  CONSTRAINT fk_fl_vehicle_id FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_fl_driver_id  FOREIGN KEY (driver_id)  REFERENCES drivers(id)  ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_fl_trip_id    FOREIGN KEY (trip_id)    REFERENCES trips(id)    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_fl_created_by FOREIGN KEY (created_by) REFERENCES users(id)    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Expenses ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id      BIGINT UNSIGNED NULL,
  driver_id       BIGINT UNSIGNED NULL,
  trip_id         BIGINT UNSIGNED NULL,
  expense_date    DATE            NOT NULL,
  category        ENUM('fuel','toll','parking','repair','food','accommodation','miscellaneous')
                  NOT NULL DEFAULT 'miscellaneous',
  description     TEXT            NOT NULL,
  amount          DECIMAL(12,2)   NOT NULL,
  currency        VARCHAR(3)      NOT NULL DEFAULT 'INR',
  receipt_file    VARCHAR(500)    NULL,
  receipt_number  VARCHAR(100)    NULL,
  status          ENUM('pending','approved','rejected','reimbursed') NOT NULL DEFAULT 'pending',
  approved_by     BIGINT UNSIGNED NULL,
  approved_at     TIMESTAMP       NULL,
  rejection_reason TEXT           NULL,
  reimbursed_at   TIMESTAMP       NULL,
  notes           TEXT            NULL,
  created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP       NULL,
  created_by      BIGINT UNSIGNED NULL,
  updated_by      BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  INDEX idx_exp_vehicle_id (vehicle_id),
  INDEX idx_exp_driver_id (driver_id),
  INDEX idx_exp_trip_id (trip_id),
  INDEX idx_exp_expense_date (expense_date),
  INDEX idx_exp_status (status),
  INDEX idx_exp_deleted_at (deleted_at),
  CONSTRAINT fk_exp_vehicle_id FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_exp_driver_id  FOREIGN KEY (driver_id)  REFERENCES drivers(id)  ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_exp_trip_id    FOREIGN KEY (trip_id)    REFERENCES trips(id)    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_exp_approved_by FOREIGN KEY (approved_by) REFERENCES users(id)  ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_exp_created_by  FOREIGN KEY (created_by)  REFERENCES users(id)  ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Maintenance Records ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS maintenance_records (
  id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id          BIGINT UNSIGNED NOT NULL,
  maintenance_type    ENUM('preventive','corrective','emergency','inspection','oil_change','tire_rotation','brake_service','other')
                      NOT NULL DEFAULT 'preventive',
  title               VARCHAR(255)    NOT NULL,
  description         TEXT            NULL,
  vendor_name         VARCHAR(255)    NULL,
  vendor_contact      VARCHAR(20)     NULL,
  scheduled_date      DATE            NOT NULL,
  started_at          DATETIME        NULL,
  completed_at        DATETIME        NULL,
  odometer_at_service DECIMAL(12,2)   NULL,
  cost                DECIMAL(12,2)   NULL,
  bill_file           VARCHAR(500)    NULL,
  bill_number         VARCHAR(100)    NULL,
  next_service_date   DATE            NULL,
  next_service_km     DECIMAL(12,2)   NULL,
  status              ENUM('scheduled','in_progress','completed','cancelled','overdue')
                      NOT NULL DEFAULT 'scheduled',
  notes               TEXT            NULL,
  created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at          TIMESTAMP       NULL,
  created_by          BIGINT UNSIGNED NULL,
  updated_by          BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  INDEX idx_mr_vehicle_id (vehicle_id),
  INDEX idx_mr_status (status),
  INDEX idx_mr_scheduled_date (scheduled_date),
  INDEX idx_mr_deleted_at (deleted_at),
  INDEX idx_mr_next_service_date (next_service_date),
  CONSTRAINT fk_mr_vehicle_id FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_mr_created_by FOREIGN KEY (created_by) REFERENCES users(id)    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_mr_updated_by FOREIGN KEY (updated_by) REFERENCES users(id)    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
