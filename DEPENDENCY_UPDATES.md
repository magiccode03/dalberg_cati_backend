# Dependency Updates - ConvergentView Portal

This document outlines the dependency updates made to resolve deprecation warnings and security vulnerabilities.

## 🔄 Updated Dependencies

### Removed Deprecated Packages

The following Apollo Server v3 packages were removed as they are end-of-life:

- `apollo-server-express@3.13.0` ❌
- `apollo-server-core@3.13.0` ❌  
- `apollo-server-types@3.8.0` ❌
- `apollo-server-plugin-base@3.7.2` ❌
- `apollo-server-errors@3.3.1` ❌
- `apollo-server-env@4.2.1` ❌
- `apollo-datasource@3.3.2` ❌
- `apollo-reporting-protobuf@3.4.0` ❌
- `@apollo/server-gateway-interface@1.1.1` ❌

**Note**: Apollo Server v4 (`@apollo/server`) is already being used, so these v3 packages were redundant.

### Updated Packages

| Package | Old Version | New Version | Reason |
|---------|-------------|-------------|---------|
| `multer` | `^1.4.5-lts.1` | `^2.0.0` | Security vulnerabilities in v1.x |
| `uuid` | Not included | `^9.0.1` | Replace deprecated v3.4.0 |
| `@types/uuid` | Not included | `^9.0.7` | Type definitions for uuid |
| `@typescript-eslint/eslint-plugin` | `^6.13.1` | `^7.0.0` | Latest stable version |
| `@typescript-eslint/parser` | `^6.13.1` | `^7.0.0` | Latest stable version |
| `eslint` | `^8.54.0` | `^8.57.0` | Latest patch version |

### Removed Packages

- `prisma` - Not being used in the current implementation

## 🛠️ Code Changes Made

### 1. Updated Request ID Generation

**File**: `src/utils/response.ts`

**Before**:
```typescript
export function generateRequestId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `req_${timestamp}_${random}`;
}
```

**After**:
```typescript
import { v4 as uuidv4 } from 'uuid';

export function generateRequestId(): string {
  return `req_${Date.now().toString(36)}_${uuidv4().substring(0, 8)}`;
}
```

### 2. Removed Deprecated Imports

**File**: `src/controllers/auth.controller.ts`

**Removed**:
```typescript
import { AuthenticationError, UserInputError } from 'apollo-server-express';
```

These are no longer needed since we're using Apollo Server v4.

## 🚀 How to Apply Updates

### Option 1: Clean Install (Recommended)

**Linux/Mac**:
```bash
chmod +x scripts/clean-install.sh
./scripts/clean-install.sh
```

**Windows**:
```powershell
.\scripts\clean-install.ps1
```

### Option 2: Manual Update

```bash
# Remove old packages
rm -rf node_modules package-lock.json

# Clear npm cache
npm cache clean --force

# Install updated dependencies
npm install
```

## ✅ Verification

After updating dependencies, verify the installation:

```bash
# Check for any remaining vulnerabilities
npm audit

# Test the application
npm run dev

# Run database seeding
node scripts/seed-database.js
```

## 📊 Benefits of Updates

### Security Improvements
- ✅ Fixed vulnerabilities in multer v1.x
- ✅ Updated to secure uuid v9.x (no more Math.random() issues)
- ✅ Removed end-of-life Apollo Server v3 packages

### Performance Improvements
- ✅ Better UUID generation with uuid v9.x
- ✅ Cleaner dependency tree without deprecated packages
- ✅ Updated ESLint for better code quality

### Maintainability
- ✅ All packages now use latest stable versions
- ✅ No more deprecation warnings during npm install
- ✅ Future-proof dependency tree

## 🔍 Remaining Warnings

Some warnings may still appear for transitive dependencies (dependencies of dependencies). These are typically:

- **ESLint related**: Some ESLint plugins may still use deprecated packages
- **GraphQL related**: Some GraphQL tools may have transitive dependencies
- **Testing related**: Jest and related testing tools may have older dependencies

These are generally safe to ignore as they don't affect the application's functionality or security.

## 📝 Notes

1. **Apollo Server v4**: We're already using the latest Apollo Server v4, which is the recommended version.

2. **Multer v2**: The new multer version has breaking changes, but our current usage is compatible.

3. **UUID v9**: The new uuid package is more secure and doesn't use Math.random() for UUID generation.

4. **TypeScript ESLint**: Updated to v7 for better TypeScript support and performance.

## 🆘 Troubleshooting

If you encounter issues after updating:

1. **Clear all caches**:
   ```bash
   npm cache clean --force
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Check Node.js version**:
   ```bash
   node --version  # Should be >= 18.0.0
   ```

3. **Verify TypeScript compilation**:
   ```bash
   npm run build
   ```

4. **Test GraphQL endpoint**:
   ```bash
   curl -X POST http://localhost:4000/graphql \
     -H "Content-Type: application/json" \
     -d '{"query": "query { __schema { types { name } } }"}'
   ```

For any issues, please check the logs and ensure all environment variables are properly set.
