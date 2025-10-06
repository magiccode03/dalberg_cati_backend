# JWT Token Expiry Update

## Summary
Updated JWT access token expiry from the default (7 days or 1 hour depending on configuration) to **30 days**.

## Changes Made

### 1. Environment Configuration (`src/config/environment.ts`)
```typescript
// Before
JWT_EXPIRES_IN: z.string().default('7d'),

// After
JWT_EXPIRES_IN: z.string().default('30d'),
```

### 2. JWT Service (`src/services/jwt.service.ts`)
```typescript
// Before
this.accessTokenExpiry = process.env.JWT_EXPIRY || '1h';

// After
this.accessTokenExpiry = process.env.JWT_EXPIRES_IN || process.env.JWT_EXPIRY || '30d';
```

**Fixed**: Now properly reads from `JWT_EXPIRES_IN` environment variable (the standard one) before falling back to `JWT_EXPIRY`.

### 3. Example Environment File (`env.example`)
```env
# Before
JWT_EXPIRES_IN=7d

# After
JWT_EXPIRES_IN=30d
```

### 4. Docker Compose (`docker-compose.yml`)
```yaml
# Before
- JWT_EXPIRES_IN=7d

# After
- JWT_EXPIRES_IN=30d
```

### 5. Documentation (`README.md`)
Updated JWT_EXPIRES_IN documentation to show `30d` as the default value.

### 6. Test Setup (`src/test/setup.ts`)
```typescript
// Before
process.env.JWT_EXPIRY = '1h';

// After
process.env.JWT_EXPIRY = '30d';
process.env.JWT_EXPIRES_IN = '30d';
```

## Token Expiry Summary

| Token Type | Expiry | Environment Variable |
|------------|--------|---------------------|
| Access Token (Bearer) | **30 days** | `JWT_EXPIRES_IN` |
| Refresh Token | 30 days | `JWT_REFRESH_EXPIRES_IN` |

## How to Apply

### Option 1: Use Default (No .env change needed)
The code now defaults to 30 days, so if you don't have `JWT_EXPIRES_IN` in your `.env` file, it will automatically use 30 days.

### Option 2: Set in .env file
Update your `.env` file:
```env
JWT_EXPIRES_IN=30d
```

### Option 3: Custom Value
You can set any custom value using time notation:
- `30d` = 30 days
- `60d` = 60 days
- `720h` = 30 days (in hours)
- `1y` = 1 year

### After Configuration
**Restart the server** for changes to take effect:
```bash
# Press Ctrl+C to stop
npm run dev
```

## Security Considerations

### ⚠️ Important Notes

1. **Longer Expiry = Lower Security**: 30-day tokens remain valid for longer periods, which could be a security risk if tokens are compromised.

2. **Token Cannot Be Revoked**: Once issued, a JWT token cannot be revoked until it expires naturally (30 days in this case).

3. **Recommended Security Measures**:
   - Implement token rotation (use refresh tokens)
   - Store tokens securely on client side
   - Implement logout functionality that clears tokens
   - Monitor for suspicious activity
   - Consider shorter expiry for sensitive operations

4. **Alternative Approach**: 
   - Keep access token short (1h-7d)
   - Use refresh token (30d) to get new access tokens
   - This provides better security while maintaining user experience

### Current Configuration
- **Access Token**: 30 days (Bearer token used in API requests)
- **Refresh Token**: 30 days (Used to get new access tokens)

Since both are now 30 days, the refresh token mechanism provides less security benefit. Consider keeping access token shorter if security is a concern.

## Testing

### Verify Token Expiry
After restarting the server, login and check the token:

```bash
curl -X POST http://localhost:4001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "uniqueId": "YOUR_ID",
    "password": "YOUR_PASSWORD"
  }'
```

Decode the JWT token at https://jwt.io and check the `exp` claim:
- Current time: UNIX timestamp
- Token expiry: Current time + 30 days (2,592,000 seconds)

### Formula
```javascript
const currentTime = Math.floor(Date.now() / 1000); // Current UNIX timestamp
const expiryTime = currentTime + (30 * 24 * 60 * 60); // Current + 30 days
// Token exp claim should be approximately equal to expiryTime
```

## Rollback

If you need to revert to shorter expiry:

### Back to 7 days:
```env
JWT_EXPIRES_IN=7d
```

### Back to 1 hour:
```env
JWT_EXPIRES_IN=1h
```

Then restart the server.

## Date
October 5, 2025

## Files Modified
1. `src/config/environment.ts`
2. `src/services/jwt.service.ts`
3. `env.example`
4. `docker-compose.yml`
5. `README.md`
6. `src/test/setup.ts`

