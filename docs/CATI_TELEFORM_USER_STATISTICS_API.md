# CATI Teleform User Statistics API

## Summary
Created a new API endpoint to retrieve comprehensive statistics for a teleform user, including AC-wise breakdown and call status counts from both `cati_survey_calling_interview` and `survey_master_ac` tables.

## API Endpoint

### URL
```
GET /api/cati/interviews/teleform-user/{teleformUserId}/statistics
```

### Authentication
```
Authorization: Bearer <token>
```

### Parameters
- `teleformUserId` (path parameter, required): The teleform user ID (integer)

## Response Format

### Success Response (200)
```json
{
  "success": true,
  "data": {
    "total_assigned_count": 5,
    "ac_detail": [
      {
        "ac_code": 105,
        "ac_name": "XYZ",
        "call_attempted": 10,
        "call_pending": 30
      },
      {
        "ac_code": 106,
        "ac_name": "ABC",
        "call_attempted": 5,
        "call_pending": 15
      }
    ],
    "total_call_attempted": 15,
    "total_call_pending": 45
  },
  "message": "Teleform user statistics retrieved successfully",
  "timestamp": "2025-10-05T16:45:00.000Z"
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `total_assigned_count` | integer | Total number of interviews assigned to this teleform user (row count) |
| `ac_detail` | array | Array of AC-wise statistics |
| `ac_detail[].ac_code` | integer | Assembly Constituency code |
| `ac_detail[].ac_name` | string | Assembly Constituency name (from survey_master_ac table) |
| `ac_detail[].call_attempted` | integer | Count of interviews with status = 1 for this AC |
| `ac_detail[].call_pending` | integer | Count of interviews with status = 0 for this AC |
| `total_call_attempted` | integer | Total count of interviews with status = 1 (overall) |
| `total_call_pending` | integer | Total count of interviews with status = 0 (overall) |

### Error Responses

#### 400 - Bad Request
```json
{
  "success": false,
  "message": "Invalid teleform user ID",
  "timestamp": "2025-10-05T16:45:00.000Z"
}
```

#### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Unauthorized - Invalid or missing token",
  "timestamp": "2025-10-05T16:45:00.000Z"
}
```

#### 500 - Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "timestamp": "2025-10-05T16:45:00.000Z"
}
```

## Implementation Details

### Files Modified/Created

1. **Interface** (`src/interfaces/cati-survey-calling-interview.interfaces.ts`)
   - Added `ICatiTeleformUserAcDetail` interface
   - Added `ICatiTeleformUserStatistics` interface

2. **Repository** (`src/repositories/cati-survey-calling-interview.repository.ts`)
   - Added `getTeleformUserStatistics()` method
   - Uses JOIN with `survey_master_ac` table
   - Groups by `ac_code` for AC-wise breakdown
   - Uses CASE statements to count status values

3. **Service** (`src/services/cati-survey-calling-interview.service.ts`)
   - Added `getTeleformUserStatistics()` method
   - Handles business logic and logging

4. **Controller** (`src/controllers/cati-survey-calling-interview.controller.ts`)
   - Added `getTeleformUserStatistics()` method
   - Validates teleformUserId parameter
   - Proper error handling

5. **Routes** (`src/routes/cati-survey-calling-interview.routes.ts`)
   - Added GET route: `/teleform-user/:teleformUserId/statistics`
   - Complete Swagger documentation

### Database Queries

#### AC Details Query
```sql
SELECT 
  i.ac_code,
  ac.ac_name,
  COUNT(*) as total_assigned,
  SUM(CASE WHEN i.status = 1 THEN 1 ELSE 0 END) as call_attempted,
  SUM(CASE WHEN i.status = 0 THEN 1 ELSE 0 END) as call_pending
FROM cati_survey_calling_interview i
LEFT JOIN survey_master_ac ac ON i.ac_code = ac.ac_code
WHERE i.teleform_user_id = ?
GROUP BY i.ac_code, ac.ac_name
ORDER BY i.ac_code ASC
```

#### Overall Totals Query
```sql
SELECT 
  COUNT(*) as total_assigned_count,
  SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as total_call_attempted,
  SUM(CASE WHEN status = 0 THEN 1 ELSE 0 END) as total_call_pending
FROM cati_survey_calling_interview
WHERE teleform_user_id = ?
```

## Usage Examples

### cURL
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/teleform-user/123/statistics" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json"
```

### JavaScript/Fetch
```javascript
const response = await fetch(
  'http://localhost:4001/api/cati/interviews/teleform-user/123/statistics',
  {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  }
);

const data = await response.json();
console.log(data.data);
// {
//   total_assigned_count: 5,
//   ac_detail: [...],
//   total_call_attempted: 10,
//   total_call_pending: 30
// }
```

### Axios
```javascript
const { data } = await axios.get(
  `/api/cati/interviews/teleform-user/${teleformUserId}/statistics`,
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);

console.log(data.data.total_assigned_count); // 5
console.log(data.data.ac_detail); // Array of AC statistics
```

## Use Cases

### 1. Teleform User Dashboard
Display user's assigned interviews and progress:
```javascript
const stats = await getTeleformUserStatistics(userId);

// Show total assignments
console.log(`Total Assigned: ${stats.total_assigned_count}`);

// Show progress
const progress = (stats.total_call_attempted / stats.total_assigned_count) * 100;
console.log(`Progress: ${progress.toFixed(1)}%`);

// Show AC-wise breakdown
stats.ac_detail.forEach(ac => {
  console.log(`${ac.ac_name}: ${ac.call_attempted}/${ac.call_attempted + ac.call_pending}`);
});
```

### 2. Performance Tracking
Monitor teleform user performance:
```javascript
const stats = await getTeleformUserStatistics(userId);

// Calculate completion rate
const completionRate = (stats.total_call_attempted / stats.total_assigned_count) * 100;

// Find ACs that need attention
const needsAttention = stats.ac_detail.filter(ac => 
  ac.call_pending > ac.call_attempted
);
```

### 3. Workload Distribution
Check workload distribution across ACs:
```javascript
const stats = await getTeleformUserStatistics(userId);

// Find AC with most pending calls
const mostPending = stats.ac_detail.reduce((max, ac) => 
  ac.call_pending > max.call_pending ? ac : max
);

console.log(`Most pending: ${mostPending.ac_name} (${mostPending.call_pending} pending)`);
```

## Status Code Reference

- **Status 0**: Call Pending (not yet attempted)
- **Status 1**: Call Attempted (completed)

## Performance Considerations

- **Optimized Queries**: Uses aggregate functions (COUNT, SUM) for efficiency
- **Single Round Trip**: Both queries run in parallel using `Promise.all()`
- **Indexed Fields**: Queries use indexed fields (`teleform_user_id`, `ac_code`, `status`)
- **Minimal Data Transfer**: Returns only aggregated data, not full interview records

## Future Enhancements

1. **Additional Status Codes**: Add counts for other status values (rejected, rescheduled, etc.)
2. **Date Range Filter**: Add optional date range parameters
3. **More Metrics**: Average call duration, success rate, etc.
4. **Caching**: Cache statistics for improved performance
5. **Real-time Updates**: WebSocket support for real-time statistics

## Testing

### Test Case 1: Valid teleform user with assignments
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/teleform-user/13/statistics" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected**: Statistics with counts

### Test Case 2: Teleform user with no assignments
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/teleform-user/999/statistics" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected**: 
```json
{
  "total_assigned_count": 0,
  "ac_detail": [],
  "total_call_attempted": 0,
  "total_call_pending": 0
}
```

### Test Case 3: Invalid teleform user ID
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/teleform-user/abc/statistics" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected**: 400 error with "Invalid teleform user ID"

## Date
October 5, 2025

## Related APIs
- `GET /api/cati/interviews/teleform-user/:teleformUserId` - Get all interviews for a user
- `GET /api/cati/interviews/summary` - Overall interview summary
- `GET /api/cati/interviews/call-stats` - Call statistics

