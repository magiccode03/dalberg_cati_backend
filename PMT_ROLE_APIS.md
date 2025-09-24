# PMT Role APIs Documentation

## Overview
This document provides comprehensive API documentation for the **PMT (Project Management Team)** role in the ConvergentView Portal Backend. These APIs are **PRIMARY USED IN PMT DASHBOARD** and provide essential survey analytics and progress tracking functionality.

**Note:** These analytics APIs are designed to be role-agnostic and can be used by any role (PMT, Admin, Super Admin), but are primarily optimized for PMT dashboard requirements.

## Base URL
```
http://localhost:4001
```

## Authentication
All PMT APIs require authentication using JWT Bearer tokens:
```
Authorization: Bearer <your-jwt-token>
```

## Database Information
- **Database Name**: `fd_convergentview_bh_r2_poll202504`
- **Primary Tables**: `survey_setting`, `interview`
- **Connection**: Analytics MySQL database

---

## 📊 PMT Dashboard APIs

### 1. Dashboard Overview
**Endpoint:** `GET /api/dashboard/overview`

**Description:** Get comprehensive dashboard overview statistics (PRIMARY USED IN PMT DASHBOARD)

**Request:**
```bash
curl -X 'GET' \
  'http://localhost:4001/api/dashboard/overview' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "survey_start_date": "2025-04-05",
    "survey_end_date": "2025-09-24",
    "total_no_of_days": 172,
    "total_sample_to_be_achieved": 12000,
    "total_interviews_conducted": 105772,
    "total_valid_interviews": 50025,
    "balance_sample_to_be_achieved": -38025,
    "interviewers_on_field": 657,
    "total_rejections": 55747
  },
  "message": "Dashboard overview retrieved successfully",
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "error": {
    "message": "Internal server error",
    "statusCode": 500
  },
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

### 2. Status Breakdown
**Endpoint:** `GET /api/dashboard/status-breakdown`

**Description:** Get interview status breakdown and rejection reasons (PRIMARY USED IN PMT DASHBOARD)

**Request:**
```bash
curl -X 'GET' \
  'http://localhost:4001/api/dashboard/status-breakdown' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "gps_check_pending": 0,
    "under_qc": 0,
    "due_to_auto_checks": 6020,
    "due_to_tbc": 0,
    "due_to_gps_checks": 0,
    "interviews_without_phone": 0
  },
  "message": "Status breakdown retrieved successfully",
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

### 3. Assembly Constituency Progress
**Endpoint:** `GET /api/dashboard/ac-progress`

**Description:** Get Assembly Constituency progress statistics (PRIMARY USED IN PMT DASHBOARD)

**Query Parameters:**
- `min_sample_per_ac` (optional): Minimum sample per AC to consider as started (default: 10)
- `ac_sample` (optional): Target sample per AC to consider as completed (default: 150)

**Request:**
```bash
curl -X 'GET' \
  'http://localhost:4001/api/dashboard/ac-progress?min_sample_per_ac=10&ac_sample=150' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "acs_yet_to_start": 9,
    "acs_in_progress": 178,
    "acs_completed": 56,
    "min_sample_per_ac": 10,
    "ac_sample": 150
  },
  "message": "AC progress retrieved successfully",
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

### 4. Polling Stations Progress
**Endpoint:** `GET /api/dashboard/polling-stations`

**Description:** Get polling stations progress and completion status (PRIMARY USED IN PMT DASHBOARD)

**Query Parameters:**
- `ps_sample` (optional): Target sample per polling station (default: 15)

**Request:**
```bash
curl -X 'GET' \
  'http://localhost:4001/api/dashboard/polling-stations?ps_sample=15' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "total_polling_stations_sampled": 520,
    "polling_stations_yet_to_start": -4154,
    "polling_stations_in_progress": 3806,
    "polling_stations_completed": 4674,
    "ps_sample": 15
  },
  "message": "Polling stations progress retrieved successfully",
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

### 5. Survey Dates
**Endpoint:** `GET /api/dashboard/survey-dates`

**Description:** Get survey start and end dates with total days calculation (PRIMARY USED IN PMT DASHBOARD)

**Request:**
```bash
curl -X 'GET' \
  'http://localhost:4001/api/dashboard/survey-dates' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "survey_start_date": "2025-04-05",
    "survey_end_date": "2025-09-24",
    "total_no_of_days": 172
  },
  "message": "Survey dates retrieved successfully",
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

### 6. Sample Statistics
**Endpoint:** `GET /api/dashboard/sample-statistics`

**Description:** Get sample statistics including targets and achievements (PRIMARY USED IN PMT DASHBOARD)

**Request:**
```bash
curl -X 'GET' \
  'http://localhost:4001/api/dashboard/sample-statistics' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN_HERE'
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "total_sample_to_be_achieved": 12000,
    "total_interviews_conducted": 105772,
    "total_valid_interviews": 50025,
    "balance_sample_to_be_achieved": -38025
  },
  "message": "Sample statistics retrieved successfully",
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

---

## 📋 Data Field Descriptions

### Dashboard Overview Fields
- **survey_start_date**: Start date of the survey period
- **survey_end_date**: End date of the survey period
- **total_no_of_days**: Total number of days in the survey period
- **total_sample_to_be_achieved**: Target total sample size
- **total_interviews_conducted**: Total number of interviews conducted
- **total_valid_interviews**: Number of valid (status = 10) interviews
- **balance_sample_to_be_achieved**: Remaining sample to be achieved
- **interviewers_on_field**: Number of active interviewers
- **total_rejections**: Total number of rejected interviews

### Status Breakdown Fields
- **gps_check_pending**: Interviews pending GPS verification (status = 30)
- **under_qc**: Interviews under quality control (status = 40)
- **due_to_auto_checks**: Rejections due to auto checks (status = 20, reason IN 21,22)
- **due_to_tbc**: Rejections due to TBC (status = 20, reason IN 31,32,33,34,35)
- **due_to_gps_checks**: Rejections due to GPS checks (status = 20, reason IN 26,27)
- **interviews_without_phone**: Interviews without phone numbers (status = 20)

### AC Progress Fields
- **acs_yet_to_start**: Assembly Constituencies with less than minimum sample
- **acs_in_progress**: Assembly Constituencies between minimum and target sample
- **acs_completed**: Assembly Constituencies with target sample or more
- **min_sample_per_ac**: Minimum sample per AC to consider as started
- **ac_sample**: Target sample per AC to consider as completed

### Polling Stations Fields
- **total_polling_stations_sampled**: Total unique polling stations sampled
- **polling_stations_yet_to_start**: Polling stations not yet started
- **polling_stations_in_progress**: Polling stations in progress
- **polling_stations_completed**: Polling stations completed
- **ps_sample**: Target sample per polling station

---

## 🔍 SQL Queries Behind APIs

### Survey Dates
```sql
-- Start Date
SELECT survey_start_date FROM survey_setting LIMIT 1;

-- End Date
SELECT survey_end_date FROM survey_setting LIMIT 1;

-- Total Days (calculated in application)
DATEDIFF(survey_end_date, survey_start_date)
```

### Sample Statistics
```sql
-- Total Sample Target
SELECT SUM(ac_sample) AS total_sample_to_be_achieved FROM survey_setting;

-- Total Interviews Conducted
SELECT COUNT(*) AS total_interviews_conducted FROM interview WHERE status != 0;

-- Total Valid Interviews
SELECT COUNT(*) AS total_valid_interviews FROM interview WHERE status = 10;

-- Balance Sample (calculated in application)
(SELECT SUM(ac_sample) FROM survey_setting) - (SELECT COUNT(*) FROM interview WHERE status = 10)
```

### Status Breakdown
```sql
-- GPS Check Pending
SELECT COUNT(*) AS gps_check_pending FROM interview WHERE status = 30;

-- Under QC
SELECT COUNT(*) AS under_qc FROM interview WHERE status = 40;

-- Due to Auto Checks
SELECT COUNT(*) AS due_to_auto_checks FROM interview WHERE status = 20 AND status_reason_reject IN (21,22);

-- Due to TBC
SELECT COUNT(*) AS due_to_tbc FROM interview WHERE status = 20 AND status_reason_reject IN (31,32,33,34,35);

-- Due to GPS Checks
SELECT COUNT(*) AS due_to_gps_checks FROM interview WHERE status = 20 AND status_reason_reject IN (26,27);

-- Without Phone Numbers
SELECT COUNT(*) AS interviews_without_phone FROM interview WHERE (mobile_no = '' OR mobile_no IS NULL) AND status = 20;
```

### AC Progress
```sql
-- ACs Yet to Start
SELECT COUNT(*) AS acs_yet_to_start FROM (
  SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) < :min_sample_per_ac
) t;

-- ACs In Progress
SELECT COUNT(*) AS acs_in_progress FROM (
  SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) >= :min_sample_per_ac AND COUNT(*) < :ac_sample
) t;

-- ACs Completed
SELECT COUNT(*) AS acs_completed FROM (
  SELECT ac_code, COUNT(*) AS c FROM interview WHERE status = 10 GROUP BY ac_code HAVING COUNT(*) >= :ac_sample
) t;
```

### Polling Stations
```sql
-- Total Polling Stations Sampled
SELECT COUNT(DISTINCT CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,''))) AS total_polling_stations_sampled 
FROM interview WHERE status != 0;

-- Polling Stations In Progress
SELECT COUNT(DISTINCT CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,''))) AS polling_stations_in_progress 
FROM interview WHERE status = 10 
GROUP BY CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,'')) 
HAVING COUNT(*) < :ps_sample;

-- Polling Stations Completed
SELECT COUNT(DISTINCT CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,''))) AS polling_stations_completed 
FROM interview WHERE status = 10 
GROUP BY CONCAT(IFNULL(district_code,''),'_',IFNULL(ac_code,''),'_',IFNULL(ps_code,'')) 
HAVING COUNT(*) >= :ps_sample;
```

---

## 🚨 Error Handling

### Common Error Responses

#### 401 Unauthorized
```json
{
  "success": false,
  "error": {
    "message": "Authentication required",
    "statusCode": 401
  },
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

#### 500 Internal Server Error
```json
{
  "success": false,
  "error": {
    "message": "Internal server error",
    "statusCode": 500
  },
  "timestamp": "2025-09-24T08:30:00.000Z"
}
```

---

## 🎯 PMT Role Specific Features

### Primary Use Cases
1. **Survey Progress Monitoring**: Track overall survey progress and completion rates
2. **Quality Control**: Monitor interview quality and rejection reasons
3. **Resource Management**: Track interviewer activity and field operations
4. **Geographic Analysis**: Monitor progress by Assembly Constituency and Polling Station
5. **Timeline Management**: Track survey dates and remaining time

### Key Metrics for PMT Dashboard
- **Completion Rate**: Valid interviews vs. target sample
- **Quality Metrics**: Rejection rates and reasons
- **Field Efficiency**: Interviewer productivity and coverage
- **Geographic Coverage**: AC and PS level progress
- **Timeline Tracking**: Days remaining and progress velocity

---

## 📱 Frontend Integration

### Dashboard Widgets
These APIs are designed to power various dashboard widgets:

1. **Overview Cards**: Survey dates, sample targets, completion rates
2. **Progress Charts**: AC and PS level progress visualization
3. **Status Indicators**: Quality control and rejection tracking
4. **Geographic Maps**: Regional progress visualization
5. **Timeline Views**: Survey period and milestone tracking

### Real-time Updates
Consider implementing:
- WebSocket connections for real-time data updates
- Polling mechanisms for periodic data refresh
- Caching strategies for improved performance

---

## 🔧 Development Notes

### Database Connection
- Uses analytics MySQL database: `fd_convergentview_bh_r2_poll202504`
- Connection pool managed by `src/database/analytics.ts`
- All queries use parameterized statements for security

### Performance Considerations
- Complex queries may require optimization for large datasets
- Consider implementing caching for frequently accessed data
- Monitor query performance and add indexes as needed

### Security
- All endpoints require authentication
- Role-based access control enforced
- SQL injection protection through parameterized queries

---

This documentation provides everything needed for PMT role users to understand and integrate with the survey analytics APIs. The APIs are specifically designed for **PRIMARY USE IN PMT DASHBOARD** and provide comprehensive survey management capabilities.
