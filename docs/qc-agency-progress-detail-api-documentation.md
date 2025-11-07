# QC Agency Progress Detail API Documentation

## Overview

The QC Agency Progress Detail API provides comprehensive functionality for managing and viewing interview details in the Quality Control (QC) system. This API allows QC agencies to view, filter, and manage interview data with various search criteria and filtering options.

## Base Information

- **Module**: `qc/agency`
- **Controller**: `QcAgencyProgressDetailController`
- **Service**: `QcAgencyProgressDetailService`
- **Repository**: `QcAgencyProgressDetailRepository`
- **Main Endpoint**: `/api/cati/ppm/qc/agency/progress/detail`

## API Endpoints

### 1. Main Endpoint
```
GET /api/cati/ppm/qc/agency/progress/detail
```

### 2. Filter Options Endpoint
```
GET /api/cati/ppm/qc/agency/progress/detail/filter-options
```

## Query Parameters

| Parameter | Type | Description | Example | Required |
|-----------|------|-------------|---------|----------|
| `server_id` | integer | Unique interview identifier | `301501` | No |
| `interview_date` | string | Interview date filter | `2025-06-14` | No |
| `ac_code` | integer | Assembly Constituency code | `71` | No |
| `interviewer_id` | string | Interviewer identifier | `1100` | No |
| `qc_date` | array | QC completion date filter | `["2025-06-14", "2025-06-15"]` | No |
| `qc_id` | integer | QC user identifier | `123` | No |
| `audio_qc_status` | array | Audio QC status filter | `[1, 2]` | No |
| `audio1_status` | array | Audio1 QC status filter | `[1, 2]` | No |
| `qc_scenario_color` | array | QC outcome color filter | `["blue", "red", "green"]` | No |
| `page` | integer | Page number for pagination | `1` | No |
| `pageSize` | integer | Number of records per page | `50` | No |
| `sortBy` | string | Field to sort by | `server_id` | No |
| `sortOrder` | string | Sort order (ASC/DESC) | `ASC` | No |

## Response Structure

### Main Response
```json
{
  "success": true,
  "data": {
    "pagination": {
      "current_page": 1,
      "per_page": 50,
      "total_count": 150,
      "total_pages": 3,
      "has_next": true,
      "has_previous": false
    },
    "filters_applied": {
      "server_id": null,
      "interview_date": null,
      "ac_code": null,
      "interviewer_id": null,
      "qc_date": null,
      "qc_id": null,
      "audio_qc_status": null,
      "audio1_status": null,
      "qc_scenario_color": null
    },
    "sorting": {
      "field": "server_id",
      "direction": "ASC"
    },
    "interviews": [
      {
        "server_id": 301501,
        "interview_date": "2025-06-14",
        "ac_code": 71,
        "ac_name": "Bihariganj",
        "district_name": "Madhepura",
        "pc_name": "Madhepura",
        "ps_code": "71_71",
        "ps_name": "71. Primary School, Rajani Milik, West Bhag",
        "interviewer_id": "1100",
        "supervisor_id": "811",
        "user_id": 123,
        "respondent_name": "John Doe",
        "gender": "Male",
        "age": 35,
        "mobile_no": "9876543210",
        "social_category": 1,
        "religion": 1,
        "audio_qc_complete_date": "2025-06-14",
        "audio_qc_status": "Pass",
        "audio_qc_id": "123",
        "audio1_status": "Pass",
        "tele_qc_complete_date": "2025-06-14",
        "tele_qc_status": "Pass",
        "tele_qc_id": "123",
        "qc_outcome": "Pass",
        "qc_scenario_color": "green",
        "outcome_color": "green",
        "edit_available": true,
        "audio_file_path": "/audio/interview_301501.mp3",
        "tele_qc_notes": "Good quality interview",
        "audio_qc_notes": "Clear audio quality",
        "gps_qc_status": "Pass",
        "broadcast_status": "Pass",
        "audio_1_quality": "Pass"
      }
    ]
  },
  "message": "QC Agency Progress Detail retrieved successfully"
}
```

### Filter Options Response
```json
{
  "success": true,
  "data": {
    "interview_dates": ["2025-06-14", "2025-06-13", "2025-06-12"],
    "ac_codes": [
      {
        "ac_code": 71,
        "ac_name": "Bihariganj"
      }
    ],
    "interviewer_ids": [
      {
        "interviewer_id": "1100",
        "interviewer_name": "Interviewer 1100"
      }
    ],
    "qc_dates": ["2025-06-14", "2025-06-13"],
    "qc_users": [
      {
        "qc_id": 123,
        "qc_name": "John QC User"
      }
    ],
    "audio_qc_status_options": [
      { "value": 1, "label": "Pass" },
      { "value": 2, "label": "Fail" },
      { "value": 3, "label": "Pending" },
      { "value": 0, "label": "NA" }
    ],
    "audio1_status_options": [
      { "value": 1, "label": "Pass" },
      { "value": 2, "label": "Fail" },
      { "value": 3, "label": "Pending" },
      { "value": 0, "label": "NA" }
    ],
    "qc_scenario_color_options": [
      { "value": "blue", "label": "Pending" },
      { "value": "red", "label": "Fail" },
      { "value": "green", "label": "Pass" },
      { "value": "amber", "label": "Amber" }
    ]
  },
  "message": "Filter options retrieved successfully"
}
```

## Field Descriptions

### Interview Object Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `server_id` | integer | Unique interview identifier | `301501` |
| `interview_date` | string | Date of interview | `"2025-06-14"` |
| `ac_code` | integer | Assembly Constituency code | `71` |
| `ac_name` | string | Assembly Constituency name | `"Bihariganj"` |
| `district_name` | string | District name | `"Madhepura"` |
| `pc_name` | string | Parliamentary Constituency name | `"Madhepura"` |
| `ps_code` | string | Polling Station code | `"71_71"` |
| `ps_name` | string | Polling Station name | `"71. Primary School, Rajani Milik, West Bhag"` |
| `interviewer_id` | string | Interviewer identifier | `"1100"` |
| `supervisor_id` | string | Supervisor identifier | `"811"` |
| `user_id` | integer | Enumerator user ID | `123` |
| `respondent_name` | string | Respondent name | `"John Doe"` |
| `gender` | string | Gender | `"Male"`, `"Female"`, `"Other"` |
| `age` | integer | Respondent age | `35` |
| `mobile_no` | string | Mobile number | `"9876543210"` |
| `social_category` | integer | Social category | `1` |
| `religion` | integer | Religion | `1` |
| `audio_qc_complete_date` | string | Audio QC completion date | `"2025-06-14"` |
| `audio_qc_status` | string | Audio QC status | `"Pass"`, `"Fail"`, `"Pending"`, `"NA"` |
| `audio_qc_id` | string | Audio QC user ID | `"123"` |
| `audio1_status` | string | Audio1 QC status | `"Pass"`, `"Fail"`, `"Pending"`, `"NA"` |
| `tele_qc_complete_date` | string | Tele QC completion date | `"2025-06-14"` |
| `tele_qc_status` | string | Tele QC status | `"Pass"`, `"Fail"`, `"Pending"`, `"NA"` |
| `tele_qc_id` | string | Tele QC user ID | `"123"` |
| `qc_outcome` | string | QC outcome | `"Pass"`, `"Fail"`, `"Pending"` |
| `qc_scenario_color` | string | QC scenario color | `"green"`, `"red"`, `"blue"`, `"amber"` |
| `outcome_color` | string | Outcome color | `"green"`, `"red"`, `"blue"`, `"amber"` |
| `edit_available` | boolean | Whether edit is available | `true`, `false` |
| `audio_file_path` | string | Path to audio file | `"/audio/interview_301501.mp3"` |
| `tele_qc_notes` | string | Tele QC notes | `"Good quality interview"` |
| `audio_qc_notes` | string | Audio QC notes | `"Clear audio quality"` |
| `gps_qc_status` | string | GPS QC status | `"Pass"`, `"Fail"`, `"Pending"`, `"NA"` |
| `broadcast_status` | string | Broadcast status | `"Pass"`, `"Fail"`, `"Pending"`, `"NA"` |
| `audio_1_quality` | string | Audio 1 quality | `"Pass"`, `"Fail"`, `"Pending"`, `"NA"` |

## Status Mappings

### QC Status Options
- `1` = Pass
- `2` = Fail
- `3` = Pending
- `0` = NA

### QC Scenario Color Options
- `blue` = Pending
- `red` = Fail
- `green` = Pass
- `amber` = Amber

### Gender Options
- `1` = Male
- `2` = Female
- `3` = Other

## Business Logic

### 1. Agency Access Control
```typescript
// Only show interviews assigned to QC users from the same agency
const qcUserIds = await this.getQcUserIds(agencyId);
if (qcUserIds.length === 0) {
  return { interviews: [], totalCount: 0 };
}
```

### 2. QC Assignment Logic
```sql
-- Only show interviews assigned to tele or audio QC
WHERE (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
AND (i.tele_qc_id IN (qcUserIds) OR i.audio_qc_id IN (qcUserIds))
```

### 3. Status Mapping
```typescript
private mapQcStatus(status: number): string {
  const statusMap: { [key: number]: string } = {
    1: 'Pass',
    2: 'Fail',
    3: 'Pending',
    0: 'NA'
  };
  return statusMap[status] || 'Unknown';
}
```

## Database Queries

### Main Progress Detail Query
```sql
SELECT 
  i.server_id,
  i.interview_date,
  i.ac_code,
  ma.ac_name,
  ma.district_name,
  ma.pc_name,
  i.ps_code,
  mps.polling_station_name as ps_name,
  i.interviewer_id,
  i.supervisor_id,
  i.user_id,
  i.respondent_name,
  i.gender,
  i.age,
  i.mobile_no,
  i.social_category,
  i.religion,
  i.audio_qc_complete_date,
  i.audio_qc_status,
  i.audio_qc_id,
  i.audio1_status,
  i.tele_qc_complete_date,
  i.tele_qc_status,
  i.tele_qc_id,
  i.qc_scenario_color,
  i.outcome_color,
  i.audio_file_path,
  i.tele_qc_notes,
  i.audio_qc_notes,
  i.gps_qc_status,
  i.broadcast_status,
  i.audio_1_quality,
  i.agency_id,
  i.tele_qc,
  i.audio_qc
FROM interview i
LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
WHERE (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
AND (i.tele_qc_id IN (qcUserIds) OR i.audio_qc_id IN (qcUserIds))
-- Additional filters applied based on request parameters
ORDER BY i.server_id ASC
LIMIT pageSize OFFSET offset
```

### QC User IDs Query
```sql
SELECT qc_id 
FROM qc_user 
WHERE agency_id = ? 
AND (tele = 1 OR audio = 1)
```

### Filter Options Queries
```sql
-- Interview Dates
SELECT DISTINCT i.interview_date
FROM interview i
INNER JOIN qc_user qu ON (i.tele_qc_id = qu.qc_id OR i.audio_qc_id = qu.qc_id)
WHERE qu.agency_id = ?
AND (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
AND i.interview_date IS NOT NULL
ORDER BY i.interview_date DESC

-- AC Codes
SELECT DISTINCT i.ac_code, ma.ac_name
FROM interview i
INNER JOIN master_ac ma ON i.ac_code = ma.ac_code
INNER JOIN qc_user qu ON (i.tele_qc_id = qu.qc_id OR i.audio_qc_id = qu.qc_id)
WHERE qu.agency_id = ?
AND (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
ORDER BY i.ac_code ASC

-- Interviewer IDs
SELECT DISTINCT i.interviewer_id, 
       CONCAT('Interviewer ', i.interviewer_id) as interviewer_name
FROM interview i
INNER JOIN qc_user qu ON (i.tele_qc_id = qu.qc_id OR i.audio_qc_id = qu.qc_id)
WHERE qu.agency_id = ?
AND (i.tele_qc IN (1,2) OR i.audio_qc IN (1,2))
AND i.interviewer_id IS NOT NULL
AND i.interviewer_id != ''
ORDER BY i.interviewer_id ASC
```

## Error Handling

### 1. Validation Errors
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "server_id": ["Server ID must be an integer"],
    "interview_date": ["Interview date format is invalid"]
  },
  "statusCode": 400
}
```

### 2. Access Denied
```json
{
  "success": false,
  "message": "Access denied. You don't have permission to view this data.",
  "statusCode": 403
}
```

### 3. No Data Found
```json
{
  "success": true,
  "data": {
    "pagination": {
      "current_page": 1,
      "per_page": 50,
      "total_count": 0,
      "total_pages": 0,
      "has_next": false,
      "has_previous": false
    },
    "interviews": []
  },
  "message": "QC Agency Progress Detail retrieved successfully"
}
```

## Usage Examples

### 1. Get All Interviews
```bash
curl -X GET "https://api.example.com/api/cati/ppm/qc/agency/progress/detail" \
  -H "Authorization: Bearer {token}"
```

### 2. Filter by Server ID
```bash
curl -X GET "https://api.example.com/api/cati/ppm/qc/agency/progress/detail?server_id=301501" \
  -H "Authorization: Bearer {token}"
```

### 3. Filter by Date Range
```bash
curl -X GET "https://api.example.com/api/cati/ppm/qc/agency/progress/detail?interview_date=2025-06-14&qc_date=2025-06-14" \
  -H "Authorization: Bearer {token}"
```

### 4. Complex Filter
```bash
curl -X GET "https://api.example.com/api/cati/ppm/qc/agency/progress/detail?ac_code=71&interviewer_id=1100&audio_qc_status[]=1&audio_qc_status[]=2&qc_scenario_color[]=blue&qc_scenario_color[]=red" \
  -H "Authorization: Bearer {token}"
```

### 5. Get Filter Options
```bash
curl -X GET "https://api.example.com/api/cati/ppm/qc/agency/progress/detail/filter-options" \
  -H "Authorization: Bearer {token}"
```

### 6. Get Filter Options for Specific AC
```bash
curl -X GET "https://api.example.com/api/cati/ppm/qc/agency/progress/detail/filter-options?ac_code=71" \
  -H "Authorization: Bearer {token}"
```

## Performance Considerations

1. **Pagination**: Limited to 50 records per page by default, maximum 100
2. **Indexing**: Database indexes on frequently filtered fields
3. **Caching**: QC user lists and AC lists are cached
4. **Query Optimization**: Uses specific WHERE clauses to limit results
5. **Agency Filtering**: Early filtering by agency to reduce dataset

## Security

1. **Agency Isolation**: Users can only see data from their assigned agency
2. **QC Assignment**: Only shows interviews assigned to the user's QC team
3. **Input Validation**: All parameters are validated before processing
4. **SQL Injection Prevention**: Uses parameterized queries
5. **Authentication**: JWT token required for all endpoints

## Dependencies

- **Express.js**: Web framework
- **TypeScript**: Type safety
- **Class Validator**: Input validation
- **Class Transformer**: Data transformation
- **MySQL**: Database
- **JWT**: Authentication

## File Structure

```
src/
├── controllers/
│   └── qc-agency-progress-detail.controller.ts
├── services/
│   └── qc-agency-progress-detail.service.ts
├── repositories/
│   └── qc-agency-progress-detail.repository.ts
├── dto/
│   └── qc-agency-progress-detail.dto.ts
├── interfaces/
│   └── qc-agency-progress-detail.interfaces.ts
└── routes/
    └── qc-agency-progress-detail.routes.ts
```

## Conclusion

The QC Agency Progress Detail API provides a comprehensive solution for managing and viewing interview details in the Quality Control system. With its well-structured architecture, comprehensive error handling, and extensive documentation, it serves as a robust foundation for QC agency data management functionality.

The API's design follows best practices for scalability, maintainability, and security, making it suitable for production environments and future enhancements.
