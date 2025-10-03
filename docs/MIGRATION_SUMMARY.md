# User Table Migration Summary

## Overview
This document summarizes the migration from `users` table to `user` table with additional `mobile` and `agency` columns.

## Changes Made

### 1. Database Schema Changes
- **Table Rename**: `users` → `user`
- **New Columns Added**:
  - `mobile` VARCHAR(15) NULL - User mobile phone number
  - `agency` VARCHAR(255) NULL - User agency (required for specific roles)

### 2. Indexes Added
- `idx_user_mobile` - Index on mobile column
- `idx_user_agency` - Index on agency column

### 3. Code Changes

#### TypeScript Interfaces Updated
- `src/interfaces/auth.interfaces.ts`:
  - Added `mobile?: string` and `agency?: string` to `IUser` interface
  - Added `mobile?: string` and `agency?: string` to `IRegisterUserData` interface
  - Added `mobile?: string` and `agency?: string` to `IUpdateUserData` interface

#### Database Repository Updated
- `src/repositories/user.repository.ts`:
  - Updated all SQL queries to use `user` table instead of `users`
  - Added `mobile` and `agency` columns to SELECT queries
  - Updated INSERT queries to include `mobile` and `agency` fields
  - Updated UPDATE queries to handle `mobile` and `agency` fields

#### Validation Schema Updated
- `src/schemas/auth.ts`:
  - Added `mobile` field with regex validation for phone numbers
  - Added `agency` field with validation
  - Added custom validation for agency requirement based on roles

### 4. Migration Files Created
- `database/migrations/05_rename_users_table_and_add_columns.sql` - SQL migration script
- `scripts/migrate-user-table.js` - Node.js migration script
- `scripts/migrate-user-table.ps1` - PowerShell migration script
- `scripts/run-migration.sql` - Direct SQL commands

## Role Requirements
The `agency` field is required for the following roles:
- `ppm` - Project Portfolio Manager
- `ppmt` - Project Portfolio Management Team
- `dqmt` - Data Quality Management Team
- `dqm` - Data Quality Manager
- `ss` - Survey Specialist

## Manual Migration Steps
If automated migration fails, run these SQL commands directly in your MySQL client:

```sql
-- Step 1: Rename users table to user
RENAME TABLE users TO user;

-- Step 2: Add mobile column
ALTER TABLE user 
ADD COLUMN mobile VARCHAR(15) NULL COMMENT 'User mobile phone number';

-- Step 3: Add agency column
ALTER TABLE user 
ADD COLUMN agency VARCHAR(255) NULL COMMENT 'User agency (required for ppm, ppmt, dqmt, dqm, ss roles)';

-- Step 4: Add indexes for performance
CREATE INDEX idx_user_mobile ON user(mobile);
CREATE INDEX idx_user_agency ON user(agency);
```

## Verification
After migration, verify the changes:

```sql
-- Check table exists
SHOW TABLES LIKE 'user';

-- Check columns
SHOW COLUMNS FROM user;

-- Check indexes
SHOW INDEX FROM user;
```

## Testing
After migration:
1. Test user creation with mobile and agency fields
2. Test user updates with mobile and agency fields
3. Test user listing to ensure new columns appear
4. Verify validation works for agency requirement based on roles

## Rollback (if needed)
If rollback is required:

```sql
-- Remove new columns
ALTER TABLE user DROP COLUMN mobile;
ALTER TABLE user DROP COLUMN agency;

-- Drop indexes
DROP INDEX idx_user_mobile ON user;
DROP INDEX idx_user_agency ON user;

-- Rename table back
RENAME TABLE user TO users;
```

## Notes
- All existing user data will be preserved during migration
- New columns are nullable, so existing users won't be affected
- The application code has been updated to handle the new table structure
- Path aliases have been resolved in the compiled code using `tsc-alias`
