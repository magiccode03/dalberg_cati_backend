-- =============================================
-- CREATE INITIAL SUPER ADMIN USER
-- =============================================

-- Insert Super Admin user (password: SuperAdmin123!)
-- This password should be changed immediately after first login
INSERT INTO users (
    unique_id,
    email, 
    password, 
    first_name, 
    last_name, 
    portal_slug, 
    role_id, 
    is_active, 
    created_at, 
    updated_at
) VALUES (
    'SUPER001', -- Unique ID for Super Admin
    'superadmin@convergentview.com',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBdXvU6/7.8L6W', -- SuperAdmin123!
    'Super',
    'Admin',
    'super-admin',
    1, -- Super Admin role ID
    true,
    NOW(),
    NOW()
);

-- Create user profile for Super Admin
INSERT INTO user_profiles (
    user_id,
    phone,
    timezone,
    language,
    preferences,
    created_at,
    updated_at
) VALUES (
    LAST_INSERT_ID(),
    NULL,
    'UTC',
    'en',
    '{"theme": "light", "notifications": true}',
    NOW(),
    NOW()
);

-- =============================================
-- ALTERNATIVE: CREATE SUPER ADMIN WITH CUSTOM PASSWORD
-- =============================================
-- Uncomment and modify the following if you want to create Super Admin with a different password
-- 
-- INSERT INTO users (
--     email, 
--     password, 
--     first_name, 
--     last_name, 
--     portal_slug, 
--     role_id, 
--     is_active, 
--     created_at, 
--     updated_at
-- ) VALUES (
--     'admin@yourcompany.com',
--     '$2b$12$YOUR_HASHED_PASSWORD_HERE', -- Replace with your hashed password
--     'Your',
--     'Name',
--     'your-admin',
--     1, -- Super Admin role ID
--     true,
--     NOW(),
--     NOW()
-- );
-- 
-- INSERT INTO user_profiles (
--     user_id,
--     phone,
--     timezone,
--     language,
--     preferences,
--     created_at,
--     updated_at
-- ) VALUES (
--     LAST_INSERT_ID(),
--     NULL,
--     'UTC',
--     'en',
--     '{"theme": "light", "notifications": true}',
--     NOW(),
--     NOW()
-- );
