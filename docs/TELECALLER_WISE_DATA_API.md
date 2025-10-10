# Telecaller Wise Data API

## Overview
This API provides telecaller-wise performance metrics integrated with call reports data from the CATI database.

**Endpoint:** `GET /api/cati/telecaller-wise-data`

## Features
- Aggregated performance metrics per telecaller
- Integration with call reports for IVR and talk duration
- Smart phone number matching (handles both 10-digit and 12-digit numbers)
- Comprehensive call status tracking
- Pagination support
- Multiple filter options

## Database Schema

### Tables Used
1. **cati_survey_calling_interview** - Main call survey data
2. **teleform_user** - Telecaller user information
3. **call_reports** - Call duration and status reports

### Join Logic
```sql
-- Phone number matching handles both formats:
-- 10-digit: Direct match
-- 12-digit: Remove "91" prefix before matching

LEFT JOIN call_reports cr ON (
  csci.phone = cr.customer_number 
  OR 
  csci.phone = CASE 
    WHEN LENGTH(cr.customer_number) = 12 AND LEFT(cr.customer_number, 2) = '91'
    THEN SUBSTRING(cr.customer_number, 3)
    ELSE cr.customer_number
  END
)
```

## Metrics Explained

| Metric | Description | Source Column |
|--------|-------------|---------------|
| **Caller Name** | Telecaller name | `teleform_user.name` |
| **Number of Dials** | Total dial attempts | `COUNT(*)` where `status > 0` |
| **IVR Duration** | Total IVR time (HH:MM:SS) | `SUM(call_reports.ivr_duration)` |
| **Talk Duration** | Total talk time (HH:MM:SS) | `SUM(call_reports.talk_duration)` |
| **Caller Did Not Pick** | Unanswered calls | `COUNT(*)` where `call_ring_status = 2` |
| **Number Does Not Exist** | Invalid numbers | `COUNT(*)` where `call_not_ring = 3` |
| **Respondent Picked Call** | Answered calls | `COUNT(*)` where `call_not_status = 1` |
| **Picked and Refused** | Answered but refused | `COUNT(*)` where `call_not_status = 1` |
| **Number Exhausted** | All dial attempts | `COUNT(*)` where `status > 0` |
| **Successful Interviews** | Completed interviews | `COUNT(*)` where `final_submit = 1` |
| **Rejected Interviews** | Short duration calls | `COUNT(*)` where `talk_duration < 180` |
| **Incomplete Interviews** | Not completed | `COUNT(*)` where `final_submit > 2` |
| **Number: Picked The Call** | Call answered | `COUNT(*)` where `call_ring_status = 1` |
| **Number: Does Not Working** | Non-working numbers | `COUNT(*)` where `number_status = 2` |

## API Request

### Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `ac_code` | integer | No | Filter by Assembly Constituency code | `105` |
| `teleform_user_id` | integer | No | Filter by specific telecaller ID | `123` |
| `date` | string (YYYY-MM-DD) | No | Filter by specific date | `2025-10-10` |
| `date_from` | string (YYYY-MM-DD) | No | Filter from date | `2025-10-01` |
| `date_to` | string (YYYY-MM-DD) | No | Filter to date | `2025-10-10` |
| `page` | integer | No | Page number (default: 1) | `1` |
| `limit` | integer | No | Results per page (default: 20, max: 100) | `20` |

### Headers
```
Authorization: Bearer <your-jwt-token>
```

## API Response

### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "telecaller_id": 123,
        "caller_name": "John Doe",
        "number_of_dials": 150,
        "ivr_duration": "02:30:45",
        "talk_duration": "05:15:30",
        "caller_did_not_pick": 45,
        "number_does_not_exist": 12,
        "respondent_picked_call": 78,
        "picked_and_refused": 78,
        "number_exhausted": 150,
        "successful_interviews": 65,
        "rejected_interviews": 20,
        "incomplete_interviews": 15,
        "number_picked_the_call": 95,
        "number_does_not_working": 8
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  },
  "message": "Telecaller-wise data retrieved successfully",
  "timestamp": "2025-10-10T10:30:00.000Z"
}
```

### Error Responses

#### 401 Unauthorized
```json
{
  "success": false,
  "error": "Authentication required",
  "timestamp": "2025-10-10T10:30:00.000Z"
}
```

#### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Failed to retrieve telecaller-wise data",
  "timestamp": "2025-10-10T10:30:00.000Z"
}
```

## Usage Examples

### 1. Get All Telecallers (Default)
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-wise-data" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 2. Filter by AC Code
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-wise-data?ac_code=105" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Filter by Specific Telecaller
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-wise-data?teleform_user_id=123" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. Filter by Date
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-wise-data?date=2025-10-10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 5. Filter by Date Range
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-wise-data?date_from=2025-10-01&date_to=2025-10-10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 6. Filter with Pagination
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-wise-data?page=2&limit=50" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 7. Combined Filters
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-wise-data?ac_code=105&teleform_user_id=123&date_from=2025-10-01&date_to=2025-10-10&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## JavaScript/TypeScript Example

```typescript
const fetchTelecallerWiseData = async () => {
  try {
    const params = new URLSearchParams({
      ac_code: '105',
      date_from: '2025-10-01',
      date_to: '2025-10-10',
      page: '1',
      limit: '20'
    });

    const response = await fetch(
      `http://localhost:4001/api/cati/telecaller-wise-data?${params}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${YOUR_JWT_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const result = await response.json();
    
    if (result.success) {
      console.log('Telecaller Data:', result.data.data);
      console.log('Pagination:', result.data.pagination);
    } else {
      console.error('Error:', result.error);
    }
  } catch (error) {
    console.error('Request failed:', error);
  }
};
```

## Python Example

```python
import requests

def get_telecaller_wise_data(token, filters=None):
    url = "http://localhost:4001/api/cati/telecaller-wise-data"
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    params = filters or {}
    
    response = requests.get(url, headers=headers, params=params)
    
    if response.status_code == 200:
        data = response.json()
        print(f"Retrieved {len(data['data']['data'])} telecallers")
        return data
    else:
        print(f"Error: {response.status_code}")
        return None

# Usage
token = "YOUR_JWT_TOKEN"
filters = {
    "ac_code": 105,
    "date_from": "2025-10-01",
    "date_to": "2025-10-10",
    "page": 1,
    "limit": 20
}

result = get_telecaller_wise_data(token, filters)
```

## Architecture

### File Structure
```
src/
├── dto/cati.dto.ts                              # DTO with validation
│   └── TelecallerWiseDataQueryDto
├── interfaces/cati.interfaces.ts                # TypeScript interfaces
│   ├── ITelecallerWiseData
│   ├── ITelecallerWiseDataFilters
│   └── ITelecallerWiseDataResponse
├── repositories/telecaller-wise-data.repository.ts  # Data access layer
│   └── TelecallerWiseDataRepository
├── services/telecaller-wise-data.service.ts     # Business logic
│   └── TelecallerWiseDataService
├── controllers/telecaller-wise-data.controller.ts  # Request handler
│   └── TelecallerWiseDataController
└── routes/telecaller-wise-data.routes.ts        # Route definitions
```

### Design Pattern
Follows the **Repository-Service-Controller** pattern:
1. **DTO Layer** - Request validation
2. **Controller Layer** - HTTP request handling
3. **Service Layer** - Business logic
4. **Repository Layer** - Database queries
5. **Interface Layer** - Type definitions

## Testing

### Test the API is Working
```bash
# Health check
curl -X GET "http://localhost:4001/health"

# Test telecaller-wise-data endpoint (requires authentication)
curl -X GET "http://localhost:4001/api/cati/telecaller-wise-data?limit=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Expected Response Structure
- Success: `status 200` with data array and pagination
- Unauthorized: `status 401` if token missing/invalid
- Server Error: `status 500` if database issues

## Notes

1. **Authentication Required**: All requests must include a valid JWT token
2. **Phone Number Matching**: Automatically handles both 10-digit and 12-digit formats
3. **Pagination**: Default is 20 items per page, maximum is 100
4. **Date Format**: All dates must be in `YYYY-MM-DD` format
5. **Duration Format**: Durations returned in `HH:MM:SS` format
6. **Performance**: Queries are optimized with proper JOINs and indexing

## Troubleshooting

### Common Issues

1. **401 Unauthorized**
   - Ensure JWT token is valid and not expired
   - Check token is properly formatted in Authorization header

2. **Empty Data Array**
   - Verify filters are correct
   - Check if data exists in database for given filters
   - Try removing filters to get all data

3. **Slow Response**
   - Add specific filters (ac_code, teleform_user_id) to narrow results
   - Reduce page limit
   - Check database indexes

## Support

For issues or questions:
- Check application logs for detailed error messages
- Verify database connectivity
- Ensure all three tables have required data
- Contact development team for assistance

