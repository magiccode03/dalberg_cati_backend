# Teleform User API Limit Update

## Summary
Increased the maximum limit for the teleform users list API from 100 to 10,000 records per request.

## Issue
The API endpoint `/api/teleform-users` was rejecting requests with `limit=1000` because the maximum allowed limit was set to 100.

**Error:**
```json
{
  "success": false,
  "error": "Limit must not exceed 100",
  "message": "Validation failed"
}
```

## Solution
Updated the `TeleformUserQueryDto` validation to allow up to 10,000 records per request.

## Changes Made

### File Modified: `src/dto/teleform-user.dto.ts`

```typescript
// Before
@Max(100, { message: 'Limit must not exceed 100' })
limit?: number = 10;

// After
@Max(10000, { message: 'Limit must not exceed 10000' })
limit?: number = 10;
```

## API Endpoint

### URL
```
GET /api/teleform-users
```

### Query Parameters

| Parameter | Type | Required | Default | Min | Max | Description |
|-----------|------|----------|---------|-----|-----|-------------|
| `status` | integer | No | - | - | - | Filter by status (0 or 1) |
| `teleform_user_id` | integer | No | - | 1 | - | Filter by teleform user ID |
| `mobile_number` | string | No | - | - | - | Filter by mobile number |
| `name` | string | No | - | - | - | Filter by name |
| `form_id` | integer | No | - | 1 | - | Filter by form ID |
| `supervisor_id` | integer | No | - | 1 | - | Filter by supervisor ID |
| `agency_id` | integer | No | - | 1 | - | Filter by agency ID |
| `telecalling_group_id` | integer | No | - | 1 | - | Filter by telecalling group ID |
| `under_training` | integer | No | - | 0 | 1 | Filter by training status |
| `search` | string | No | - | - | - | Search term |
| `page` | integer | No | 1 | 1 | - | Page number |
| `limit` | integer | No | 10 | 1 | **10000** | Records per page |

## Usage Examples

### Fetch 1000 active teleform users
```bash
curl "http://localhost:4001/api/teleform-users?status=1&limit=1000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Fetch all active users (if less than 10000)
```bash
curl "http://localhost:4001/api/teleform-users?status=1&limit=10000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Fetch users with pagination (default 10 per page)
```bash
curl "http://localhost:4001/api/teleform-users?status=1&page=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Fetch 500 users with search
```bash
curl "http://localhost:4001/api/teleform-users?status=1&limit=500&search=john" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Response Format

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "teleform_user_id": 123,
      "name": "John Doe",
      "mobile_number": "9876543210",
      "form_id": 1,
      "status": 1,
      "agency_id": 1,
      "supervisor_id": 1,
      // ... other fields
    }
    // ... up to 10000 records
  ],
  "pagination": {
    "page": 1,
    "limit": 1000,
    "total": 5000,
    "totalPages": 5
  },
  "message": "Teleform users retrieved successfully",
  "timestamp": "2025-10-05T20:11:21.000Z"
}
```

## Performance Considerations

### ⚠️ Important Notes

1. **Large Result Sets**: Fetching 10,000 records at once can be slow and memory-intensive
   - Response size can be several MB
   - Longer database query time
   - Higher memory usage on server

2. **Recommended Limits**:
   - For UI display: 10-50 records
   - For reports/exports: 100-1000 records
   - For data processing: Up to 10000 records (use with caution)

3. **Best Practices**:
   - Use pagination when possible (page + limit)
   - Apply filters to reduce result set
   - Consider server-side export for very large datasets
   - Monitor API performance with large limits

4. **Alternative Approach**:
   - For exporting all data, create a dedicated export endpoint
   - Stream large datasets instead of loading all in memory
   - Use cursor-based pagination for very large datasets

### Performance Tips

**Good:**
```bash
# Paginated, reasonable limit
curl "http://localhost:4001/api/teleform-users?status=1&page=1&limit=50"
```

**Acceptable:**
```bash
# Larger limit for specific use case
curl "http://localhost:4001/api/teleform-users?status=1&limit=1000"
```

**Use with Caution:**
```bash
# Very large limit - only when necessary
curl "http://localhost:4001/api/teleform-users?status=1&limit=10000"
```

## Testing

### Test with different limits:

1. **Small limit (10)**
```bash
curl "http://localhost:4001/api/teleform-users?status=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

2. **Medium limit (100)**
```bash
curl "http://localhost:4001/api/teleform-users?status=1&limit=100" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

3. **Large limit (1000)**
```bash
curl "http://localhost:4001/api/teleform-users?status=1&limit=1000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

4. **Maximum limit (10000)**
```bash
curl "http://localhost:4001/api/teleform-users?status=1&limit=10000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

5. **Exceeding maximum (should fail)**
```bash
curl "http://localhost:4001/api/teleform-users?status=1&limit=10001" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected error:**
```json
{
  "success": false,
  "error": "Limit must not exceed 10000",
  "message": "Validation failed"
}
```

## Database Performance

The query uses indexed fields for filtering:
- `status` (indexed)
- `teleform_user_id` (indexed - primary key)
- `agency_id`, `supervisor_id`, `form_id` (likely indexed)

**Query example:**
```sql
SELECT * FROM cati_teleform_user 
WHERE status = 1 
ORDER BY id ASC 
LIMIT 1000 OFFSET 0;
```

## Rollback

If you need to revert to the previous limit:

```typescript
@Max(100, { message: 'Limit must not exceed 100' })
```

Then restart the server.

## Date
October 5, 2025

## Related APIs
- `GET /api/teleform-users` - List all teleform users (updated)
- `GET /api/teleform-users/:id` - Get teleform user by ID
- `GET /api/teleform-users/teleform-id/:teleformUserId` - Get by teleform user ID
- `GET /api/teleform-users/mobile/:mobileNumber` - Get by mobile number

## Files Modified
1. `src/dto/teleform-user.dto.ts` - Increased max limit from 100 to 10000

