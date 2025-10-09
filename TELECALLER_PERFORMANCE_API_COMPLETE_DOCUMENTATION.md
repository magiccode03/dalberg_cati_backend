# Telecaller Performance API - Complete Documentation

Comprehensive documentation for Telecaller Performance APIs with all filters, examples, and use cases.

**Base URL:** `http://localhost:4001`

**Database:** `wbtele_poll2024`

**Tables Used:**
- `cati_survey_calling_interview` - Main interview data
- `call_reports` - Call reports and audio data
- `teleform_user` - Telecaller information

---

## Table of Contents

1. [Overall Performance Metrics API](#1-overall-performance-metrics-api)
2. [Day-wise Performance Metrics API](#2-day-wise-performance-metrics-api)
3. [Response Fields Details](#3-response-fields-details)
4. [Filter Combinations Guide](#4-filter-combinations-guide)
5. [Data Sources and Calculations](#5-data-sources-and-calculations)
6. [Troubleshooting](#6-troubleshooting)

---

## 1. Overall Performance Metrics API

### Endpoint
```
GET /api/cati/telecaller-performance
```

### Description
Retrieve comprehensive overall performance metrics for telecallers with flexible filtering options.

**Key Features:**
- ✅ Filters records with `status > 1` from `cati_survey_calling_interview`
- ✅ Uses `updated_at` timestamp for date filtering
- ✅ Includes `call_connected` and `successful_interview` from `call_reports` table
- ✅ Supports multiple filter combinations
- ✅ Real-time calculations

---

### Query Parameters

| Parameter | Type | Required | Description | Example | Default |
|-----------|------|----------|-------------|---------|---------|
| `teleform_user_id` | integer | No | Filter by specific telecaller ID | 150 | - |
| `ac_code` | integer | No | Filter by Assembly Constituency code | 121 | - |
| `filter` | string (today/week) | No | Quick date filter | today | - |
| `date` | date (YYYY-MM-DD) | No | Filter by specific date | 2025-10-08 | - |
| `start_date` | date (YYYY-MM-DD) | No | From date (custom range) | 2025-10-01 | - |
| `end_date` | date (YYYY-MM-DD) | No | To date (custom range) | 2025-10-08 | - |

---

### Filter Priority & Logic

**Priority Order:**
1. `filter` (today/week) - **Highest priority**
2. `date` - Single date filter
3. `start_date` & `end_date` - Date range
4. No date filter - All data

**Date Filtering Logic:**
```sql
-- All date filters use:
WHERE status > 1 
  AND DATE(FROM_UNIXTIME(updated_at)) [CONDITION]
```

**Filter Examples:**
- `filter=today` → `DATE(FROM_UNIXTIME(updated_at)) = CURDATE()`
- `filter=week` → `DATE(FROM_UNIXTIME(updated_at)) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`
- `date=2025-10-08` → `DATE(FROM_UNIXTIME(updated_at)) = '2025-10-08'`
- `start_date=2025-10-01&end_date=2025-10-08` → `DATE(FROM_UNIXTIME(updated_at)) BETWEEN '2025-10-01' AND '2025-10-08'`

---

### Response Structure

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

### CURL Request Examples

#### **Example 1: No Filters (All Data)**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIzIiwidW5pcXVlSWQiOiJhZG1pbiIsImVtYWlsIjoiYWRtaW5AZXhhbXBsZS5jb20iLCJhZ2VuY3kiOjEsIm1vYmlsZSI6Ijk4NzY1NDMyMTAiLCJmaXJzdE5hbWUiOiJBZG1pbiIsImxhc3ROYW1lIjoiVXNlciIsInBvcnRhbFNsdWciOiIvYWRtaW4vZGFzaGJvYXJkIiwiaWF0IjoxNzI4Mzk2MDAwLCJleHAiOjE3MzA5ODgwMDAsImF1ZCI6ImNvbnZlcmdlbnR2aWV3LXVzZXJzIiwiaXNzIjoiY29udmVyZ2VudHZpZXctcG9ydGFsIn0.xyz..."
```

#### **Example 2: Today's Performance**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- All telecallers who worked today (updated_at = today)
- Only records with `status > 1`
- Includes system-wide `call_connected` and `successful_interview` counts

#### **Example 3: This Week's Performance**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?filter=week" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- All telecallers from last 7 days
- Only records with `status > 1` and `updated_at` in last 7 days

#### **Example 4: Specific Date**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Data for October 8, 2025 only
- Where `status > 1` and `DATE(FROM_UNIXTIME(updated_at)) = '2025-10-08'`

#### **Example 5: Date Range (1 week)**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Data from Oct 1 to Oct 8, 2025
- Where `status > 1` and `updated_at` between these dates

#### **Example 6: Specific AC Code**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?ac_code=121" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Performance for AC Code 121 only
- All time data for this AC

#### **Example 7: Specific Telecaller**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Performance for telecaller ID 150 only
- All time data for this caller

#### **Example 8: AC Code + Today**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?ac_code=121&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Today's performance for AC 121
- Only records with `ac_code = 121`, `status > 1`, `updated_at = today`

#### **Example 9: Telecaller + This Week**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&filter=week" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Last 7 days performance for telecaller 150
- Where `teleform_user_id = 150`, `status > 1`, `updated_at` in last 7 days

#### **Example 10: Telecaller + AC + Specific Date**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&ac_code=121&date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Oct 8, 2025 data for telecaller 150 in AC 121
- Triple filtered

#### **Example 11: Telecaller + AC + Date Range**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&ac_code=121&start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Oct 1-8, 2025 data for telecaller 150 in AC 121
- Most specific filtering

#### **Example 12: All Filters Combined (Maximum)**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&ac_code=121&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**What This Returns:**
- Today's data for telecaller 150 in AC 121
- Most targeted query

---

## 2. Day-wise Performance Metrics API

### Endpoint
```
GET /api/cati/telecaller-performance/daywise
```

### Description
Get day-by-day breakdown of telecaller performance metrics.

### Query Parameters

| Parameter | Type | Required | Description | Example | Default |
|-----------|------|----------|-------------|---------|---------|
| `teleform_user_id` | integer | No | Filter by telecaller ID | 150 | - |
| `ac_code` | integer | No | Filter by AC code | 121 | - |
| `days` | integer | No | Number of days to fetch | 14 | 7 |
| `start_date` | date (YYYY-MM-DD) | No | From date | 2025-10-01 | - |
| `end_date` | date (YYYY-MM-DD) | No | To date | 2025-10-08 | - |

### Response Structure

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
        "ringing": 100,
        "not_ringing": 40,
        "no_response": 20,
        "switch_off": 15,
        "number_not_reachable": 10,
        "number_does_not_exist": 8,
        "not_ringing_no_response": 7,
        "picked": 80,
        "did_not_picked": 20,
        "ringing_no_response": 5,
        "call_continue": 70,
        "wrong_number": 5,
        "reschedule_call": 3,
        "picked_no_response": 10,
        "number_exhausted": 15,
        "successful_interview": 65,
        "incomplete_interview": 10,
        "reject_interview": 5
      }
    },
    {
      "date": "2025-10-07",
      "metrics": { /* Same structure */ }
    }
  ],
  "message": "Day-wise performance metrics retrieved successfully",
  "timestamp": "2025-10-08T14:00:00.000Z"
}
```

### CURL Examples

#### **Example 1: Last 7 Days (Default)**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **Example 2: Last 30 Days**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?days=30" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **Example 3: Specific Telecaller - Last 14 Days**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?teleform_user_id=150&days=14" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **Example 4: AC Code - Last 7 Days**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?ac_code=121" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **Example 5: Date Range (Custom)**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **Example 6: Telecaller + AC + Last 30 Days**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?teleform_user_id=150&ac_code=121&days=30" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **Example 7: All Filters (Maximum)**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?teleform_user_id=150&ac_code=121&start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 3. Response Fields Details

### Caller Performance Metrics

| Field | Type | Description | Calculation |
|-------|------|-------------|-------------|
| `total_callers` | integer | Total unique telecallers | `COUNT(DISTINCT teleform_user_id)` |
| `number_of_dials` | integer | Total number of dial attempts | `SUM(call_attempt)` where `call_attempt > 0` |
| `caller_did_not_pick` | integer | Calls where caller didn't pick | `COUNT` where `call_attempt > 0 AND call_received = 0` |
| `days_till_now` | integer | Days from first call till now | `DATEDIFF(NOW(), MIN(call_date)) + 1` |
| `total_ivr_duration` | string (HH:MM:SS) | Total IVR duration | `SUM(endtime - starttime)` for `call_received = 1 AND final_submit = 0` |
| `total_talk_duration` | string (HH:MM:SS) | Total talk duration | `SUM(form_duration_seconds)` for `final_submit = 1` |

### Call Reports Metrics (from call_reports table)

| Field | Type | Description | SQL Query |
|-------|------|-------------|-----------|
| `call_connected` | integer | Total calls connected | `SELECT COUNT(id) FROM call_reports` |
| `successful_interview` | integer | Successful interviews | `SELECT COUNT(id) FROM call_reports WHERE talk_duration > 180 AND talk_duration IS NOT NULL` |

### Call Dial Status Metrics

| Field | Type | Description | Condition |
|-------|------|-------------|-----------|
| `call_not_received` | integer | Calls not received | `call_attempt > 0 AND call_received = 0` |
| `ringing` | integer | Calls ringing | `call_attempt > 0 AND call_ring_status = 1` |
| `not_ringing` | integer | Calls not ringing | `call_attempt > 0 AND call_not_ring = 1` |
| `no_response` | integer | No response | `call_attempt > 0 AND q_call_status = 0` |

### Not Ringing Breakdown

| Field | Type | Description | Condition |
|-------|------|-------------|-----------|
| `switch_off` | integer | Phone switched off | `call_attempt > 0 AND call_not_ring = 1 AND q_call_status = 1` |
| `number_not_reachable` | integer | Number not reachable | `call_attempt > 0 AND call_not_ring = 1 AND q_call_status = 2` |
| `number_does_not_exist` | integer | Number doesn't exist | `call_attempt > 0 AND call_not_ring = 1 AND q_call_status = 3` |
| `not_ringing_no_response` | integer | Not ringing, no response | `call_attempt > 0 AND call_not_ring = 1 AND q_call_status = 0` |

### Ringing Breakdown

| Field | Type | Description | Condition |
|-------|------|-------------|-----------|
| `picked` | integer | Calls picked | `call_attempt > 0 AND call_ring_status = 1 AND call_received = 1` |
| `did_not_picked` | integer | Calls not picked | `call_attempt > 0 AND call_ring_status = 1 AND call_received = 0` |
| `ringing_no_response` | integer | Ringing but no response | `call_attempt > 0 AND call_ring_status = 1 AND q_call_status = 0` |

### Ringing Picked Breakdown

| Field | Type | Description | Condition |
|-------|------|-------------|-----------|
| `call_continue` | integer | Call continued | `call_attempt > 0 AND call_received = 1 AND final_submit = 1` |
| `wrong_number` | integer | Wrong number | `call_attempt > 0 AND call_received = 1 AND q_call_status = 5` |
| `reschedule_call` | integer | Rescheduled calls | `call_attempt > 0 AND call_received = 1 AND q_call_status = 6` |
| `picked_no_response` | integer | Picked but no response | `call_attempt > 0 AND call_received = 1 AND final_submit = 0` |

### Interview Metrics

| Field | Type | Description | Condition |
|-------|------|-------------|-----------|
| `number_exhausted` | integer | Numbers exhausted | `number_status = 0` |
| `successful_interview` | integer | Successful interviews | From `call_reports` where `talk_duration > 180` |
| `incomplete_interview` | integer | Incomplete interviews | `call_attempt > 0 AND call_received = 1 AND final_submit = 0` |
| `reject_interview` | integer | Rejected interviews | `call_attempt > 0 AND q_call_status = 7` |

---

## 4. Filter Combinations Guide

### Use Case 1: Daily Performance Monitoring
**Goal:** Monitor today's performance across all telecallers

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** All metrics for today only (status > 1, updated_at = today)

---

### Use Case 2: Weekly Performance Review
**Goal:** Review last week's performance

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?filter=week" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** Aggregated metrics for last 7 days

---

### Use Case 3: Individual Telecaller Performance
**Goal:** Check specific telecaller's performance

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** All-time performance for telecaller 150

---

### Use Case 4: Individual Telecaller - Today
**Goal:** Check what a specific telecaller did today

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** Today's performance for telecaller 150 only

---

### Use Case 5: AC Performance Today
**Goal:** Check today's performance for a specific AC

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?ac_code=121&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** Today's metrics for AC 121

---

### Use Case 6: Monthly Report (Custom Range)
**Goal:** Generate monthly performance report

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?start_date=2025-10-01&end_date=2025-10-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** October 2025 full month data

---

### Use Case 7: Telecaller Performance in Specific AC (Date Range)
**Goal:** Analyze how telecaller 150 performed in AC 121 during Oct 1-8

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&ac_code=121&start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** Highly targeted metrics with triple filtering

---

### Use Case 8: Day-by-Day Analysis (Last 30 Days)
**Goal:** See daily breakdown for last month

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?days=30" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** Array of 30 objects, one per day

---

### Use Case 9: Telecaller Daily Breakdown
**Goal:** See specific telecaller's daily performance

```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?teleform_user_id=150&days=7" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Returns:** Last 7 days breakdown for telecaller 150

---

## 5. Data Sources and Calculations

### Table: cati_survey_calling_interview

**Used For:**
- Main performance metrics
- Call status tracking
- Interview progress

**Key Fields:**
- `teleform_user_id` - Telecaller ID
- `ac_code` - Assembly Constituency
- `status` - Interview status (filtered: `status > 1`)
- `updated_at` - Unix timestamp (used for date filtering)
- `call_attempt` - Number of attempts
- `call_received` - Whether call was received (0/1)
- `call_ring_status` - Ringing status
- `call_not_ring` - Not ringing status
- `q_call_status` - Call status code
- `final_submit` - Interview completed (0/1)
- `number_status` - Number status

### Table: call_reports

**Used For:**
- Audio recordings
- Duration calculations
- Connected calls

**Key Fields:**
- `id` - Report ID (counted for `call_connected`)
- `ivr_duration` - IVR duration in seconds
- `talk_duration` - Talk duration in seconds (> 180 for `successful_interview`)
- `recordings` - JSON array with audio files
- `created_at` - Unix timestamp (for today's filter)

### Table: teleform_user

**Used For:**
- Telecaller information
- Name mapping

**Key Fields:**
- `teleform_user_id` - Unique telecaller ID
- `name` - Telecaller name

---

## 6. Troubleshooting

### Issue 1: Empty Response / No Data

**Possible Causes:**
1. No records with `status > 1` for the given filters
2. Date filter too restrictive
3. Telecaller ID or AC code doesn't exist

**Solution:**
- Try without filters first: `/api/cati/telecaller-performance`
- Check if data exists in database for the date range
- Verify telecaller ID and AC code are correct

---

### Issue 2: call_connected Always Shows Same Number

**Reason:**
`call_connected` is a **system-wide total** from `call_reports` table, not filtered by date or other parameters.

**SQL Query:**
```sql
SELECT COUNT(id) FROM call_reports
```

This is by design as per requirements.

---

### Issue 3: successful_interview Doesn't Match Other Metrics

**Reason:**
`successful_interview` comes from `call_reports` table (not `cati_survey_calling_interview`).

**SQL Query:**
```sql
SELECT COUNT(id) FROM call_reports 
WHERE talk_duration > 180 AND talk_duration IS NOT NULL
```

This is system-wide, not filtered by your date/AC/telecaller filters.

---

### Issue 4: Date Filter Not Working

**Check:**
1. Date format must be `YYYY-MM-DD`
2. Ensure `status > 1` records exist for that date
3. Filter uses `updated_at` (not `call_date`)

**Verify in Database:**
```sql
SELECT COUNT(*) 
FROM cati_survey_calling_interview 
WHERE status > 1 
  AND DATE(FROM_UNIXTIME(updated_at)) = '2025-10-08';
```

---

### Issue 5: 401 Unauthorized

**Causes:**
- JWT token expired (30-day expiry)
- Invalid token
- Token not included in header

**Solution:**
```bash
# Login first to get new token
curl -X POST "http://localhost:4001/api/auth/login" \
  -H "Content-Type: application/json" \
  --data '{"email":"admin@example.com","password":"yourpassword"}'

# Use the token from response
```

---

## Quick Reference Card

### Today's Performance (Most Common)
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Specific Telecaller Today
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### AC Performance Today
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?ac_code=121&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Week's Performance
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?filter=week" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Custom Date Range
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?start_date=2025-10-01&end_date=2025-10-08" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Day-wise Last 7 Days
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance/daywise?days=7" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Advanced Usage

### Combining Multiple Filters

You can combine up to **3 filters simultaneously:**

1. **Telecaller Filter** (`teleform_user_id`)
2. **AC Filter** (`ac_code`)
3. **Date Filter** (one of: `filter`, `date`, or `start_date/end_date`)

**Example: Triple Filter**
```bash
curl -X GET "http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=150&ac_code=121&filter=today" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

This gives you:
- ✅ Only telecaller 150's data
- ✅ Only from AC 121
- ✅ Only today's records
- ✅ Only where status > 1

---

## Performance Optimization Tips

1. **Use Quick Filters:** `filter=today` or `filter=week` are faster than date ranges
2. **Limit Data Range:** Use specific date ranges instead of fetching all data
3. **Filter by AC:** If analyzing specific AC, always include `ac_code` parameter
4. **Day-wise Limit:** Use `days` parameter to limit day-wise results (default 7 is optimal)

---

## Response Time Expectations

| Query Type | Expected Response Time |
|------------|----------------------|
| Today's data only | < 200ms |
| Week's data | < 500ms |
| Month's data (30 days) | < 1s |
| All time data | 1-3s |
| Day-wise (7 days) | < 800ms |
| Day-wise (30 days) | 1-2s |

---

## Integration Examples

### Frontend Integration (JavaScript/React)

```javascript
// Get today's performance
const getTodayPerformance = async () => {
  try {
    const response = await fetch(
      'http://localhost:4001/api/cati/telecaller-performance?filter=today',
      {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      }
    );
    const data = await response.json();
    console.log('Today Performance:', data.data);
  } catch (error) {
    console.error('Error:', error);
  }
};

// Get specific telecaller's week performance
const getTelecallerWeekPerformance = async (teleformUserId) => {
  try {
    const response = await fetch(
      `http://localhost:4001/api/cati/telecaller-performance?teleform_user_id=${teleformUserId}&filter=week`,
      {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      }
    );
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};

// Get day-wise breakdown
const getDayWisePerformance = async (days = 7) => {
  try {
    const response = await fetch(
      `http://localhost:4001/api/cati/telecaller-performance/daywise?days=${days}`,
      {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      }
    );
    const data = await response.json();
    return data.data; // Array of daily metrics
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};
```

### Python Integration

```python
import requests
from datetime import datetime, timedelta

BASE_URL = "http://localhost:4001"
TOKEN = "your_jwt_token_here"

headers = {
    "Authorization": f"Bearer {TOKEN}"
}

# Get today's performance
def get_today_performance():
    response = requests.get(
        f"{BASE_URL}/api/cati/telecaller-performance?filter=today",
        headers=headers
    )
    return response.json()

# Get performance for date range
def get_performance_range(start_date, end_date):
    params = {
        "start_date": start_date,
        "end_date": end_date
    }
    response = requests.get(
        f"{BASE_URL}/api/cati/telecaller-performance",
        headers=headers,
        params=params
    )
    return response.json()

# Get specific telecaller performance
def get_telecaller_performance(telecaller_id, filter_type="today"):
    params = {
        "teleform_user_id": telecaller_id,
        "filter": filter_type
    }
    response = requests.get(
        f"{BASE_URL}/api/cati/telecaller-performance",
        headers=headers,
        params=params
    )
    return response.json()

# Example usage
if __name__ == "__main__":
    # Today's data
    today_data = get_today_performance()
    print(f"Total Callers Today: {today_data['data']['total_callers']}")
    
    # Week's data for telecaller 150
    telecaller_data = get_telecaller_performance(150, "week")
    print(f"Telecaller 150 Week Dials: {telecaller_data['data']['number_of_dials']}")
```

---

## API Testing with Postman

### Setup Collection

1. **Create Environment:**
   - Variable: `baseUrl` = `http://localhost:4001`
   - Variable: `token` = Your JWT token

2. **Add Request Headers:**
   ```
   Authorization: Bearer {{token}}
   ```

3. **Create Requests:**

**Request 1: Today's Performance**
- Method: GET
- URL: `{{baseUrl}}/api/cati/telecaller-performance?filter=today`

**Request 2: Week's Performance**
- Method: GET
- URL: `{{baseUrl}}/api/cati/telecaller-performance?filter=week`

**Request 3: Custom Date Range**
- Method: GET
- URL: `{{baseUrl}}/api/cati/telecaller-performance?start_date=2025-10-01&end_date=2025-10-08`

**Request 4: Day-wise**
- Method: GET
- URL: `{{baseUrl}}/api/cati/telecaller-performance/daywise?days=7`

---

## Database Schema Reference

### cati_survey_calling_interview (Relevant Columns)

```sql
teleform_user_id       INT          -- Telecaller ID
ac_code                INT          -- Assembly Constituency
status                 TINYINT      -- Status (filter: > 1)
updated_at             INT          -- Unix timestamp (for date filtering)
call_attempt           INT          -- Number of attempts
call_received          INT          -- Call received (0/1)
call_ring_status       TINYINT      -- Ring status
call_not_ring          TINYINT      -- Not ring status
q_call_status          INT          -- Call status code
final_submit           TINYINT(1)   -- Interview completed
number_status          TINYINT      -- Number status
starttime              INT          -- Start time
endtime                INT          -- End time
form_duration_seconds  INT          -- Form duration
```

### call_reports (Relevant Columns)

```sql
id                     INT          -- Report ID
customer_number        VARCHAR      -- Phone number
ivr_duration           INT          -- IVR duration (seconds)
talk_duration          INT          -- Talk duration (seconds)
recordings             JSON         -- Audio files array
created_at             INT          -- Unix timestamp
ivr_start_time         INT          -- IVR start time
```

---

## Notes & Best Practices

### 1. Date Filtering
- ✅ Always uses `updated_at` field (Unix timestamp)
- ✅ Automatically adds `status > 1` condition
- ✅ Uses `FROM_UNIXTIME()` to convert Unix timestamp to date

### 2. call_connected Metric
- ⚠️ **System-wide total** from `call_reports` table
- ⚠️ **Not filtered** by date, AC, or telecaller
- ✅ Shows total calls in the system

### 3. successful_interview Metric
- ⚠️ **System-wide total** from `call_reports` table
- ⚠️ Counts where `talk_duration > 180` seconds
- ⚠️ **Not filtered** by your date/AC/telecaller parameters
- ✅ Shows all successful interviews in the system

### 4. Duration Format
- All duration fields return `HH:MM:SS` format
- Stored in database as seconds
- Automatically converted using `SEC_TO_TIME()` function

### 5. Filter Priority
When multiple date filters provided:
1. `filter` (today/week) - **Used first**
2. `date` - Used if no `filter`
3. `start_date/end_date` - Used if no `filter` or `date`

---

## Changelog

### Version 1.0.0 (October 8, 2025)

**Added:**
- ✅ Quick filters (`filter=today`, `filter=week`)
- ✅ Date filtering using `updated_at` field
- ✅ Automatic `status > 1` filtering
- ✅ `call_connected` metric from `call_reports`
- ✅ Updated `successful_interview` to use `call_reports` with `talk_duration > 180`
- ✅ AC code filtering
- ✅ Telecaller ID filtering
- ✅ Day-wise performance breakdown
- ✅ Comprehensive Swagger documentation

**Changed:**
- Date filtering now uses `updated_at` instead of `call_date`
- All date filters automatically include `status > 1` condition

---

## Support

**Swagger UI:** `http://localhost:4001/api-docs`

**Server Logs:** Check backend console for detailed error messages

**Database Verification:**
```sql
-- Check today's records
SELECT COUNT(*) 
FROM cati_survey_calling_interview 
WHERE status > 1 
  AND DATE(FROM_UNIXTIME(updated_at)) = CURDATE();

-- Check call_reports count
SELECT COUNT(id) FROM call_reports;

-- Check successful interviews
SELECT COUNT(id) FROM call_reports 
WHERE talk_duration > 180 AND talk_duration IS NOT NULL;
```

---

**Document Version:** 1.0  
**Last Updated:** October 8, 2025  
**API Endpoints:** 2 (Overall + Day-wise)  
**Total Metrics:** 26 fields

