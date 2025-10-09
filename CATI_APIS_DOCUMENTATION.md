# CATI APIs Documentation

Complete documentation for all CATI (Computer-Assisted Telephone Interviewing) APIs.

**Base URL:** `http://localhost:4001`

**Authentication:** All APIs require JWT Bearer token in the Authorization header.

---

## Table of Contents

1. [Dashboard API](#dashboard-api)
2. [Telecaller Performance API](#telecaller-performance-api)
3. [Call Details API](#call-details-api)
4. [Interview Audio API](#interview-audio-api)
5. [Interview Update API](#interview-update-api)
6. [Assign Data API](#assign-data-api)

---

## Dashboard API

### Endpoint
```
GET /api/cati/dashboard
```

### Description
Get today's calling dashboard metrics with comprehensive statistics from multiple tables.

### Query Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `filter` | string | No | Filter type (always "today") | today |

### Response Fields

| Field | Type | Description | Source |
|-------|------|-------------|--------|
| `total_callers` | integer | Total unique callers working today | cati_survey_calling_interview.teleform_user_id (DISTINCT, updated_at = today) |
| `days_till_now` | integer | Days from first call till now | DATEDIFF from MIN(updated_at) |
| `number_of_dials` | integer | Number of dials today | COUNT where status > 1 and updated_at = today |
| `total_ivr_duration` | string | Total IVR duration (HH:MM:SS) | SUM(call_reports.ivr_duration) for today |
| `caller_did_not_pick` | integer | Calls not picked | COUNT where call_ring_status = 2 |
| `total_talk_duration` | string | Total talk duration (HH:MM:SS) | SUM(call_reports.talk_duration) for today |
| `number_does_not_exist` | integer | Numbers that don't exist | COUNT where call_not_ring = 3 |
| `respondent_did_not_pick` | integer | Respondent did not pick | COUNT where call_ring_status = 2 |
| `respondent_picked_call` | integer | Respondent picked the call | COUNT where call_ring_status = 1 |
| `picked_and_refused` | integer | Picked and refused | COUNT where q_call_status = 5 |
| `total_number_exhausted` | integer | Total number exhausted | COUNT where status > 1 |
| `picked_and_call_continue` | integer | Picked and call continue | COUNT from call_reports where talk_duration > 180 (today) |

### Example Request
```bash
curl -X GET "http://localhost:4001/api/cati/dashboard?filter=today" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Example Response
```json
{
  "success": true,
  "data": {
    "total_callers": 25,
    "days_till_now": 7,
    "number_of_dials": 150,
    "total_ivr_duration": "02:30:45",
    "caller_did_not_pick": 45,
    "total_talk_duration": "05:15:30",
    "number_does_not_exist": 12,
    "respondent_did_not_pick": 45,
    "respondent_picked_call": 85,
    "picked_and_refused": 8,
    "total_number_exhausted": 150,
    "picked_and_call_continue": 65
  },
  "message": "Today's dashboard metrics retrieved successfully",
  "timestamp": "2025-10-08T13:30:00.000Z"
}
```

---

## Telecaller Performance API

### Endpoint
```
GET /api/cati/telecaller-performance
```

### Description
Get overall telecaller performance metrics with flexible date filtering based on `cati_survey_calling_interview.updated_at` for records with `status > 1`.

### Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `teleform_user_id` | integer | No | Filter by specific telecaller ID | 150 |
| `ac_code` | integer | No | Filter by Assembly Constituency code | 121 |
| `filter` | string (today/week) | No | Quick date filter | today |
| `date` | date (YYYY-MM-DD) | No | Single date filter | 2025-10-08 |
| `start_date` | date (YYYY-MM-DD) | No | From date | 2025-10-01 |
| `end_date` | date (YYYY-MM-DD) | No | To date | 2025-10-08 |

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `total_callers` | integer | Total unique telecallers |
| `number_of_dials` | integer | Total number of dials |
| `caller_did_not_pick` | integer | Calls where caller didn't pick |
| `days_till_now` | integer | Days from first call |
| `total_ivr_duration` | string | Total IVR duration (HH:MM:SS) |
| `total_talk_duration` | string | Total talk duration (HH:MM:SS) |
| `call_connected` | integer | Total calls connected (from call_reports) |
| `successful_interview` | integer | Successful interviews (talk_duration > 180 from call_reports) |
| `call_not_received` | integer | Calls not received |
| `ringing` | integer | Ringing calls |
| `not_ringing` | integer | Not ringing calls |
| `no_response` | integer | No response calls |
| `switch_off` | integer | Switch off status |
| `number_not_reachable` | integer | Number not reachable |
| `number_does_not_exist` | integer | Number doesn't exist |
| `not_ringing_no_response` | integer | Not ringing no response |
| `picked` | integer | Calls picked |
| `did_not_picked` | integer | Calls not picked |
| `ringing_no_response` | integer | Ringing but no response |
| `call_continue` | integer | Calls that continued |
| `wrong_number` | integer | Wrong numbers |
| `reschedule_call` | integer | Rescheduled calls |
| `picked_no_response` | integer | Picked but no response |
| `number_exhausted` | integer | Numbers exhausted |
| `incomplete_interview` | integer | Incomplete interviews |
| `reject_interview` | integer | Rejected interviews |

### Example Requests

#### **1. Today's Performance:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **2. This Week's Performance:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?filter=week" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **3. Specific Date:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **4. Date Range:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **5. Specific AC Code:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?ac_code=121" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **6. Specific Telecaller:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **7. AC Code + Today:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?ac_code=121&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **8. Telecaller + Date Range:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **9. All Filters Combined:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&ac_code=121&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example Response
```json
{
  "success": true,
  "data": {
    "total_callers": 50,
    "number_of_dials": 1250,
    "caller_did_not_pick": 300,
    "days_till_now": 7,
    "total_ivr_duration": "10:30:45",
    "total_talk_duration": "25:15:30",
    "call_connected": 850,
    "successful_interview": 420,
    "call_not_received": 400,
    "ringing": 600,
    "not_ringing": 250,
    "no_response": 150,
    "switch_off": 100,
    "number_not_reachable": 80,
    "number_does_not_exist": 50,
    "not_ringing_no_response": 20,
    "picked": 400,
    "did_not_picked": 200,
    "ringing_no_response": 50,
    "call_continue": 350,
    "wrong_number": 30,
    "reschedule_call": 20,
    "picked_no_response": 50,
    "number_exhausted": 100,
    "incomplete_interview": 50,
    "reject_interview": 30
  },
  "message": "Performance metrics retrieved successfully",
  "timestamp": "2025-10-08T14:00:00.000Z"
}
```

---

## Day-wise Performance API

### Endpoint
```
GET /api/cati/telecaller-performance/daywise
```

### Description
Get day-by-day breakdown of telecaller performance metrics.

### Query Parameters

| Parameter | Type | Required | Description | Default | Example |
|-----------|------|----------|-------------|---------|---------|
| `teleform_user_id` | integer | No | Filter by telecaller ID | - | 150 |
| `ac_code` | integer | No | Filter by AC code | - | 121 |
| `days` | integer | No | Number of days to fetch | 7 | 14 |
| `start_date` | date | No | From date (YYYY-MM-DD) | - | 2025-10-01 |
| `end_date` | date | No | To date (YYYY-MM-DD) | - | 2025-10-08 |

### Example Requests

#### **1. Last 7 Days (Default):**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **2. Last 30 Days:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?days=30" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **3. Specific Telecaller + Last 14 Days:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?teleform_user_id=150&days=14" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **4. AC Code + Date Range:**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?ac_code=121&start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example Response
```json
{
  "success": true,
  "data": [
    {
      "date": "2025-10-08",
      "metrics": {
        "total_callers": 25,
        "number_of_dials": 180,
        "caller_did_not_pick": 45,
        "days_till_now": 1,
        "total_ivr_duration": "01:30:20",
        "total_talk_duration": "03:45:15",
        "call_connected": 850,
        "call_not_received": 60,
        // ... all other metrics
      }
    },
    {
      "date": "2025-10-07",
      "metrics": { /* ... */ }
    }
  ],
  "message": "Day-wise performance metrics retrieved successfully"
}
```

---

## Call Details API

### Endpoint
```
GET /api/cati/interviews/call-details
```

### Description
Get detailed call information by joining `teleform_user`, `cati_survey_calling_interview`, and `call_reports` tables.

### Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `teleform_user_id` | integer | No | Filter by caller ID | 150 |
| `ac_code` | integer | No | Filter by AC code | 121 |
| `call_received` | integer (0/1) | No | Call received status (0=No, 1=Yes) | 1 |
| `filter` | string (today/week) | No | Quick date filter | today |
| `date_from` | date (YYYY-MM-DD) | No | Custom start date | 2025-10-01 |
| `date_to` | date (YYYY-MM-DD) | No | Custom end date | 2025-10-08 |
| `page` | integer | No | Page number (min: 1) | 1 |
| `limit` | integer | No | Items per page (1-1000) | 100 |

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | Interview ID |
| `caller_id` | integer | Caller ID (teleform_user_id) |
| `caller_name` | string | Caller name from teleform_user table |
| `phone` | string | Phone number |
| `ac_code` | integer | AC code |
| `call_time` | datetime | Call time (from updated_at) |
| `call_received` | integer | 1=Yes, 0=No |
| `ivr_duration` | integer | IVR duration in seconds |
| `talk_duration` | integer | Talk duration in seconds |
| `audio` | string | Full audio URL |

### Example Requests

#### **1. Today's Calls:**
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/call-details?filter=today&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **2. This Week's Calls:**
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/call-details?filter=week&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **3. Custom Date Range:**
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/call-details?date_from=2025-10-01&date_to=2025-10-08&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **4. Specific Caller + Today:**
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/call-details?teleform_user_id=150&filter=today&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **5. AC Code + Received Calls:**
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/call-details?ac_code=121&call_received=1&page=1&limit=50" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example Response
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 421,
        "caller_id": 150,
        "caller_name": "John Doe",
        "phone": "9876543210",
        "ac_code": 121,
        "call_time": "2025-10-08T14:30:00.000Z",
        "call_received": 1,
        "ivr_duration": 120,
        "talk_duration": 300,
        "audio": "https://s-ct3.sarv.com/Audio/v1/recording?data={\"userId\":\"...\",\"token\":\"...\",\"file\":\"...\"}"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 45,
      "totalPages": 5,
      "hasNext": true,
      "hasPrev": false
    }
  },
  "message": "Call details retrieved successfully"
}
```

---

## Interview Audio API

### Endpoint
```
GET /api/cati/interviews/ac-audio
```

### Description
Get AC-wise interview audio list. Only includes records where audio recordings exist and talk_duration > 180 seconds.

### Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `ac_code` | integer | No | Filter by AC code | 121 |
| `page` | integer | No | Page number (min: 1) | 1 |
| `limit` | integer | No | Items per page (1-1000) | 100 |

### Conditions Applied
- `JSON_VALID(cr.recordings) = 1` - Valid JSON in recordings column
- `JSON_TYPE(JSON_EXTRACT(cr.recordings, '$')) = 'ARRAY'` - Recordings is an array
- `JSON_LENGTH(JSON_EXTRACT(cr.recordings, '$')) > 0` - Array has items
- `JSON_EXTRACT(cr.recordings, '$[0].file') IS NOT NULL` - First item has file
- `cr.talk_duration > 180` - Talk duration more than 3 minutes

### Example Requests

#### **1. All Audio (Paginated):**
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/ac-audio?page=1&limit=100" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **2. Filter by AC Code:**
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/ac-audio?ac_code=121&page=1&limit=50" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **3. Large Limit:**
```bash
curl -X GET "http://localhost:4001/api/cati/interviews/ac-audio?page=1&limit=1000" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example Response
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 421,
        "ac_code": 121,
        "ac_name": "XYZ Constituency",
        "audio": "https://s-ct3.sarv.com/Audio/v1/recording?data={\"userId\":\"50345024\",\"token\":\"6JExgLsg6Vlsp5424S9U\",\"file\":\"/202510/...\"}",
        "interview_date": "2025-10-07T14:13:25.480Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 100,
      "total": 500,
      "totalPages": 5,
      "hasNext": true,
      "hasPrev": false
    }
  },
  "message": "AC-wise interview audio retrieved successfully"
}
```

---

## Interview Update API

### Endpoint
```
PUT /api/cati/interviews/{id}
```

### Description
Update CATI survey calling interview record. All fields are optional for partial updates.

### URL Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | integer | Yes | Interview ID |

### Request Body Fields (All Optional)

**Call Status Fields:**
- `status` (integer) - Interview status
- `q_call_status` (integer) - Call status
- `call_received` (integer) - Call received (0/1)
- `call_ring_status` (integer) - Ring status
- `call_not_ring` (integer) - Not ring status
- `number_status` (integer) - Number status

**Respondent Demographics:**
- `consent` (integer) - Consent status
- `resp_age` (integer) - Respondent age (0-150)
- `resp_registered_voter` (integer) - Registered voter
- `resp_gender` (integer) - Gender
- `resp_religion` (integer) - Religion
- `resp_social_cat` (integer) - Social category
- `resp_female_edu` (integer) - Female education
- `resp_male_edu` (integer) - Male education
- `resp_occupation` (integer) - Occupation

**Question Fields:**
- `q5`, `q6`, `q7`, `q8`, `q9` (integer) - Main questions
- `q10` (integer or array) - Accepts both single value and array (takes first element)
- `q11` (integer or array) - Accepts both single value and array (takes first element)
- `q10_1` to `q10_99` (integer) - Q10 series
- `q11_1` to `q11_99` (integer) - Q11 series
- `q12_1` to `q12_99` (integer) - Q12 series
- `q13_2` to `q13_44` (integer) - Q13 series
- `q14`, `q15`, `q16`, `q16_a`, `q16_b`, `q17`, `q18`, `q19` (integer)

**Other Fields:**
- `q5_oth`, `q6_oth`, `q7_oth`, `q8_oth`, `q9_oth` (string) - Alternative other fields
- `q10_oth`, `q11_oth`, `q12_oth`, `q13_oth` (string) - Other fields
- `q17_oth`, `q19_oth` (string) - Other text fields

**Form Metadata:**
- `form_duration_seconds` (integer) - Form duration
- `language_used` (string: english/bengali/hindi) - Language used
- `user_timezone` (string) - User timezone
- `user_localdatetime` (string) - User local datetime
- `final_submit` (integer) - Final submission status

### Example Request
```bash
curl -X PUT "http://localhost:4001/api/cati/interviews/421" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{
    "status": 2,
    "q_call_status": 1,
    "consent": 1,
    "resp_age": 35,
    "resp_gender": 1,
    "q5": 1,
    "q6": 2,
    "q7": 88,
    "q10": [99],
    "q11": [1],
    "q16_a": 1,
    "q16_b": 2,
    "language_used": "hindi",
    "form_duration_seconds": 350,
    "final_submit": 1
  }'
```

### Example Response
```json
{
  "success": true,
  "data": {
    "id": 421,
    "updated": true
  },
  "message": "Interview updated successfully",
  "timestamp": "2025-10-08T14:30:00.000Z"
}
```

---

## Assign Data API

### Endpoint
```
POST /api/cati/ac-details/assign-data
```

### Description
Assign calling data to telecallers. Assigns up to 150 unassigned records.

### Request Body

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `ac_code` | integer | Yes | Assembly Constituency code | 121 |
| `teleform_user_id` | integer | Yes | Telecaller ID to assign to | 150 |
| `limit` | integer | No | Max records to assign (default: 150) | 150 |

### Example Request
```bash
curl -X POST "http://localhost:4001/api/cati/ac-details/assign-data" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{
    "ac_code": 121,
    "teleform_user_id": 150,
    "limit": 150
  }'
```

### Example Response
```json
{
  "success": true,
  "data": {
    "assigned_count": 150,
    "message": "150 records assigned successfully to telecaller 150"
  },
  "message": "Data assigned successfully",
  "timestamp": "2025-10-08T14:30:00.000Z"
}
```

---

## Important Notes

### Date Filtering Logic

**Telecaller Performance API:**
- Uses `cati_survey_calling_interview.updated_at` (Unix timestamp)
- Automatically filters `status > 1` records
- Priority: `filter` > `date` > `start_date/end_date`

**Call Details API:**
- Uses `cati_survey_calling_interview.updated_at` (Unix timestamp)
- No automatic status filtering
- Priority: `filter` > `date_from/date_to`

### Audio URL Format

Audio URLs are constructed using Sarv Click-to-Call API:
```
https://s-ct3.sarv.com/Audio/v1/recording?data={"userId":"...","token":"...","file":"..."}
```

The `data` parameter contains a raw JSON object (not URL-encoded).

### Pagination

All paginated APIs return:
```json
{
  "pagination": {
    "page": 1,
    "limit": 100,
    "total": 500,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Language Support

The `language_used` field supports:
- `english`
- `bengali`
- `hindi`

**Note:** Requires database migration to support 'hindi'. See Migration section below.

---

## Required Database Migrations

### 1. Add Hindi Language Support

```sql
USE wbtele_poll2024;
ALTER TABLE cati_survey_calling_interview 
MODIFY COLUMN language_used ENUM('english', 'bengali', 'hindi') DEFAULT 'english';
```

### 2. Add Missing Columns

Run the migration file:
```bash
mysql -u username -p wbtele_poll2024 < database/migrations/update_language_and_missing_columns.sql
```

This adds:
- `q16_a`, `q16_b`, `q17`, `q17_oth`, `q18`, `q19`
- Alternative `*_oth` fields for q5, q8, q9, q10, q11, q12, q13

---

## Error Codes

### Common Errors

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "Invalid or missing authentication token",
  "timestamp": "2025-10-08T14:00:00.000Z"
}
```

**400 Validation Error:**
```json
{
  "success": false,
  "error": [
    {
      "field": "language_used",
      "value": "hindi",
      "constraints": {
        "isEnum": "Language must be either english, bengali, or hindi"
      }
    }
  ],
  "message": "Validation failed",
  "timestamp": "2025-10-08T14:00:00.000Z"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": "Internal server error",
  "timestamp": "2025-10-08T14:00:00.000Z"
}
```

---

## Swagger Documentation

Access interactive API documentation at:
```
http://localhost:4001/api-docs
```

All APIs are documented with:
- ✅ Request/Response schemas
- ✅ Example values
- ✅ Try-it-out functionality
- ✅ Authentication support

---

## Support & Contact

For issues or questions:
- Check server logs for detailed error messages
- Verify JWT token is valid and not expired (30-day expiry)
- Ensure all required database migrations are applied
- Restart server after code changes

---

**Last Updated:** October 8, 2025  
**API Version:** 1.0.0  
**Database:** wbtele_poll2024

