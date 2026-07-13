-- ============================================================
-- Migration 001: Users & Authentication Tables
-- ============================================================

CREATE DATABASE IF NOT EXISTS fleet_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fleet_management;

-- ── Users ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  first_name    VARCHAR(100)    NOT NULL,
  last_name     VARCHAR(100)    NOT NULL,
  email         VARCHAR(255)    NOT NULL,
  phone         VARCHAR(20)     NULL,
  password_hash VARCHAR(255)    NOT NULL,
  profile_photo VARCHAR(500)    NULL,
  status        ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active',
  gender        ENUM('male','female','other')         NULL,
  date_of_birth DATE            NULL,
  address       TEXT            NULL,
  last_login_at TIMESTAMP       NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at    TIMESTAMP       NULL,
  created_by    BIGINT UNSIGNED NULL,
  updated_by    BIGINT UNSIGNED NULL,

  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_status (status),
  INDEX idx_users_deleted_at (deleted_at),
  INDEX idx_users_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Refresh Tokens ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       BIGINT UNSIGNED NOT NULL,
  token_hash    VARCHAR(64)     NOT NULL COMMENT 'SHA-256 hash of the raw token',
  user_agent    VARCHAR(500)    NULL,
  ip_address    VARCHAR(45)     NULL,
  expires_at    TIMESTAMP       NOT NULL,
  revoked_at    TIMESTAMP       NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_refresh_token_hash (token_hash),
  INDEX idx_rt_user_id (user_id),
  INDEX idx_rt_expires_at (expires_at),
  CONSTRAINT fk_rt_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Password Reset Tokens ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS password_resets (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       BIGINT UNSIGNED NOT NULL,
  token_hash    VARCHAR(64)     NOT NULL COMMENT 'SHA-256 hash',
  expires_at    TIMESTAMP       NOT NULL,
  used_at       TIMESTAMP       NULL,
  ip_address    VARCHAR(45)     NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_pr_token_hash (token_hash),
  INDEX idx_pr_user_id (user_id),
  CONSTRAINT fk_pr_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Login History ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS login_history (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       BIGINT UNSIGNED NOT NULL,
  ip_address    VARCHAR(45)     NULL,
  user_agent    VARCHAR(500)    NULL,
  status        ENUM('success','failed') NOT NULL DEFAULT 'success',
  failure_reason VARCHAR(255)   NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_lh_user_id (user_id),
  INDEX idx_lh_created_at (created_at),
  CONSTRAINT fk_lh_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
