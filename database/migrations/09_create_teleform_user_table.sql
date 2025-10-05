-- Migration: Create teleform_user table for CATI telecaller management
-- Created: 2025-01-04
-- Description: Stores teleform user (telecaller) data for CATI system
-- Database: CATI Database (wbtele_poll2024)
-- NOTE: This migration should be run on the CATI database specified in CATI_DB_DATABASE environment variable

-- Create teleform_user table
CREATE TABLE IF NOT EXISTS teleform_user (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Primary key',
    teleform_user_id INT UNIQUE NOT NULL COMMENT 'Unique Teleform user ID',
    name VARCHAR(60) NOT NULL COMMENT 'Teleform user full name',
    mobile_number VARCHAR(10) NOT NULL COMMENT 'Teleform user mobile number (10 digits)',
    form_id INT NOT NULL COMMENT 'Associated form ID',
    fill_form INT NOT NULL DEFAULT 0 COMMENT 'Fill form status (0=No, 1=Yes)',
    form_data INT NOT NULL DEFAULT 0 COMMENT 'Form data status (0=No, 1=Yes)',
    qc INT NULL DEFAULT 0 COMMENT 'QC status (0=No, 1=Yes)',
    qc_recheck INT NULL DEFAULT 0 COMMENT 'QC recheck status (0=No, 1=Yes)',
    supervisor_id INT NOT NULL DEFAULT 1 COMMENT 'Supervisor ID',
    agency_id INT NULL DEFAULT 1 COMMENT 'Agency ID',
    telecalling_group_id INT NOT NULL DEFAULT 1 COMMENT 'Telecalling group ID',
    under_training TINYINT NOT NULL DEFAULT 0 COMMENT 'Under training status (0=No, 1=Yes)',
    created_at INT NULL COMMENT 'Creation timestamp (Unix timestamp)',
    created_by INT NULL COMMENT 'User ID who created this record',
    updated_at INT NULL COMMENT 'Last update timestamp (Unix timestamp)',
    updated_by INT NULL COMMENT 'User ID who last updated this record',
    status INT NOT NULL DEFAULT 1 COMMENT 'Status (0=inactive, 1=active)',
    
    -- Indexes for better performance
    INDEX idx_teleform_user_id (teleform_user_id),
    INDEX idx_mobile_number (mobile_number),
    INDEX idx_supervisor_id (supervisor_id),
    INDEX idx_agency_id (agency_id),
    INDEX idx_telecalling_group_id (telecalling_group_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    
    -- Constraints
    CONSTRAINT chk_mobile_number_length CHECK (CHAR_LENGTH(mobile_number) = 10),
    CONSTRAINT chk_name_length CHECK (CHAR_LENGTH(name) > 0 AND CHAR_LENGTH(name) <= 60),
    CONSTRAINT chk_fill_form CHECK (fill_form IN (0, 1)),
    CONSTRAINT chk_form_data CHECK (form_data IN (0, 1)),
    CONSTRAINT chk_qc CHECK (qc IN (0, 1) OR qc IS NULL),
    CONSTRAINT chk_qc_recheck CHECK (qc_recheck IN (0, 1) OR qc_recheck IS NULL),
    CONSTRAINT chk_under_training CHECK (under_training IN (0, 1)),
    CONSTRAINT chk_status CHECK (status IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Teleform users (telecallers) management table';

-- Verify table creation
SHOW CREATE TABLE teleform_user;
