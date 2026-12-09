-- EBBTI Corporate CMS & Lead CRM MySQL Schema
-- Compatible with MySQL 5.7+ / 8.0+ and MariaDB 10.2+ (cPanel Shared Hosting)

CREATE TABLE IF NOT EXISTS `cms_settings` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `payload` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_slides` (
  `id` VARCHAR(120) NOT NULL PRIMARY KEY,
  `division` VARCHAR(64) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 1,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `payload` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_slides_pub_order` (`published`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_products` (
  `id` VARCHAR(120) NOT NULL PRIMARY KEY,
  `sku` VARCHAR(80) NOT NULL,
  `division` VARCHAR(64) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 1,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `payload` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_products_pub_order` (`published`, `sort_order`),
  INDEX `idx_products_division` (`division`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_hubs` (
  `id` VARCHAR(120) NOT NULL PRIMARY KEY,
  `region` VARCHAR(64) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 1,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `payload` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_hubs_pub_order` (`published`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_leadership` (
  `id` VARCHAR(120) NOT NULL PRIMARY KEY,
  `sort_order` INT NOT NULL DEFAULT 1,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `payload` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_leadership_pub_order` (`published`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_certifications` (
  `id` VARCHAR(120) NOT NULL PRIMARY KEY,
  `sort_order` INT NOT NULL DEFAULT 1,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `payload` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_certs_pub_order` (`published`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_videos` (
  `id` VARCHAR(120) NOT NULL PRIMARY KEY,
  `source_type` VARCHAR(24) NOT NULL DEFAULT 'youtube',
  `sort_order` INT NOT NULL DEFAULT 1,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `payload` LONGTEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_videos_pub_order` (`published`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` VARCHAR(80) NOT NULL PRIMARY KEY,
  `ticket_id` VARCHAR(80) NOT NULL,
  `source` VARCHAR(40) NOT NULL,
  `division` VARCHAR(64) NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'new',
  `assigned_email` VARCHAR(160) NOT NULL,
  `assigned_officer` VARCHAR(160) NOT NULL DEFAULT '',
  `payload` LONGTEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_inquiries_div_status` (`division`, `status`),
  INDEX `idx_inquiries_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admin_accounts` (
  `uid` VARCHAR(80) NOT NULL PRIMARY KEY,
  `email` VARCHAR(160) NOT NULL UNIQUE,
  `display_name` VARCHAR(160) NOT NULL,
  `role` VARCHAR(32) NOT NULL DEFAULT 'division_manager',
  `assigned_division` VARCHAR(64) NOT NULL DEFAULT 'all',
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `token_hash` CHAR(64) NOT NULL PRIMARY KEY,
  `uid` VARCHAR(80) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_sessions_uid` (`uid`),
  INDEX `idx_sessions_exp` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
