# Reports Module Documentation

## Overview
The Reports Module is the **PRIMARY USED IN PMT DASHBOARD** and provides comprehensive performance and quality reports with detailed analytics for multiple levels (AC, PC, Polling Station, Interviewer). This module handles data access, business logic, and API endpoints for generating various types of reports.

## Module Structure

### 1. Reports Repository (`src/repositories/reports.repository.ts`)

**Purpose**: Data access layer for reports functionality based on comprehensive API documentation from `ac_progress_api.md`

#### Key Features
- **QC Audio Status Mapping**: Handles different audio quality control statuses
- **Multi-level Report Generation**: AC, PC, Polling Station, and Interviewer level reports
- **Performance & Quality Reports**: Both completion metrics and pass/fail analysis
- **Agency Filtering**: Supports agency-wise data filtering for non-PPM users
- **Dynamic Sample Sizing**: Retrieves sample sizes from `survey_setting` table

#### Database Tables Used
- `interview` - Main interview data table
- `master_ac` - Assembly Constituency master data
- `master_pc` - Parliamentary Constituency master data
- `master_polling_station` - Polling station master data
- `survey_setting` - Sample size configuration

#### Key Methods

##### `getPerformanceReport(filters: IPerformanceReportFilters): Promise<IPerformanceReport>`
- **Purpose**: Main entry point for performance reports
- **Parameters**: Report filters including level, type, date range, agency
- **Returns**: Comprehensive performance report with summary and data

##### `getProgressReport(filters: IPerformanceReportFilters, agencyFilter?: { condition: string; params: any[] }): Promise<IPerformanceReport>`
- **Purpose**: Generates progress reports with optional agency filtering
- **Logic**: Routes to appropriate report method based on level and type
- **Supports**: AC, PC, Polling Station, and Interviewer levels

##### `getACListForDropdown(...): Promise<Array<{ac_code: number, ac_name: string, acnameandcode: string}>>`
- **Purpose**: Provides AC list for dropdown selection
- **Features**: Agency filtering, all ACs regardless of interview data
- **Returns**: Formatted AC list with display names

#### QC Audio Status Constants
```typescript
private readonly QC_AUDIO_STATUS = {
  GENDER: 1,                    // Survey Conversation can be heard
  BLANK: 2,                     // No Conversation
  IRRELEVANT: 3,                // Irrelevant Conversation
  INTERVIEWER_MORE: 4,          // Can hear the interviewer more than the respondent
  CANNOT_HEAR_RESPONSE: 7,      // Cannot hear the response clearly
  DUPLICATE_AUDIO: 8            // Duplicate Audio
};
```

#### Report Level Methods

##### AC Level Reports
- `getACLevelProgressReport()` - Performance metrics for Assembly Constituencies
- `getACLevelQualityReport()` - Quality analysis for Assembly Constituencies

##### PC Level Reports
- `getPCLevelPerformanceReport()` - Performance metrics for Parliamentary Constituencies
- `getPCLevelQualityReport()` - Quality analysis for Parliamentary Constituencies

##### Polling Station Level Reports
- `getPollingStationLevelPerformanceReport()` - Performance metrics for polling stations
- `getPollingStationLevelQualityReport()` - Quality analysis for polling stations

##### Interviewer Level Reports
- `getInterviewerLevelPerformanceReport()` - Performance metrics for interviewers
- `getInterviewerLevelQualityReport()` - Quality analysis for interviewers

#### Summary Generation
- `getPerformanceReportSummary()` - Generates comprehensive summary statistics
- `getQualityReportSummary()` - Generates quality-focused summary statistics
- `calculateQualitySummaryFromResults()` - Calculates summary from individual results

---

### 2. Reports Service (`src/services/reports.service.ts`)

**Purpose**: Business logic layer for reports functionality

#### Key Features
- **Service Layer Pattern**: Implements business logic separation
- **Error Handling**: Comprehensive error handling and logging
- **Repository Integration**: Manages data access through repository layer

#### Key Methods

##### `getPerformanceReport(filters: IPerformanceReportFilters): Promise<IPerformanceReport>`
- **Purpose**: Business logic for performance reports
- **Features**: Logging, error handling, repository delegation
- **Returns**: Processed performance report data

##### `getProgressReport(filters: IPerformanceReportFilters, agencyFilter?: { condition: string; params: any[] }): Promise<IPerformanceReport>`
- **Purpose**: Business logic for progress reports
- **Features**: Agency filtering support, comprehensive logging
- **Returns**: Processed progress report data

##### `getACListForDropdown(...): Promise<IACDropdownItem[]>`
- **Purpose**: Business logic for AC dropdown data
- **Features**: Parameter validation, logging, error handling
- **Returns**: Formatted AC list for UI consumption

---

### 3. Reports Interfaces (`src/interfaces/reports.interfaces.ts`)

**Purpose**: Type definitions for reports functionality based on comprehensive API documentation

#### Key Interface Categories

##### Performance Report Row Interfaces
- `IACPerformanceReportRow` - AC level performance data structure
- `IPCPerformanceReportRow` - PC level performance data structure
- `IPollingStationPerformanceReportRow` - Polling station level performance data
- `IInterviewerPerformanceReportRow` - Interviewer level performance data

##### Quality Report Row Interfaces
- `IACQualityReportRow` - AC level quality data structure
- `IPCQualityReportRow` - PC level quality data structure
- `IPollingStationQualityReportRow` - Polling station level quality data
- `IInterviewerQualityReportRow` - Interviewer level quality data

##### Summary Interface
- `IPerformanceReportSummary` - Comprehensive summary statistics structure

##### Filter Interface
- `IPerformanceReportFilters` - Report filtering parameters

##### Service Interfaces
- `IReportsService` - Service layer contract
- `IReportsRepository` - Repository layer contract

##### Utility Interfaces
- `IACDropdownItem` - AC dropdown item structure
- `IPerformanceReport` - Main report response structure

#### Key Data Fields

##### Performance Metrics
- `total_interview` - Total interviews conducted
- `valid` - Valid interviews
- `invalid` - Invalid interviews
- `reject` - Rejected interviews
- `interview_in_qc` - Interviews under quality control
- `interview_gps_pending` - GPS pending interviews

##### Demographic Metrics
- `female_per` - Female percentage
- `without_phone_per` - Without phone percentage
- `sc_category_per` - SC category percentage
- `muslim_category_per` - Muslim category percentage
- `age_18_24_per` - Age 18-24 percentage
- `age_50_above_per` - Age 50+ percentage

##### Quality Control Metrics
- `audio_qc_status` - Audio QC status count
- `under_qc` - Under QC count
- `reject_qc_audio` - Audio QC rejections
- `reject_qc_gps` - GPS QC rejections

---

### 4. Reports Controller (`src/controllers/analytics/reports.controller.ts`)

**Purpose**: API endpoints for reports functionality with comprehensive Swagger documentation

#### Key Features
- **RESTful API Design**: Standard HTTP methods and status codes
- **Authentication**: JWT-based authentication with role-based access
- **Agency Filtering**: Automatic agency filtering for non-PPM users
- **Comprehensive Documentation**: Detailed Swagger/OpenAPI documentation
- **Error Handling**: Proper error responses and logging

#### API Endpoints

##### GET `/api/performance-report`
**Purpose**: Get comprehensive performance/quality reports

**Query Parameters**:
- `report_days` (required): Report period - `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): Report type - `performance`, `quality`
- `level` (required): Report level - `ac`, `pc`, `polingstation`, `interviewer`
- `custom_date` (optional): Start date for custom period (YYYY-MM-DD)
- `custom_date_end` (optional): End date for custom period (YYYY-MM-DD)
- `ac_code` (optional): AC code for filtering
- `agency_id` (optional): Agency ID for filtering

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "sc": 15.90,
      "muslim": 10.40,
      "ac": 1,
      "target_sample_ac": 100,
      "district": 1,
      "supervisor": 2,
      "interviewer": 5,
      "total_interview": 150,
      "valid": 120,
      "invalid": 10,
      "reject": 20,
      "interview_gps_pending": 5,
      "interview_in_qc": 8,
      "female_per": 45.2,
      "without_phone_per": 12.5,
      "sc_category_per": 18.3,
      "muslim_category_per": 22.1,
      "age_18_24_per": 25.8,
      "age_50_above_per": 15.4,
      "audio_qc_status": 45,
      "under_qc": 3
    },
    "data": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "pc_name": "Patna Sahib",
        "target_sample": 100,
        "interviewer": 5,
        "pscovered": 12,
        "total_interview": 150,
        "valid": 120,
        "invalid": 10,
        "reject": 20,
        "interview_gps_pending": 5,
        "interview_in_qc": 8,
        "female_per": 45.2,
        "without_phone_per": 12.5,
        "sc_category_per": 18.3,
        "muslim_category_per": 22.1,
        "age_18_24_per": 25.8,
        "age_50_above_per": 15.4,
        "audio_qc_status": 45,
        "under_qc": 3
      }
    ]
  },
  "message": "Performance report retrieved successfully"
}
```

##### GET `/api/performance-report/aclist`
**Purpose**: Get AC list for dropdown selection

**Query Parameters**:
- `report_days` (optional): Report period for filtering
- `custom_date` (optional): Start date for custom period
- `custom_date_end` (optional): End date for custom period

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "ac_code": 1,
      "ac_name": "Valmiki Nagar",
      "acnameandcode": "Valmiki Nagar (1)"
    }
  ],
  "message": "AC list retrieved successfully"
}
```

#### Authentication & Authorization
- **JWT Token Required**: All endpoints require valid JWT token
- **Role-based Access**: Different access levels based on user role
- **Agency Filtering**: Automatic filtering based on user's agency
- **PPM Users**: Can access all data regardless of agency

#### Error Handling
- **400 Bad Request**: Invalid parameters
- **401 Unauthorized**: Invalid or missing token
- **500 Internal Server Error**: Server-side errors

---

## SQL Queries

### AC Level Performance Report Query
```sql
SELECT 
  record_table.ac_code,
  record_table.ac_name,
  record_table.district_name,
  record_table.pc_name,
  record_table.sc,
  record_table.muslim,
  ${acSample} as target_sample,
  (SELECT count(DISTINCT(i2.interviewer_id)) as interviewer FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.interviewer_id IS NOT NULL and i2.interviewer_id != '' ${agencyFilterForSubqueries}) as interviewer,
  (SELECT count( DISTINCT( concat( i2.ac_code, i2.ps_code ) ) ) as pscovered FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code ${agencyFilterForSubqueries}) as pscovered,
  ( SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code ${agencyFilterForSubqueries}) as total_interview, 
  (SELECT count(i2.server_id) as invalid FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 0 ${agencyFilterForSubqueries}) as invalid,
  ( SELECT count(i2.server_id) as interview_gps_pending FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 30 ${agencyFilterForSubqueries}) as interview_gps_pending,
  ( SELECT count(i2.server_id) as interview_gps_completed FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 50 ${agencyFilterForSubqueries}) as interview_gps_completed,
  ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status= 40 ${agencyFilterForSubqueries}) as interview_in_qc,
  ( SELECT count(i2.server_id) as interview_in_reqc FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status= 70 ${agencyFilterForSubqueries}) as interview_in_reqc,
  ( SELECT count(i2.server_id) as interview_in_reqc_complete FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status= 80 ${agencyFilterForSubqueries}) as interview_in_reqc_complete,
  ( SELECT count(i2.server_id) as interview_in_qc_complete FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status= 60 ${agencyFilterForSubqueries}) as interview_in_qc_complete,
  ( SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and (i2.status = 10) ${agencyFilterForSubqueries}) as valid, 
  (SELECT count(i2.server_id) as reject FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 20 ${agencyFilterForSubqueries}) as reject, 
  (SELECT count(i2.server_id) as interview_gps_reject FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject IN (26,27)) ${agencyFilterForSubqueries}) as interview_gps_reject,
  (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24)) ${agencyFilterForSubqueries}) as reject_auto,
  (SELECT count(i2.server_id) as reject_without_system FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject NOT IN (21,22,50,24,26,27)) ${agencyFilterForSubqueries}) as reject_without_system,
  
  -- QC Level 1 metrics
  (SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions} AND i2.ac_code = record_table.ac_code And ( i2.tele_qc IN (1,2) OR i2.audio_qc IN (1,2)) ${agencyFilterForSubqueries}) as sent_for_1st_level,
  0 as sent_for_1st_level_passed,
  0 as '1st_level_passed_without_checking',
  0 as sent_for_1st_level_failed,
  0 as sent_for_1st_level_pending,
  
  -- QC Level 2 metrics
  (SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions} AND i2.ac_code = record_table.ac_code And ( i2.qc_recheck_tele IN (1,2) OR i2.qc_recheck_audio IN (1,2)) ${agencyFilterForSubqueries}) as sent_for_2nd_level,
  0 as sent_for_2nd_level_passed,
  0 as sent_for_2nd_level_failed,
  0 as sent_for_2nd_level_pending,
  
  -- Outcome colors (removed - columns don't exist in MySQL)
  0 as red, 
  0 as blue, 
  0 as amber, 
  0 as green, 
  
  -- Gender calculations
  ( SELECT count(i2.server_id) as interview_male FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.gender = 1 and i2.status IN (10,40,30,50,60,70,80) ${agencyFilterForSubqueries}) as interview_male,
  ( SELECT count(i2.server_id) as interview_female FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.gender = 2 and i2.status IN (10,40,30,50,60,70,80) ${agencyFilterForSubqueries}) as interview_female,
  
  -- Phone number calculations
  ( SELECT count(i2.server_id) as valid_with_qc FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) ${agencyFilterForSubqueries}) as valid_with_qc, 
  ( SELECT count(i2.server_id) as without_phone FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and (i2.mobile_no='' OR i2.mobile_no IS NULL) ${agencyFilterForSubqueries}) as without_phone, 
  
  -- Social category calculations
  ( SELECT count(i2.server_id) as sc_category FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and i2.social_category = 2 ${agencyFilterForSubqueries}) as sc_category, 
  ( SELECT count(i2.server_id) as muslim_category FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and i2.religion = 2 ${agencyFilterForSubqueries}) as muslim_category, 
  
  -- Age group calculations
  ( SELECT count(i2.server_id) as age_18_24 FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and i2.age between 18 and 24 ${agencyFilterForSubqueries}) as age_18_24, 
  ( SELECT count(i2.server_id) as age_50_above FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status IN (10,40,30,50,60,70,80) and i2.age >=50 ${agencyFilterForSubqueries}) as age_50_above,
  
  -- Calculated field: total_interview - (invalid + reject_auto)
  ( ( SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code ${agencyFilterForSubqueries}) - 
    ( (SELECT count(i2.server_id) as invalid FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 0 ${agencyFilterForSubqueries}) + 
      (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24)) ${agencyFilterForSubqueries}) 
    ) 
  ) as count_after_termination_and_rejection,
  
  -- Audio QC Status
  (SELECT count(i2.server_id) as audio_qc_status FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.audio_qc_status IS NOT NULL ${agencyFilterForSubqueries}) as audio_qc_status,
  (SELECT count(i2.server_id) as under_qc FROM interview i2 WHERE ${baseConditions} and i2.ac_code = record_table.ac_code and i2.audio_qc_status = 3 ${agencyFilterForSubqueries}) as under_qc
FROM ( 
  SELECT 
    i.ac_code, 
    ma.ac_name,
    ma.district_name,
    ma.pc_name,
    ma.sc,
    ma.muslim
  FROM interview i
  LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
  WHERE ${baseConditions} AND i.ac_code != 0 AND i.ac_code IN (SELECT ac_code FROM interview WHERE ${baseConditions})
  ${acFilter}
  ${agencyFilter}
  GROUP BY i.ac_code, ma.ac_name, ma.district_name, ma.pc_name, ma.sc, ma.muslim
  ORDER BY i.ac_code ASC 
) record_table
LEFT JOIN master_ac ma ON record_table.ac_code = ma.ac_code
GROUP BY record_table.ac_code, record_table.ac_name, record_table.district_name, record_table.pc_name, record_table.sc, record_table.muslim
ORDER BY record_table.ac_code
```

### PC Level Performance Report Query
```sql
SELECT 
  record_table.pc_code,
  record_table.pc_name,
  ${pcSample} as target_sample,
  (SELECT count(DISTINCT(i2.interviewer_id)) as interviewer FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.interviewer_id IS NOT NULL and i2.interviewer_id != '' ) as interviewer,
  (SELECT count( DISTINCT( concat( i2.district_code, i2.ac_code, i2.ps_code ) ) ) as pscovered FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code ) as pscovered,
  @total_interview := ( SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code ) as total_interview, 
  (SELECT count(i2.server_id) as invalid FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 0) as invalid,
  @interview_gps_pending := ( SELECT count(i2.server_id) as interview_gps_pending FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 30 ) as interview_gps_pending,
  @interview_gps_completed := ( SELECT count(i2.server_id) as interview_gps_completed FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 50 ) as interview_gps_completed,
  @interviews_in_qc := ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status= 40) as interview_in_qc,
  @interviews_in_qc_complete := ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status= 60) as interview_in_qc_complete,
  @interviews_in_reqc := ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status= 70) as interview_in_reqc,
  @interviews_in_reqc_complete := ( SELECT count(i2.server_id) as interview_in_qc FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status= 80) as interview_in_reqc_complete,
  @valid_interviews := ( SELECT count(i2.server_id) as valid FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and (i2.status = 10) ) as valid, 
  (SELECT count(i2.server_id) as reject FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 20 ) as reject, 
  (SELECT count(i2.server_id) as interview_gps_reject FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject IN (26,27))) as interview_gps_reject,
  (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24))) as reject_auto,
  (SELECT count(i2.server_id) as reject_without_system FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject NOT IN (21,22,50,24,26,27))) as reject_without_system,
  
  -- QC Level tracking
  (SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions} AND i2.pc_code = record_table.pc_code And ( i2.tele_qc IN (1,2) OR i2.audio_qc IN (1,2))) as sent_for_1st_level,
  0 as sent_for_1st_level_passed,
  0 as '1st_level_passed_without_checking',
  0 as sent_for_1st_level_failed,
  0 as sent_for_1st_level_pending,
  (SELECT count(i2.server_id) FROM interview i2 WHERE ${baseConditions} AND i2.pc_code = record_table.pc_code And ( i2.qc_recheck_tele IN (1,2) OR i2.qc_recheck_audio IN (1,2))) as sent_for_2nd_level,
  0 as sent_for_2nd_level_passed,
  0 as sent_for_2nd_level_failed,
  0 as sent_for_2nd_level_pending,
  
  -- Color coding (removed - columns don't exist in MySQL)
  0 as red, 
  0 as blue, 
  0 as amber, 
  0 as green, 
  
  -- Demographic calculations
  @male := ( SELECT count(i2.server_id) as interview_male FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.gender = 1 and i2.status IN (10,40,30,50,60,70,80)) as interview_male,
  @female := ( SELECT count(i2.server_id) as interview_female FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.gender = 2 and i2.status IN (10,40,30,50,60,70,80)) as interview_female,
  ROUND((@male * 100) / ((@interview_gps_pending+@interview_gps_completed+@valid_interviews+@interviews_in_qc+@interviews_in_reqc+@interviews_in_reqc_complete+@interviews_in_qc_complete)), 1) as male_per, 
  ROUND((@female * 100) / ((@interview_gps_pending+@interview_gps_completed+@valid_interviews+@interviews_in_qc+@interviews_in_reqc+@interviews_in_reqc_complete+@interviews_in_qc_complete)), 1) as female_per,
  @valid_interviews_with_qc := ( SELECT count(i2.server_id) as valid_with_qc FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80)) as valid_with_qc, 
  @without_phone := ( SELECT count(i2.server_id) as without_phone FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and (i2.mobile_no='' OR i2.mobile_no IS NULL) ) as without_phone, 
  ROUND(((@without_phone * 100) / @total_interview), 1) as without_phone_per,
  @sc_category := ( SELECT count(i2.server_id) as sc_category FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and i2.social_category = 2) as sc_category, 
  ROUND(((@sc_category * 100) / @valid_interviews_with_qc), 1) as sc_category_per,
  @muslim_category := ( SELECT count(i2.server_id) as muslim_category FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and i2.religion = 2) as muslim_category, 
  ROUND(((@muslim_category * 100) / @valid_interviews_with_qc), 1) as muslim_category_per,
  @age_18_24 := ( SELECT count(i2.server_id) as age_18_24 FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and i2.age between 18 and 24) as age_18_24, 
  ROUND(((@age_18_24 * 100) / @valid_interviews_with_qc), 1) as age_18_24_per,
  @age_50_above := ( SELECT count(i2.server_id) as age_50_above FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status IN (10,40,30,50,60,70,80) and i2.age >=50) as age_50_above, 
  ROUND(((@age_50_above * 100) / @valid_interviews_with_qc), 1) as age_50_above_per,
  
  -- Calculated field: total_interview - (invalid + reject_auto)
  (@total_interview - ((SELECT count(i2.server_id) as invalid FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 0) + (SELECT count(i2.server_id) as reject_auto FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.status = 20 and (i2.status_reason_reject IN (21,22,50,24))))) as count_after_termination_and_rejection,
  
  -- Audio QC Status
  (SELECT count(i2.server_id) as audio_qc_status FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.audio_qc_status IS NOT NULL) as audio_qc_status,
  (SELECT count(i2.server_id) as under_qc FROM interview i2 WHERE ${baseConditions} and i2.pc_code = record_table.pc_code and i2.audio_qc_status = 3) as under_qc
FROM ( 
  SELECT 
    i.pc_code, 
    mp.pc_name
  FROM interview i
  LEFT JOIN master_pc mp ON i.pc_code = mp.pc_code
  WHERE ${baseConditions} AND i.pc_code != 0 AND i.pc_code IN (SELECT pc_code FROM interview WHERE ${baseConditions})
  ${agencyFilter}
  GROUP BY i.pc_code, mp.pc_name
  ORDER BY i.pc_code ASC 
) record_table
LEFT JOIN master_pc mp ON record_table.pc_code = mp.pc_code
GROUP BY record_table.pc_code, record_table.pc_name
ORDER BY record_table.pc_code
```

### Performance Report Summary Query
```sql
SELECT 
  (SELECT sc from master_ac where ac_code=0 limit 1) as sc,
  (SELECT muslim from master_ac where ac_code=0 limit 1) as muslim,
  (SELECT count(ac_code) FROM master_ac WHERE ac_code IN (SELECT ac_code FROM interview WHERE ${baseConditions}${additionalFilters})) as ac,
  (SELECT count(DISTINCT(district_code)) FROM master_ac WHERE district_code IN (SELECT district_code FROM interview WHERE ${baseConditions}${additionalFilters})) as district,
  (SELECT count(DISTINCT(supervisor_id)) as supervisor FROM interview WHERE ${baseConditions}${additionalFilters}) as supervisor,
  (SELECT count(DISTINCT(interviewer_id)) as interviewer FROM interview WHERE ${baseConditions}${additionalFilters} and interviewer_id IS NOT NULL and interviewer_id != '') as interviewer,
  (SELECT count( DISTINCT( concat( ac_code, ps_code ) ) ) as pscovered FROM interview WHERE ${baseConditions}${additionalFilters}) as pscovered,
  (SELECT count(DISTINCT(interview_date)) as no_of_day FROM interview WHERE ${baseConditions}${additionalFilters} ) as no_of_day,
  (SELECT count(DISTINCT(ac_code)) as no_of_ac FROM interview WHERE ${baseConditions}${additionalFilters} ) as no_of_ac,
  ( SELECT count(server_id) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters}) as total_interview, 
  (SELECT count(server_id) as invalid FROM interview WHERE ${baseConditions}${additionalFilters} and status = 0) as invalid,
  (SELECT count(server_id) as reject_auto FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and (status_reason_reject IN (21,22,50,24))) as reject_auto,
  ( SELECT count(server_id) as interview_gps_pending FROM interview WHERE ${baseConditions}${additionalFilters} and status = 30 ) as interview_gps_pending,
  ( SELECT count(server_id) as interview_gps_completed FROM interview WHERE ${baseConditions}${additionalFilters} and status = 50 ) as interview_gps_completed,
  ( SELECT count(server_id) as interview_in_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status=40 ) as interview_in_qc, 
  ( SELECT count(server_id) as interview_in_qc_complete FROM interview WHERE ${baseConditions}${additionalFilters} and status=60 ) as interview_in_qc_complete, 
  ( SELECT count(server_id) as interview_in_reqc FROM interview WHERE ${baseConditions}${additionalFilters} and status=70 ) as interview_in_reqc,
  ( SELECT count(server_id) as interview_in_reqc_complete FROM interview WHERE ${baseConditions}${additionalFilters} and status=80 ) as interview_in_reqc_complete,
  0 as red,  
  0 as blue, 
  0 as amber, 
  0 as green, 
  ( SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10) ) as qc_valid, 
  ( SELECT count(server_id) as valid FROM interview WHERE ${baseConditions}${additionalFilters} and (status = 10  )) as valid, 
  ( SELECT count(server_id) as valid_with_qc FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80)) as valid_with_qc, 
  (SELECT count(server_id) as assign_to_qc FROM interview WHERE ${baseConditions}${additionalFilters} and ( qc IN (1,2))) as assign_to_qc,
  (SELECT count(server_id) as assign_to_teleqc FROM interview WHERE ${baseConditions}${additionalFilters} and (tele_qc IN (1,2))) as assign_to_teleqc,
  (SELECT count(server_id) as assign_to_audioqc FROM interview WHERE ${baseConditions}${additionalFilters} and (audio_qc IN (1,2))) as assign_to_audioqc, 
  (SELECT count(server_id) as qc_reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 ) as qc_reject, 
  (SELECT count(server_id) as interview_gps_reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 and (status_reason_reject IN (26,27))) as interview_gps_reject,
  (SELECT count(server_id) as reject_without_system FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 AND status_reason_reject NOT IN (21,22,50,24,24)) as reject_without_system, 
  (SELECT count(server_id) as reject FROM interview WHERE ${baseConditions}${additionalFilters} and status = 20 ) as reject, 
  ( SELECT count(server_id) as interview_male FROM interview WHERE ${baseConditions}${additionalFilters}  and gender = 1 and status IN (10,40,30,50,60,70,80)) as interview_male,
  ( SELECT count(server_id) as interview_female FROM interview WHERE ${baseConditions}${additionalFilters}  and gender = 2 and status IN (10,40,30,50,60,70,80)) as interview_female,
  ( SELECT count(server_id) as without_phone FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and (mobile_no='' OR mobile_no IS NULL)) as without_phone, 
  ( SELECT count(server_id) as sc_category FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and social_category = 2) as sc_category, 
  ( SELECT count(server_id) as muslim_category FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and religion = 2) as muslim_category, 
  ( SELECT count(server_id) as age_18_24 FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and age between 18 and 24) as age_18_24, 
  ( SELECT count(server_id) as age_50_above FROM interview WHERE ${baseConditions}${additionalFilters} and status IN (10,40,30,50,60,70,80) and age >=50) as age_50_above,
  ( SELECT count(server_id) as without_audio FROM interview WHERE ${baseConditions}${additionalFilters} and audio = 0) as without_audio,
  ( SELECT count(server_id) as without_audio_valid FROM interview WHERE ${baseConditions}${additionalFilters} and status = 10 and audio = 0) as without_audio_valid,
  (SELECT count(server_id) as audio_qc_status FROM interview WHERE ${baseConditions}${additionalFilters} and audio_qc_status IS NOT NULL) as audio_qc_status,
  (SELECT count(server_id) as under_qc FROM interview WHERE ${baseConditions}${additionalFilters} and audio_qc_status = 3) as under_qc,
  (SELECT MIN(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters} GROUP BY interview_date) daily_count) as min_achivement,
  (SELECT MAX(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions}${additionalFilters} GROUP BY interview_date) daily_count) as max_achivement
```

### Sample Size Configuration Query
```sql
SELECT 
  ac_sample,
  pollingstation_sample,
  enumerator_sample
FROM survey_setting 
WHERE id = 1
LIMIT 1
```

### AC List for Dropdown Query
```sql
SELECT 
  ac_code,
  ac_name,
  CONCAT(ac_name, ' (', ac_code, ')') as acnameandcode
FROM master_ac 
WHERE ac_code != 0 
${agencyFilter}
ORDER BY ac_code ASC
```

### Polling Station Level Performance Query
```sql
SELECT 
  i.ps_code as polling_station_no,
  mps.polling_station_name,
  i.ac_code,
  ma.ac_name,
  ${pollingStationSample} as target_sample,
  COUNT(DISTINCT i.interviewer_id) as interviewer,
  COUNT(*) as total_interview,
  COUNT(CASE WHEN i.status = 0 THEN 1 END) as invalid,
  COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END) as reject_auto,
  COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid,
  COUNT(CASE WHEN i.status = 20 THEN 1 END) as reject,
  COUNT(CASE WHEN i.status = 40 THEN 1 END) as interview_in_qc,
  COUNT(CASE WHEN i.status = 60 THEN 1 END) as interview_in_qc_complete,
  COUNT(CASE WHEN i.status = 70 THEN 1 END) as interview_in_reqc,
  COUNT(CASE WHEN i.status = 80 THEN 1 END) as interview_in_reqc_complete,
  ROUND((COUNT(CASE WHEN i.gender = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as female_per,
  ROUND((COUNT(CASE WHEN (i.mobile_no='' OR i.mobile_no IS NULL) AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as without_phone_per,
  ROUND((COUNT(CASE WHEN i.social_category = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as sc_category_per,
  ROUND((COUNT(CASE WHEN i.religion = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as muslim_category_per,
  ROUND((COUNT(CASE WHEN i.age BETWEEN 18 AND 24 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as age_18_24_per,
  ROUND((COUNT(CASE WHEN i.age >= 50 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as age_50_above_per,
  
  -- Calculated field: total_interview - (invalid + reject_auto)
  (COUNT(*) - (COUNT(CASE WHEN i.status = 0 THEN 1 END) + COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END))) as count_after_termination_and_rejection,
  
  -- Audio QC Status
  COUNT(CASE WHEN i.audio_qc_status IS NOT NULL THEN 1 END) as audio_qc_status,
  COUNT(CASE WHEN i.audio_qc_status = 3 THEN 1 END) as under_qc
FROM interview i
LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
WHERE ${baseConditions}${acFilter}
${agencyFilter}
GROUP BY i.ps_code, mps.polling_station_name, i.ac_code, ma.ac_name
ORDER BY i.ps_code
```

### Interviewer Level Performance Query
```sql
SELECT 
  i.interviewer_id,
  ${enumeratorSample} as target_sample,
  COUNT(DISTINCT i.ac_code) as no_of_ac,
  COUNT(DISTINCT CONCAT(i.ac_code, i.ps_code)) as pscovered,
  COUNT(*) as total_interview,
  COUNT(CASE WHEN i.status = 0 THEN 1 END) as invalid,
  COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END) as reject_auto,
  COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid,
  COUNT(CASE WHEN i.status = 20 THEN 1 END) as reject,
  COUNT(CASE WHEN i.status = 40 THEN 1 END) as interview_in_qc,
  COUNT(CASE WHEN i.status = 60 THEN 1 END) as interview_in_qc_complete,
  COUNT(CASE WHEN i.status = 70 THEN 1 END) as interview_in_reqc,
  COUNT(CASE WHEN i.status = 80 THEN 1 END) as interview_in_reqc_complete,
  ROUND((COUNT(CASE WHEN i.gender = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as female_per,
  COUNT(DISTINCT i.interview_date) as no_of_day,
  COUNT(CASE WHEN i.audio = 0 THEN 1 END) as without_audio,
  COUNT(CASE WHEN i.audio = 0 AND i.status = 10 THEN 1 END) as without_audio_valid,
  ROUND(COUNT(*) / NULLIF(COUNT(DISTINCT i.interview_date), 0), 1) as average_per_day,
  (SELECT MIN(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions} AND interviewer_id = i.interviewer_id${acFilter.replace('i.ac_code', 'ac_code')}${agencyFilter.replace('i.ac_code', 'ac_code')} GROUP BY interview_date) daily_count) as min_achivement,
  (SELECT MAX(daily_count.total_interview) FROM (SELECT interview_date, COUNT(*) as total_interview FROM interview WHERE ${baseConditions} AND interviewer_id = i.interviewer_id${acFilter.replace('i.ac_code', 'ac_code')}${agencyFilter.replace('i.ac_code', 'ac_code')} GROUP BY interview_date) daily_count) as max_achivement,
  ROUND((COUNT(CASE WHEN (i.mobile_no='' OR i.mobile_no IS NULL) AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as without_phone_per,
  ROUND((COUNT(CASE WHEN i.social_category = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as sc_category_per,
  ROUND((COUNT(CASE WHEN i.religion = 2 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as muslim_category_per,
  ROUND((COUNT(CASE WHEN i.age BETWEEN 18 AND 24 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as age_18_24_per,
  ROUND((COUNT(CASE WHEN i.age >= 50 AND i.status IN (10,40,30,50,60,70,80) THEN 1 END) * 100.0) / NULLIF(COUNT(CASE WHEN i.status IN (10,40,30,50,60,70,80) THEN 1 END), 0), 1) as age_50_above_per,
  ROUND(((COUNT(CASE WHEN i.status = 20 THEN 1 END) + COUNT(CASE WHEN i.status = 0 THEN 1 END)) * 100.0) / NULLIF(COUNT(*), 0), 1) as rejection_per,
  
  -- Calculated field: total_interview - (invalid + reject_auto)
  (COUNT(*) - (COUNT(CASE WHEN i.status = 0 THEN 1 END) + COUNT(CASE WHEN i.status = 20 AND i.status_reason_reject IN (21,22,50,24) THEN 1 END))) as count_after_termination_and_rejection,
  
  -- Audio QC Status
  COUNT(CASE WHEN i.audio_qc_status IS NOT NULL THEN 1 END) as audio_qc_status,
  COUNT(CASE WHEN i.audio_qc_status = 3 THEN 1 END) as under_qc
FROM interview i
WHERE ${baseConditions}${acFilter}
${agencyFilter}
GROUP BY i.interviewer_id
ORDER BY total_interview DESC
```

## Database Schema

### Main Tables

#### `interview` Table
Primary table containing interview data with fields:
- `server_id` - Unique interview identifier
- `ac_code` - Assembly Constituency code
- `pc_code` - Parliamentary Constituency code
- `ps_code` - Polling Station code
- `interviewer_id` - Interviewer identifier
- `status` - Interview status (0=invalid, 10=valid, 20=rejected, etc.)
- `gender` - Respondent gender
- `age` - Respondent age
- `social_category` - Social category
- `religion` - Religion
- `mobile_no` - Mobile number
- `audio_qc_status` - Audio QC status
- `qc_audio_status` - QC audio status
- `interview_date` - Interview date

#### `master_ac` Table
Assembly Constituency master data:
- `ac_code` - AC code
- `ac_name` - AC name
- `district_name` - District name
- `pc_name` - Parliamentary Constituency name
- `sc` - SC percentage
- `muslim` - Muslim percentage
- `agency_id` - Agency ID

#### `master_pc` Table
Parliamentary Constituency master data:
- `pc_code` - PC code
- `pc_name` - PC name

#### `master_polling_station` Table
Polling Station master data:
- `polling_station_no` - Polling station number
- `polling_station_name` - Polling station name

#### `survey_setting` Table
Survey configuration:
- `ac_sample` - AC sample size
- `pollingstation_sample` - Polling station sample size
- `enumerator_sample` - Enumerator sample size

---

## Business Logic

### Report Generation Flow
1. **Filter Validation**: Validate input parameters and date ranges
2. **Agency Filtering**: Apply agency-based filtering for non-PPM users
3. **Sample Size Retrieval**: Get sample sizes from survey settings
4. **Report Routing**: Route to appropriate report method based on level and type
5. **Data Aggregation**: Aggregate data from multiple tables
6. **Percentage Calculations**: Calculate demographic and performance percentages
7. **Summary Generation**: Generate comprehensive summary statistics
8. **Response Formatting**: Format response according to API specification

### Agency Filtering Logic
- **PPM Users** (role_id=3, role_name='ppm'): Can access all data
- **Non-PPM Users**: Data filtered by user's agency_id
- **Agency Filter**: Applied to main queries and subqueries
- **AC Filtering**: Uses `master_ac.agency_id` for filtering

### Sample Size Logic
- **AC Level**: Uses `ac_sample` from survey_setting
- **PC Level**: Uses `ac_sample` (same as AC)
- **Polling Station Level**: Uses `pollingstation_sample`
- **Interviewer Level**: Uses `enumerator_sample`
- **Dynamic Calculation**: Sample sizes multiplied by relevant counts

### Quality Control Logic
- **Audio QC Status**: Tracks audio quality control progress
- **QC Levels**: Supports 1st and 2nd level QC processes
- **Rejection Reasons**: Detailed rejection reason tracking
- **Status Mapping**: Maps various status codes to meaningful descriptions

---

## Usage Examples

### Performance Report - AC Level
```typescript
const filters: IPerformanceReportFilters = {
  report_days: 'all',
  type: 'performance',
  level: 'ac',
  agency_id: 1,
  is_ppm_user: false
};

const report = await reportsService.getPerformanceReport(filters);
```

### Quality Report - Polling Station Level
```typescript
const filters: IPerformanceReportFilters = {
  report_days: 'l7',
  type: 'quality',
  level: 'polingstation',
  ac_code: 1,
  agency_id: 1,
  is_ppm_user: false
};

const report = await reportsService.getPerformanceReport(filters);
```

### AC List for Dropdown
```typescript
const acList = await reportsService.getACListForDropdown(
  'all',
  undefined,
  undefined,
  1,
  false
);
```

---

## Error Handling

### Repository Level
- Database connection errors
- Query execution errors
- Data validation errors
- Graceful fallbacks for missing data

### Service Level
- Business logic validation
- Parameter validation
- Error logging and monitoring
- Service-specific error handling

### Controller Level
- HTTP status code management
- Request validation
- Authentication errors
- Response formatting errors

---

## Performance Considerations

### Database Optimization
- **Indexed Queries**: Proper indexing on frequently queried columns
- **Query Optimization**: Efficient SQL queries with proper JOINs
- **Connection Pooling**: Database connection pool management
- **Caching**: Potential for implementing caching strategies

### Memory Management
- **Result Pagination**: Large result sets handled efficiently
- **Memory Cleanup**: Proper cleanup of large data structures
- **Streaming**: Potential for streaming large datasets

### Scalability
- **Horizontal Scaling**: Service designed for horizontal scaling
- **Database Sharding**: Potential for database sharding
- **Load Balancing**: API endpoints designed for load balancing

---

## Security Considerations

### Authentication
- **JWT Tokens**: Secure token-based authentication
- **Token Validation**: Proper token validation and expiration
- **Role-based Access**: Role-based access control

### Data Security
- **SQL Injection Prevention**: Parameterized queries
- **Input Validation**: Comprehensive input validation
- **Agency Isolation**: Data isolation between agencies

### API Security
- **HTTPS**: Secure communication
- **Rate Limiting**: Potential for rate limiting
- **CORS**: Proper CORS configuration

---

## Future Enhancements

### Potential Improvements
1. **Caching Layer**: Implement Redis caching for frequently accessed data
2. **Real-time Updates**: WebSocket support for real-time report updates
3. **Export Functionality**: PDF/Excel export capabilities
4. **Advanced Filtering**: More sophisticated filtering options
5. **Dashboard Integration**: Real-time dashboard integration
6. **Performance Monitoring**: Advanced performance monitoring
7. **Data Visualization**: Enhanced data visualization capabilities

### Scalability Improvements
1. **Microservices**: Break down into smaller microservices
2. **Event-driven Architecture**: Implement event-driven patterns
3. **Message Queues**: Use message queues for heavy processing
4. **CDN Integration**: Content delivery network integration

---

## Conclusion

The Reports Module provides a comprehensive solution for generating performance and quality reports in the PMT Dashboard. With its well-structured architecture, comprehensive error handling, and extensive documentation, it serves as a robust foundation for data analytics and reporting functionality.

The module's design follows best practices for scalability, maintainability, and security, making it suitable for production environments and future enhancements.
