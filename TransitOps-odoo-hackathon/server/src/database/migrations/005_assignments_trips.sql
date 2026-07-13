-- ============================================================
-- Migration 005: Vehicle Assignments & Trips
-- ============================================================

USE fleet_management;

-- ── Vehicle Assignments ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS vehicle_assignments (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id    BIGINT UNSIGNED NOT NULL,
  driver_id     BIGINT UNSIGNED NOT NULL,
  start_date    DATE            NOT NULL,
  end_date      DATE            NULL COMMENT 'NULL = open-ended / current assignment',
  start_odometer DECIMAL(12,2)  NULL,
  end_odometer  DECIMAL(12,2)   NULL,
  status        ENUM('active','ended','cancelled') NOT NULL DEFAULT 'active',
  notes         TEXT            NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at    TIMESTAMP       NULL,
  created_by    BIGINT UNSIGNED NULL,
  updated_by    BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  INDEX idx_va_vehicle_id (vehicle_id),
  INDEX idx_va_driver_id (driver_id),
  INDEX idx_va_status (status),
  INDEX idx_va_start_date (start_date),
  INDEX idx_va_deleted_at (deleted_at),
  CONSTRAINT fk_va_vehicle_id FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_va_driver_id  FOREIGN KEY (driver_id)  REFERENCES drivers(id)  ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_va_created_by FOREIGN KEY (created_by) REFERENCES users(id)    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_va_updated_by FOREIGN KEY (updated_by) REFERENCES users(id)    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Trips ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS trips (
  id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  trip_number         VARCHAR(50)     NOT NULL COMMENT 'Human-readable trip ID, e.g. TRP-20240115-001',
  vehicle_id          BIGINT UNSIGNED NOT NULL,
  driver_id           BIGINT UNSIGNED NOT NULL,
  assignment_id       BIGINT UNSIGNED NULL,
  origin              VARCHAR(255)    NOT NULL,
  destination         VARCHAR(255)    NOT NULL,
  purpose             TEXT            NULL,
  scheduled_start     DATETIME        NOT NULL,
  scheduled_end       DATETIME        NULL,
  actual_start        DATETIME        NULL,
  actual_end          DATETIME        NULL,
  start_odometer      DECIMAL(12,2)   NULL,
  end_odometer        DECIMAL(12,2)   NULL,
  distance_km         DECIMAL(10,2)   NULL COMMENT 'Calculated on trip completion',
  status              ENUM('scheduled','dispatched','in_progress','completed','cancelled','delayed')
                      NOT NULL DEFAULT 'scheduled',
  cancellation_reason TEXT            NULL,
  passenger_count     TINYINT UNSIGNED NULL,
  cargo_weight_kg     DECIMAL(10,2)   NULL,
  route_notes         TEXT            NULL,
  completed_by        BIGINT UNSIGNED NULL,
  dispatched_by       BIGINT UNSIGNED NULL,
  created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at          TIMESTAMP       NULL,
  created_by          BIGINT UNSIGNED NULL,
  updated_by          BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  UNIQUE KEY uq_trip_number (trip_number),
  INDEX idx_trip_vehicle_id (vehicle_id),
  INDEX idx_trip_driver_id (driver_id),
  INDEX idx_trip_status (status),
  INDEX idx_trip_scheduled_start (scheduled_start),
  INDEX idx_trip_deleted_at (deleted_at),
  INDEX idx_trip_actual_start (actual_start),
  CONSTRAINT fk_trip_vehicle_id    FOREIGN KEY (vehicle_id)    REFERENCES vehicles(id)            ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_trip_driver_id     FOREIGN KEY (driver_id)     REFERENCES drivers(id)             ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_trip_assignment_id FOREIGN KEY (assignment_id) REFERENCES vehicle_assignments(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_trip_created_by    FOREIGN KEY (created_by)    REFERENCES users(id)               ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_trip_dispatched_by FOREIGN KEY (dispatched_by) REFERENCES users(id)               ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_trip_completed_by  FOREIGN KEY (completed_by)  REFERENCES users(id)               ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
