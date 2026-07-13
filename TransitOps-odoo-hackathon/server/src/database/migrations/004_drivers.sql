-- ============================================================
-- Migration 004: Drivers & Driver Documents
-- ============================================================

USE fleet_management;

-- ── Drivers ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS drivers (
  id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_code       VARCHAR(50)     NULL,
  first_name          VARCHAR(100)    NOT NULL,
  last_name           VARCHAR(100)    NOT NULL,
  email               VARCHAR(255)    NULL,
  phone               VARCHAR(20)     NOT NULL,
  alternate_phone     VARCHAR(20)     NULL,
  date_of_birth       DATE            NULL,
  gender              ENUM('male','female','other') NULL,
  blood_group         VARCHAR(10)     NULL,
  address             TEXT            NULL,
  city                VARCHAR(100)    NULL,
  state               VARCHAR(100)    NULL,
  pincode             VARCHAR(10)     NULL,
  license_number      VARCHAR(50)     NOT NULL,
  license_type        VARCHAR(50)     NULL COMMENT 'LMV, HMV, etc.',
  license_expiry      DATE            NULL,
  badge_number        VARCHAR(50)     NULL,
  joining_date        DATE            NULL,
  experience_years    TINYINT UNSIGNED NOT NULL DEFAULT 0,
  profile_photo       VARCHAR(500)    NULL,
  emergency_contact   VARCHAR(100)    NULL,
  emergency_phone     VARCHAR(20)     NULL,
  status              ENUM('available','assigned','on_trip','on_leave','inactive','suspended')
                      NOT NULL DEFAULT 'available',
  linked_user_id      BIGINT UNSIGNED NULL COMMENT 'If the driver also has a system login',
  notes               TEXT            NULL,
  created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at          TIMESTAMP       NULL,
  created_by          BIGINT UNSIGNED NULL,
  updated_by          BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  UNIQUE KEY uq_driver_license (license_number),
  INDEX idx_driver_phone (phone),
  INDEX idx_driver_status (status),
  INDEX idx_driver_deleted_at (deleted_at),
  INDEX idx_driver_license_expiry (license_expiry),
  CONSTRAINT fk_driver_linked_user FOREIGN KEY (linked_user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_driver_created_by  FOREIGN KEY (created_by)     REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_driver_updated_by  FOREIGN KEY (updated_by)     REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Driver Documents ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS driver_documents (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  driver_id     BIGINT UNSIGNED NOT NULL,
  document_type VARCHAR(100)    NOT NULL COMMENT 'license, aadhar, pan, address_proof, etc.',
  document_name VARCHAR(255)    NOT NULL,
  file_path     VARCHAR(500)    NOT NULL,
  file_size     INT UNSIGNED    NULL,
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
  INDEX idx_dd_driver_id (driver_id),
  INDEX idx_dd_doc_type (document_type),
  INDEX idx_dd_expiry (expiry_date),
  CONSTRAINT fk_dd_driver_id  FOREIGN KEY (driver_id)   REFERENCES drivers(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_dd_created_by FOREIGN KEY (created_by)  REFERENCES users(id)   ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
