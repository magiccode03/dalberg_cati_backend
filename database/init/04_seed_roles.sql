-- =============================================================================
-- Role Management Pre-Seed Script
-- =============================================================================
-- This script creates the initial roles for the ConvergentView Portal system
-- 
-- Roles included:
-- - Admin (Level 3) - Administrative access
-- - PMT (Level 2) - Project Management Team
-- - Data Quality (Level 2) - Data quality management
-- - QC Manager (Level 2) - Quality Control management
-- - Quality Assurance (Level 2) - Quality assurance processes
-- - Start QC (Level 1) - Quality control initiation
-- - Interview Log (Level 1) - Interview logging and tracking
-- - Dashboard (Level 1) - Dashboard access and viewing
-- - Analysis (Level 1) - Data analysis and reporting
-- =============================================================================

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Clear existing roles (except Super Admin)
-- First, update any users that reference roles we're about to delete
UPDATE users SET role_id = 1 WHERE role_id IN (
    SELECT id FROM roles WHERE name != 'super_admin'
);

-- Now delete the roles (except Super Admin)
DELETE FROM roles WHERE name != 'super_admin';

-- Reset auto increment to start from 2 (since Super Admin is ID 1)
ALTER TABLE roles AUTO_INCREMENT = 2;

-- =============================================================================
-- Insert Roles
-- =============================================================================

-- Admin Role (Level 3 - High level administrative access)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'admin',
    'Admin',
    'Administrative access with system management capabilities',
    3,
    true,
    NOW(),
    NOW()
);

-- PMT Role (Level 2 - Project Management Team)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'pmt',
    'PMT',
    'Project Management Team with survey and project oversight capabilities',
    2,
    true,
    NOW(),
    NOW()
);

-- Data Quality Role (Level 2 - Data quality management)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'data_quality',
    'Data Quality',
    'Data quality management and validation processes',
    2,
    true,
    NOW(),
    NOW()
);

-- QC Manager Role (Level 2 - Quality Control management)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'qc_manager',
    'QC Manager',
    'Quality Control management and oversight',
    2,
    true,
    NOW(),
    NOW()
);

-- Quality Assurance Role (Level 2 - Quality assurance processes)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'quality_assurance',
    'Quality Assurance',
    'Quality assurance processes and compliance monitoring',
    2,
    true,
    NOW(),
    NOW()
);

-- Start QC Role (Level 1 - Quality control initiation)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'start_qc',
    'Start QC',
    'Quality control initiation and basic QC operations',
    1,
    true,
    NOW(),
    NOW()
);

-- Interview Log Role (Level 1 - Interview logging and tracking)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'interview_log',
    'Interview Log',
    'Interview logging, tracking, and basic data entry',
    1,
    true,
    NOW(),
    NOW()
);

-- Dashboard Role (Level 1 - Dashboard access and viewing)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'dashboard',
    'Dashboard',
    'Dashboard access and data visualization viewing',
    1,
    true,
    NOW(),
    NOW()
);

-- Analysis Role (Level 1 - Data analysis and reporting)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'analysis',
    'Analysis',
    'Data analysis and reporting capabilities',
    1,
    true,
    NOW(),
    NOW()
);

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- Verification Query
-- =============================================================================
-- Uncomment the following lines to verify the roles were created successfully
-- SELECT 
--     id,
--     name,
--     display_name,
--     description,
--     level,
--     is_active,
--     created_at
-- FROM roles 
-- ORDER BY level DESC, name ASC;

-- =============================================================================
-- Role Summary
-- =============================================================================
-- Total roles created: 9
-- Level 3 roles: 1 (Admin)
-- Level 2 roles: 4 (PMT, Data Quality, QC Manager, Quality Assurance)
-- Level 1 roles: 4 (Start QC, Interview Log, Dashboard, Analysis)
-- 
-- Note: Super Admin role (level 3) already exists and is preserved
-- =============================================================================
