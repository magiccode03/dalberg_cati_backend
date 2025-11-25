-- Kill All User Sessions Script
-- This script invalidates all user sessions by:
-- 1. Clearing all refresh tokens from database
-- 2. Clearing all user sessions from database
-- 3. Updating password_changed_at for all users to force token invalidation
-- 
-- IMPORTANT: Since JWT tokens are stateless, existing access tokens will still work
-- until they expire. To fully invalidate them immediately, you need to:
-- - Add middleware to check password_changed_at against token issued time (iat claim)
-- - OR change JWT_SECRET (invalidates ALL tokens but requires app restart)

BEGIN;

-- Step 1: Delete all refresh tokens (prevents token refresh)
DELETE FROM refresh_tokens;

-- Step 2: Delete all user sessions (clears session data)
DELETE FROM user_sessions;

-- Step 3: Update password_changed_at for ALL users to current timestamp
-- This ensures middleware can check if tokens were issued before password change
UPDATE user SET password_changed_at = NOW() WHERE password_changed_at IS NULL OR password_changed_at < NOW();

COMMIT;

-- Rollback if needed:
-- ROLLBACK;

-- After running this script:
-- 1. All refresh tokens are invalidated (users can't refresh their tokens)
-- 2. All user sessions are cleared
-- 3. All users' password_changed_at is updated to NOW()
-- 4. Users with old access tokens will need to re-login when their tokens expire
-- 5. To immediately invalidate access tokens, implement middleware check (see below)

