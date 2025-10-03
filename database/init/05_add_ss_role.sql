-- =============================================================================
-- Add SS (Survey Specialist) Role
-- =============================================================================
-- This script adds the SS (Survey Specialist) role to the system
-- PPM users can create SS role users
-- =============================================================================

-- Add SS Role (Survey Specialist)
INSERT INTO roles (
    name, 
    display_name, 
    description, 
    level, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'ss',
    'Survey Specialist',
    'Survey Specialist with data collection and field survey capabilities',
    1,
    true,
    NOW(),
    NOW()
);

-- Verification Query
-- =============================================================================
-- Uncomment the following lines to verify the role was created successfully
-- SELECT 
--     id,
--     name,
--     display_name,
--     description,
--     level,
--     is_active,
--     created_at,
--     updated_at
-- FROM roles 
-- WHERE name = 'ss';
-- =============================================================================
