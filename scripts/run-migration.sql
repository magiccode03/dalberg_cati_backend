-- Direct SQL migration commands
-- Run these commands directly in your MySQL client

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

-- Verification queries
SELECT 'Migration completed successfully' as status;
SHOW COLUMNS FROM user;
SHOW INDEX FROM user;
