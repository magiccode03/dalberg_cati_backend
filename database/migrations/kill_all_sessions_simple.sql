-- Kill All User Sessions Script (Simple Version)
-- This script invalidates all user sessions by updating password_changed_at
-- Safe to run - only updates the user table, doesn't require other tables
-- 
-- IMPORTANT: Since JWT tokens are stateless, existing access tokens will still work
-- until they expire. The middleware will check password_changed_at and invalidate
-- tokens issued before the password change.

BEGIN;

-- Update password_changed_at for ALL users to current timestamp
-- This ensures middleware can check if tokens were issued before password change
-- and immediately invalidate them
UPDATE user SET password_changed_at = NOW() WHERE password_changed_at IS NULL OR password_changed_at < NOW();

COMMIT;

-- Optional: If you have refresh_tokens and user_sessions tables, uncomment below:
-- DELETE FROM refresh_tokens;
-- DELETE FROM user_sessions;

