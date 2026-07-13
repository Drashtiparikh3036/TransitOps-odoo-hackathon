-- ============================================================
-- Migration 007: Audit Logs, Notifications & Settings
-- ============================================================

USE fleet_management;

-- ── Audit Logs ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       BIGINT UNSIGNED NULL COMMENT 'NULL = system action',
  action        VARCHAR(50)     NOT NULL COMMENT 'CREATE, UPDATE, DELETE, LOGIN, etc.',
  entity        VARCHAR(100)    NOT NULL COMMENT 'Table/resource name',
  entity_id     BIGINT UNSIGNED NULL,
  old_values    JSON            NULL,
  new_values    JSON            NULL,
  ip_address    VARCHAR(45)     NULL,
  user_agent    VARCHAR(500)    NULL,
  description   TEXT            NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_al_user_id (user_id),
  INDEX idx_al_entity (entity),
  INDEX idx_al_entity_id (entity_id),
  INDEX idx_al_action (action),
  INDEX idx_al_created_at (created_at),
  CONSTRAINT fk_al_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Notifications ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       BIGINT UNSIGNED NOT NULL COMMENT 'Recipient',
  title         VARCHAR(255)    NOT NULL,
  message       TEXT            NOT NULL,
  type          ENUM('info','warning','alert','success') NOT NULL DEFAULT 'info',
  status        ENUM('unread','read') NOT NULL DEFAULT 'unread',
  related_entity VARCHAR(100)   NULL COMMENT 'e.g. trips, vehicles',
  related_id    BIGINT UNSIGNED NULL,
  email_sent    TINYINT(1)      NOT NULL DEFAULT 0,
  email_sent_at TIMESTAMP       NULL,
  read_at       TIMESTAMP       NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at    TIMESTAMP       NULL,
  created_by    BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  INDEX idx_notif_user_id (user_id),
  INDEX idx_notif_status (status),
  INDEX idx_notif_type (type),
  INDEX idx_notif_deleted_at (deleted_at),
  INDEX idx_notif_created_at (created_at),
  CONSTRAINT fk_notif_user_id    FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE  ON UPDATE CASCADE,
  CONSTRAINT fk_notif_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Settings ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  setting_key   VARCHAR(150)    NOT NULL COMMENT 'e.g. company.name, email.notifications',
  setting_value TEXT            NULL,
  data_type     ENUM('string','number','boolean','json') NOT NULL DEFAULT 'string',
  description   TEXT            NULL,
  is_public     TINYINT(1)      NOT NULL DEFAULT 0 COMMENT '1 = accessible without auth',
  group_name    VARCHAR(100)    NULL COMMENT 'Groups settings in the UI',
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by    BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  UNIQUE KEY uq_settings_key (setting_key),
  INDEX idx_settings_group (group_name),
  CONSTRAINT fk_settings_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Default Settings ──────────────────────────────────────────
INSERT IGNORE INTO settings (setting_key, setting_value, data_type, description, is_public, group_name) VALUES
('company.name',                   'Fleet Management Company',  'string',  'Company display name',                  1, 'company'),
('company.address',                '',                           'string',  'Company address',                       0, 'company'),
('company.phone',                  '',                           'string',  'Company phone number',                  0, 'company'),
('company.email',                  '',                           'string',  'Company contact email',                 0, 'company'),
('email.notifications.enabled',   'true',                       'boolean', 'Enable/disable email notifications',    0, 'notifications'),
('email.maintenance.reminder_days','7',                          'number',  'Days before maintenance due to notify', 0, 'notifications'),
('email.insurance.reminder_days',  '30',                         'number',  'Days before insurance expiry to alert', 0, 'notifications'),
('fuel.default_currency',          'INR',                        'string',  'Default currency for fuel costs',       0, 'fuel'),
('trip.auto_complete_hours',       '24',                         'number',  'Auto-complete trips after N hours',     0, 'trips'),
('pagination.default_limit',       '20',                         'number',  'Default items per page',                0, 'system');
