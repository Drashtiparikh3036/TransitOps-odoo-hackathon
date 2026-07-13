-- ============================================================
-- Migration 003: Vehicles & Vehicle Documents
-- ============================================================

USE fleet_management;

-- ── Vehicles ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vehicles (
  id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  registration_number VARCHAR(50)     NOT NULL,
  make                VARCHAR(100)    NOT NULL COMMENT 'Brand: Toyota, Tata, etc.',
  model               VARCHAR(100)    NOT NULL,
  year                YEAR            NOT NULL,
  color               VARCHAR(50)     NULL,
  vehicle_type        ENUM('car','truck','bus','van','motorcycle','tempo','trailer','other') NOT NULL DEFAULT 'car',
  fuel_type           ENUM('petrol','diesel','cng','electric','lpg','hybrid') NOT NULL DEFAULT 'diesel',
  engine_number       VARCHAR(100)    NULL,
  chassis_number      VARCHAR(100)    NULL,
  seating_capacity    TINYINT UNSIGNED NULL,
  payload_capacity_kg DECIMAL(10,2)   NULL COMMENT 'Tonnes or KG for trucks',
  odometer_km         DECIMAL(12,2)   NOT NULL DEFAULT 0,
  fuel_tank_capacity  DECIMAL(8,2)    NULL,
  purchase_date       DATE            NULL,
  purchase_price      DECIMAL(12,2)   NULL,
  insurance_expiry    DATE            NULL,
  fitness_expiry      DATE            NULL,
  puc_expiry          DATE            NULL,
  rc_expiry           DATE            NULL,
  permit_expiry       DATE            NULL,
  status              ENUM('available','assigned','in_trip','maintenance','breakdown','retired','inactive')
                      NOT NULL DEFAULT 'available',
  image_url           VARCHAR(500)    NULL,
  notes               TEXT            NULL,
  created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at          TIMESTAMP       NULL,
  created_by          BIGINT UNSIGNED NULL,
  updated_by          BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  UNIQUE KEY uq_vehicle_reg (registration_number),
  INDEX idx_vehicle_status (status),
  INDEX idx_vehicle_type (vehicle_type),
  INDEX idx_vehicle_deleted_at (deleted_at),
  INDEX idx_vehicle_insurance_expiry (insurance_expiry),
  INDEX idx_vehicle_fitness_expiry (fitness_expiry),
  CONSTRAINT fk_vehicle_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_vehicle_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Vehicle Documents ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vehicle_documents (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id    BIGINT UNSIGNED NOT NULL,
  document_type ENUM('rc','insurance','puc','fitness','permit','other') NOT NULL,
  document_name VARCHAR(255)    NOT NULL,
  file_path     VARCHAR(500)    NOT NULL,
  file_size     INT UNSIGNED    NULL COMMENT 'bytes',
  mime_type     VARCHAR(100)    NULL,
  issue_date    DATE            NULL,
  expiry_date   DATE            NULL,
  notes         TEXT            NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at    TIMESTAMP       NULL,
  created_by    BIGINT UNSIGNED NULL,
  updated_by    BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  INDEX idx_vd_vehicle_id (vehicle_id),
  INDEX idx_vd_doc_type (document_type),
  INDEX idx_vd_expiry (expiry_date),
  CONSTRAINT fk_vd_vehicle_id FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_vd_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Vehicle Status Logs ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS vehicle_status_logs (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id    BIGINT UNSIGNED NOT NULL,
  old_status    VARCHAR(50)     NULL,
  new_status    VARCHAR(50)     NOT NULL,
  reason        TEXT            NULL,
  changed_by    BIGINT UNSIGNED NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_vsl_vehicle_id (vehicle_id),
  INDEX idx_vsl_created_at (created_at),
  CONSTRAINT fk_vsl_vehicle_id FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_vsl_changed_by FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
