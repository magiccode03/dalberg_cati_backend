# Portal Admin Cannot Create SS Users - Debugging Guide

## Issue
Portal Admin users are unable to create SS (Survey Specialist) role users.

## Expected Behavior
Portal Admin users should be able to create users with ANY role, including:
- super_admin
- portal_admin  
- admin
- pmt
- dqm
- ss (Survey Specialist)
- And all other roles

## Code Logic
According to the current implementation in `src/controllers/user-management.controller.ts`:

```typescript
const adminRoles = ['super_admin', 'portal_admin', 'admin'];
const limitedRoles = ['ppm', 'dqm'];
```

- **Admin roles** (super_admin, portal_admin, admin): Can create users with ANY role
- **Limited roles** (ppm, dqm): Can ONLY create SS role users

## Possible Causes

### 1. Role Name Mismatch
**Check**: The user's role name in the database might not be exactly `'portal_admin'`

**SQL Query to verify:**
```sql
SELECT id, name, display_name, level, is_active 
FROM roles 
WHERE name IN ('super_admin', 'portal_admin', 'admin');
```

**Check user's assigned role:**
```sql
SELECT u.id, u.unique_id, u.email, r.name as role_name, r.display_name, r.level
FROM users u
JOIN roles r ON u.role_id = r.id
WHERE u.unique_id = 'YOUR_PORTAL_ADMIN_USER_ID';
```

### 2. SS Role Not Active or Not Found
**Check**: The SS role might not exist or is inactive

**SQL Query to verify:**
```sql
SELECT id, name, display_name, level, is_active 
FROM roles 
WHERE name = 'ss';
```

Expected result:
- name: `'ss'`
- display_name: `'Survey Specialist'`
- level: `1`
- is_active: `1` (true)

### 3. Wrong roleId in Request
**Check**: The roleId provided in the API request might not match the SS role's ID

**SQL Query to get SS role ID:**
```sql
SELECT id FROM roles WHERE name = 'ss';
```

### 4. Role Not Preserved by Role Seeding Script
**Check**: The file `database/init/04_seed_roles.sql` deletes all roles except super_admin

```sql
-- Line 28: This might be deleting the SS role
DELETE FROM roles WHERE name != 'super_admin';
```

**Solution**: Update the script to preserve SS role:
```sql
DELETE FROM roles WHERE name NOT IN ('super_admin', 'ss');
```

## Debugging Steps

### Step 1: Check Current User's Role
When logging in, check the JWT token payload or the API response to verify the exact role name:

**API Request:**
```bash
GET /api/auth/me
Authorization: Bearer YOUR_TOKEN
```

**Check response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "role": {
      "name": "portal_admin",  // Verify this exact string
      "displayName": "Portal Admin",
      "level": 3
    }
  }
}
```

### Step 2: Check Available Roles
**API Request:**
```bash
GET /api/roles
Authorization: Bearer YOUR_TOKEN
```

**Verify SS role exists:**
```json
{
  "success": true,
  "data": [
    {
      "id": 10,
      "name": "ss",
      "displayName": "Survey Specialist",
      "level": 1,
      "isActive": true
    }
  ]
}
```

### Step 3: Try Creating SS User
**API Request:**
```bash
POST /api/users
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "uniqueId": "TEST001",
  "email": "test@example.com",
  "password": "SecurePass123!",
  "firstName": "Test",
  "lastName": "User",
  "roleId": 10,  // Use the actual SS role ID from Step 2
  "mobile": "+1234567890",
  "portalSlug": "test-user"
}
```

### Step 4: Check Server Logs
With the updated code, the server will log:
```
User <role_name> creating user with roleId: <roleId>
```

Check the console output to see:
1. What role name is being detected
2. What roleId is being used

### Step 5: Check Error Response
If the request fails, note the exact error message:

**Expected errors for different scenarios:**

1. **If role name is wrong:**
```json
{
  "success": false,
  "message": "Insufficient permissions. Current role: <actual_role_name>"
}
```

2. **If roleId doesn't exist:**
```json
{
  "success": false,
  "message": "Invalid role"
}
```

3. **If role is inactive:**
```json
{
  "success": false,
  "message": "Invalid role"
}
```

## Solutions

### Solution 1: Verify Role Name
If the database role is named differently (e.g., `'admin'` instead of `'portal_admin'`), the code already handles this as both are in the `adminRoles` array.

### Solution 2: Create/Activate SS Role
If SS role doesn't exist, run:
```sql
INSERT INTO roles (name, display_name, description, level, is_active, created_at, updated_at)
VALUES ('ss', 'Survey Specialist', 'Survey Specialist with data collection and field survey capabilities', 1, true, NOW(), NOW());
```

Or run the migration script:
```bash
mysql -u root -p convergentview_portal < database/init/05_add_ss_role.sql
```

If SS role is inactive, activate it:
```sql
UPDATE roles SET is_active = true WHERE name = 'ss';
```

### Solution 3: Protect SS Role from Deletion
Update `database/init/04_seed_roles.sql` line 28:

**Before:**
```sql
DELETE FROM roles WHERE name != 'super_admin';
```

**After:**
```sql
DELETE FROM roles WHERE name NOT IN ('super_admin', 'ss');
```

### Solution 4: Check Authentication Token
Verify the JWT token contains the correct role information:

1. Decode the JWT token at https://jwt.io
2. Check the payload for role information
3. Ensure it matches what's in the database

### Solution 5: Clear and Rebuild
If all else fails, clear and rebuild:

```bash
# Drop and recreate the database
mysql -u root -p -e "DROP DATABASE IF EXISTS convergentview_portal; CREATE DATABASE convergentview_portal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run migrations in order
mysql -u root -p convergentview_portal < database/init/01_create_tables.sql
mysql -u root -p convergentview_portal < database/init/02_seed_data.sql
mysql -u root -p convergentview_portal < database/init/03_create_super_admin.sql
mysql -u root -p convergentview_portal < database/init/04_seed_roles.sql
mysql -u root -p convergentview_portal < database/init/05_add_ss_role.sql
```

## Quick Test Commands

### Test 1: List all roles
```bash
curl -X GET http://localhost:4001/api/roles \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test 2: Get current user info
```bash
curl -X GET http://localhost:4001/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test 3: Create SS user
```bash
curl -X POST http://localhost:4001/api/users \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "uniqueId": "SS001",
    "email": "specialist@example.com",
    "password": "SecurePass123!",
    "firstName": "Survey",
    "lastName": "Specialist",
    "roleId": <SS_ROLE_ID>,
    "mobile": "+1234567890",
    "portalSlug": "survey-specialist-001"
  }'
```

## Diagnostic Script

A diagnostic script has been created to automatically check the SS role setup:

```bash
# Run the diagnostic script
node scripts/check-ss-role.js
```

This script will:
- Check if SS role exists and is active
- List all admin roles
- Show all roles in the database
- Display users with admin roles
- Provide a summary and recommendations

## Contact
If the issue persists after following these steps, please provide:
1. The exact error message
2. The server console logs  
3. Output from the diagnostic script (`node scripts/check-ss-role.js`)
4. The current user's role information from `/api/auth/me`

Date: October 5, 2025

