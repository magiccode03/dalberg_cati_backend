-- Invalidate All User Sessions Script
-- This script clears all refresh tokens and user sessions from the database
-- Run this after updating passwords to force all users to re-authenticate
-- Safe to run even if tables don't exist

BEGIN;

-- Delete all refresh tokens (forces users to re-login) - only if table exists
SET @table_exists = (
  SELECT COUNT(*) 
  FROM information_schema.tables 
  WHERE table_schema = DATABASE() 
  AND table_name = 'refresh_tokens'
);

SET @sql = IF(@table_exists > 0, 'DELETE FROM refresh_tokens', 'SELECT "refresh_tokens table does not exist, skipping" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Delete all user sessions (forces users to re-login) - only if table exists
SET @table_exists = (
  SELECT COUNT(*) 
  FROM information_schema.tables 
  WHERE table_schema = DATABASE() 
  AND table_name = 'user_sessions'
);

SET @sql = IF(@table_exists > 0, 'DELETE FROM user_sessions', 'SELECT "user_sessions table does not exist, skipping" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Update password_changed_at for all users to current timestamp
-- This ensures any middleware checking password_changed_at will invalidate old tokens
UPDATE user SET password_changed_at = NOW() WHERE password_changed_at IS NULL OR password_changed_at < NOW();

COMMIT;

-- Rollback if needed:
-- ROLLBACK;

-- Note: Since JWT tokens are stateless, existing access tokens will still be valid
-- until they expire. To fully invalidate them, you need to:
-- 1. Add middleware to check password_changed_at against token issued time (iat claim)
-- 2. Or change the JWT_SECRET (this will invalidate ALL tokens but requires app restart)

