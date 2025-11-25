-- Invalidate All User Sessions Script
-- This script clears all refresh tokens and user sessions from the database
-- Run this after updating passwords to force all users to re-authenticate

BEGIN;

-- Delete all refresh tokens (forces users to re-login)
DELETE FROM refresh_tokens;

-- Delete all user sessions (forces users to re-login)
DELETE FROM user_sessions;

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

