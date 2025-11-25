# Session Invalidation Guide

This guide explains how to kill all user sessions after password updates.

## Files Created

1. **`update_user_passwords.sql`** - Updates passwords and sets `password_changed_at` for all affected users
2. **`kill_all_sessions.sql`** - Kills all sessions by clearing refresh tokens and user sessions
3. **`invalidate_all_sessions.sql`** - Alternative script for session invalidation

## How It Works

### 1. Password Update Script
The `update_user_passwords.sql` script:
- Updates passwords with bcrypt hashes (12 salt rounds)
- Sets `password_changed_at = NOW()` for all affected users
- This timestamp is used to invalidate old tokens

### 2. Session Invalidation Script
The `kill_all_sessions.sql` script:
- Deletes all refresh tokens from `refresh_tokens` table
- Deletes all user sessions from `user_sessions` table
- Updates `password_changed_at` for ALL users to current timestamp

### 3. Middleware Enhancement
The authentication middleware (`src/middleware/auth.ts`) has been enhanced to:
- Check if JWT token was issued (`iat` claim) before `password_changed_at`
- If token was issued before password change, it's immediately invalidated
- Users with invalidated tokens will receive "Session expired. Please login again."

## Execution Steps

### Step 1: Update Passwords
```bash
mysql -u your_user -p your_database < database/migrations/update_user_passwords.sql
```

### Step 2: Kill All Sessions
```bash
mysql -u your_user -p your_database < database/migrations/kill_all_sessions.sql
```

### Step 3: Restart Application (if needed)
If you want to ensure all changes take effect:
```bash
# Restart your Node.js application
pm2 restart your-app
# or
npm run start
```

## What Happens After Execution

1. ✅ All passwords are updated with new encrypted hashes
2. ✅ All refresh tokens are deleted (users can't refresh their tokens)
3. ✅ All user sessions are cleared
4. ✅ `password_changed_at` is updated for all users
5. ✅ Middleware checks token `iat` against `password_changed_at`
6. ✅ Users with old tokens are immediately logged out
7. ✅ Users must login again with new passwords

## Technical Details

### JWT Token Invalidation
Since JWT tokens are stateless, we can't directly invalidate them. Instead:
- We use the `iat` (issued at) claim in the JWT token
- Compare it with `password_changed_at` from the database
- If `iat < password_changed_at`, the token is invalid

### Token Claims
JWT tokens automatically include:
- `iat` - Issued at timestamp (seconds since epoch)
- `exp` - Expiration timestamp
- Custom claims: `userId`, `uniqueId`, `email`, `role`, etc.

### Middleware Checks
The following middleware now check password change:
- `requireAuthMiddleware` - Returns 401 if token is invalidated
- `authenticateMiddleware` - Silently invalidates token
- `createGraphQLContext` - Returns undefined user if token is invalidated

## Testing

After running the scripts, test with:
1. Try to access a protected endpoint with an old token - should get 401
2. Try to refresh token - should fail (refresh tokens deleted)
3. Login with new password - should work
4. New token should work for all endpoints

## Rollback

If you need to rollback:
```sql
-- Rollback password changes (you'll need to restore old hashes)
ROLLBACK;

-- Or manually restore from backup
```

## Notes

- ⚠️ **Immediate Effect**: Tokens are invalidated immediately after password change
- ⚠️ **No Grace Period**: Users must re-login immediately
- ✅ **Secure**: All old sessions are terminated
- ✅ **Automatic**: Middleware handles invalidation automatically

