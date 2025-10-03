-- Migration: Rename users table to user and add mobile/agency columns
-- Date: 2025-01-25
-- Description: 
--   1. Rename users table to user table
--   2. Add mobile column for user phone numbers
--   3. Add agency column (required for ppm, ppmt, dqmt, dqm, ss roles)

-- Step 1: Rename users table to user
RENAME TABLE users TO user;

-- Step 2: Add mobile column (required field)
ALTER TABLE user 
ADD COLUMN mobile VARCHAR(15) NOT NULL COMMENT 'User mobile phone number (required)';

-- Step 3: Add agency column (foreign key to agency table)
ALTER TABLE user 
ADD COLUMN agency INT NULL COMMENT 'Agency ID (foreign key to agency table, required for ppm, ppmt, dqmt, dqm, ss roles)',
ADD FOREIGN KEY (agency) REFERENCES agency(id);

-- Step 4: Add indexes for performance
CREATE INDEX idx_user_mobile ON user(mobile);
CREATE INDEX idx_user_agency ON user(agency);

-- Step 5: Update any foreign key references if they exist
-- Note: Check if there are any tables that reference the old 'users' table name
-- and update them accordingly

-- Verification queries
-- SELECT * FROM user LIMIT 5;
-- SHOW COLUMNS FROM user;
-- SHOW INDEX FROM user;
