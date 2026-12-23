
-- KUROGANE HEAVY INDUSTRIES / 黒鉄重工
-- Hi-SYS Core Database / 基幹情報データベース
-- Migration: 001
-- Corporate registry / 企業システム台帳

CREATE DATABASE IF NOT EXISTS kurogane_core
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE kurogane_core;

-- Corporate divisions / 事業部門
CREATE TABLE divisions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(32) NOT NULL UNIQUE,
    name_en VARCHAR(160) NOT NULL,
    name_ja VARCHAR(160) NOT NULL,
    description_en TEXT,
    description_ja TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Enterprise systems / 企業システム
CREATE TABLE systems (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    division_id INT UNSIGNED NOT NULL,
    system_code VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description_en TEXT NOT NULL,
    description_ja TEXT NOT NULL,
    lifecycle_state ENUM(
        'planned',
        'development',
        'operational',
        'maintenance',
        'retired'
    ) NOT NULL DEFAULT 'planned',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_system_division
        FOREIGN KEY (division_id)
        REFERENCES divisions(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Facilities / 施設台帳
CREATE TABLE facilities (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    facility_code VARCHAR(32) NOT NULL UNIQUE,
    division_id INT UNSIGNED NOT NULL,
    name_en VARCHAR(160) NOT NULL,
    name_ja VARCHAR(160) NOT NULL,
    city_en VARCHAR(100) NOT NULL,
    city_ja VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_facility_division
        FOREIGN KEY (division_id)
        REFERENCES divisions(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- System health observations / 稼働状態
CREATE TABLE system_health (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    system_id INT UNSIGNED NOT NULL,
    check_status ENUM(
        'healthy',
        'degraded',
        'unreachable',
        'unknown'
    ) NOT NULL DEFAULT 'unknown',
    http_status SMALLINT UNSIGNED NULL,
    latency_ms INT UNSIGNED NULL,
    checked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_health_system
        FOREIGN KEY (system_id)
        REFERENCES systems(id)
        ON DELETE RESTRICT,
    INDEX idx_system_health (system_id, checked_at)
) ENGINE=InnoDB;
