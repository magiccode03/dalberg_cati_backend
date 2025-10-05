# Portal Admin Permissions Update

## Summary
Updated the authorization system to allow the `portal_admin` (or `admin`) role to have similar privileges as `super_admin`, including the ability to create, update, and delete users of any role, as well as manage roles.

## Changes Made

### 1. Authentication Controller (`src/controllers/auth.controller.ts`)

#### Updated: `registerUser` method
- **Before**: Only `super_admin` (level 3) could register new users
- **After**: `super_admin`, `portal_admin`, and `admin` roles can register new users
- **Change**: Replaced level-based check with role name check

```typescript
// Before
if (!req.user || req.user.role?.level !== 3) {
  return ResponseHelper.forbidden(res, MessageHelper.getError('AUTH', 'INSUFFICIENT_PERMISSIONS'));
}

// After
const allowedRoles = ['super_admin', 'portal_admin', 'admin'];
if (!req.user || !allowedRoles.includes(req.user.role?.name || '')) {
  return ResponseHelper.forbidden(res, MessageHelper.getError('AUTH', 'INSUFFICIENT_PERMISSIONS'));
}
```

### 2. User Management Controller (`src/controllers/user-management.controller.ts`)

#### Updated: `createUser` method
- **Before**: Only `super_admin`, `ppm`, and `dqm` roles could create users
- **After**: Added `portal_admin` and `admin` to the allowed roles list
- **Permissions**:
  - `super_admin`, `portal_admin`, `admin`: Can create users with any role
  - `ppm`, `dqm`: Can only create SS (Survey Specialist) role users

#### Updated: `updateUser` method
- **Before**: Only `super_admin`, `ppm`, and `dqm` roles could update users
- **After**: Added `portal_admin` and `admin` to the allowed roles list
- **Permissions**:
  - `super_admin`, `portal_admin`, `admin`: Can update users with any role
  - `ppm`, `dqm`: Can only update SS (Survey Specialist) role users

#### Updated: `deleteUser` method
- **Before**: Only `super_admin`, `ppm`, and `dqm` roles could delete users
- **After**: Added `portal_admin` and `admin` to the allowed roles list
- **Permissions**:
  - `super_admin`, `portal_admin`, `admin`: Can delete users with any role
  - `ppm`, `dqm`: Can only delete SS (Survey Specialist) role users

### 3. Role Management Controller (`src/controllers/role-management.controller.ts`)

#### Updated: `createRole` method
- **Before**: Only `super_admin` could create roles
- **After**: `super_admin`, `portal_admin`, and `admin` can create roles

#### Updated: `updateRole` method
- **Before**: Only `super_admin` could update roles
- **After**: `super_admin`, `portal_admin`, and `admin` can update roles

#### Updated: `deleteRole` method
- **Before**: Only `super_admin` could delete roles
- **After**: `super_admin`, `portal_admin`, and `admin` can delete roles

### 4. Documentation Updates

Updated Swagger documentation in the following files to reflect the new permissions:
- `src/controllers/auth.controller.ts`
- `src/controllers/user-management.controller.ts`
- `src/routes/auth.routes.ts`
- `src/routes/user-management.routes.ts`

## Role Hierarchy

The system now has the following role hierarchy for user and role management:

### Level 3 - Full Administrative Access
- **super_admin**: Full system access
- **portal_admin**: Similar privileges to super_admin (if exists in database)
- **admin**: Similar privileges to super_admin

These roles can:
- Create, update, delete users of any role
- Create, update, delete roles
- Manage all system resources

### Level 2 - Limited Administrative Access
- **ppm** (Project Management)
- **dqm** (Data Quality Manager)

These roles can:
- Create, update, delete SS (Survey Specialist) role users only
- Cannot manage roles
- Cannot create/modify users with higher privilege roles

### Level 1 - Standard Access
- Other roles with standard access

## Security Improvements

1. **Consistent Authorization**: Changed from level-based checks to explicit role name checks for better security and clarity
2. **Role Separation**: Clear distinction between admin roles (full access) and limited roles (restricted access)
3. **Protection Against Privilege Escalation**: PPM and DQM users cannot create or modify users with higher privileges

## API Endpoints Affected

### Authentication
- `POST /api/auth/register` - Now accessible by `super_admin`, `portal_admin`, and `admin`

### User Management
- `POST /api/users` - Now accessible by `super_admin`, `portal_admin`, `admin`, `ppm`, and `dqm` (with restrictions)
- `PUT /api/users/{id}` - Now accessible by `super_admin`, `portal_admin`, `admin`, `ppm`, and `dqm` (with restrictions)
- `DELETE /api/users/{id}` - Now accessible by `super_admin`, `portal_admin`, `admin`, `ppm`, and `dqm` (with restrictions)

### Role Management
- `POST /api/roles` - Now accessible by `super_admin`, `portal_admin`, and `admin`
- `PUT /api/roles/{id}` - Now accessible by `super_admin`, `portal_admin`, and `admin`
- `DELETE /api/roles/{id}` - Now accessible by `super_admin`, `portal_admin`, and `admin`

## Testing Recommendations

1. **Test portal_admin role**:
   - Verify portal_admin can create users with any role
   - Verify portal_admin can update users with any role
   - Verify portal_admin can delete users with any role
   - Verify portal_admin can create, update, and delete roles

2. **Test admin role** (if different from portal_admin):
   - Same tests as portal_admin

3. **Test PPM/DQM restrictions**:
   - Verify they can only create SS role users
   - Verify they cannot create super_admin, portal_admin, or admin users
   - Verify they get proper error messages when attempting unauthorized actions

4. **Test unauthorized access**:
   - Verify lower-level roles cannot access administrative endpoints
   - Verify proper 403 Forbidden responses

## Database Requirements

The `portal_admin` role should exist in the database with:
- **name**: `'portal_admin'` (or `'admin'` if using that naming)
- **level**: `3` (same as super_admin)
- **is_active**: `true`

If the role doesn't exist, only the `admin` role (level 3) will have these elevated privileges.

## Backward Compatibility

All existing functionality is preserved:
- `super_admin` retains all privileges
- `ppm` and `dqm` restrictions remain unchanged
- No breaking changes to API contracts

## Date
October 5, 2025

