# Progress Report API Documentation

## Overview
This API provides comprehensive progress reporting functionality for the PMT Dashboard, replicating the functionality of `/bh/poll202504/pmt/progress` with all search filters and report levels.

## Base URL
```
GET /api/progress
```

## Authentication
All endpoints require authentication via Bearer token in the Authorization header.

## Query Parameters

### Required Parameters
- `report_days` (required): Report period filter
  - `all` - All time data
  - `today` - Today's data only
  - `yesterday` - Yesterday's data only
  - `day before yesterday` - Day before yesterday
  - `last 3 days` - Last 3 days
  - `last 7 days` - Last 7 days
  - `last 15 days` - Last 15 days
  - `currentmonth` - Current month
  - `custom` - Custom date range

- `type` (required): Report type
  - `progress` - Progress report with detailed metrics
  - `quality` - Quality report with pass/fail metrics

- `level` (required): Report level
  - `ac` - Assembly Constituency level
  - `pc` - Parliamentary Constituency level
  - `polingstations` - Polling Station level
  - `interviewer` - Interviewer level

### Optional Parameters
- `ac_code` (required for `polingstations` and `interviewer` levels): AC code (string format)

## API Endpoints

### 1. AC Level Progress Report
```
GET /api/progress?report_days=all&type=progress&level=ac
```

**Response Structure:**
```json
[
  {
    "ac_code": "1",
    "ac_name": "Valmiki Nagar",
    "pc_name": "Valmiki Nagar",
    "target_sample": 300,
    "interviewer": 4,
    "pscovered": 24,
    "total_interview": 330,
    "invalid": 2,
    "reject_auto": 3,
    "count_after_termination_and_rejection": 325,
    "interview_gps_pending": 0,
    "interview_gps_reject": 0,
    "valid": 310,
    "failed": 14,
    "under_qc": 1,
    "female_per": 25.7,
    "without_phone_per": 28.5,
    "sc": 14.7,
    "sc_category_per": 4.5,
    "muslim": 22,
    "muslim_category_per": 66.9,
    "age_18_24_per": 14.8,
    "age_50_above_per": 28.9
  }
]
```

### 2. AC Level Quality Report
```
GET /api/progress?report_days=all&type=quality&level=ac
```

**Response Structure:**
```json
{
  "audioQCOptions_auto": {
    "1": "Survey Conversation can be heard",
    "2": "No Conversation",
    "3": "Irrelevant Conversation",
    "6": "Interviewer acting as respondent",
    "4": "Can hear the interviewer more than the respondent",
    "5": "The interviewer is asking questions mechanically"
  },
  "data": [
    {
      "ac_code": "101",
      "ac_name": "AC Name Example",
      "pc_name": "PC Name Example",
      "target_sample": 200,
      "interviewer": 10,
      "total_interview": 150,
      "valid": 120,
      "without_phone_per": 30,
      "assign_to_audioqc": 100,
      "under_qc": 60,
      "failed": 15,
      "reject_auto": 5,
      "reject_short": 3,
      "reject_duplicatephone": 2,
      "reject_qc_audio": 10,
      "reject_qc_audio_1": 2,
      "reject_qc_audio_2": 1,
      "reject_qc_audio_3": 3,
      "reject_qc_audio_6": 1,
      "reject_qc_audio_4": 2,
      "reject_qc_audio_5": 1,
      "reject_rta": 4
    }
  ]
}
```

### 3. PC Level Progress Report
```
GET /api/progress?report_days=all&type=progress&level=pc
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "constituencies": [
      {
        "sr_no": 1,
        "pc_code": 1,
        "pc_name": "Valmiki Nagar",
        "target_sample": 270,
        "interviewer": 15,
        "pscovered": 45,
        "total_interview": 311,
        "invalid": 25,
        "reject_auto": 20,
        "valid": 286,
        "reject": 5,
        "interview_in_qc": 12,
        "female_per": 48.2,
        "without_phone_per": 15.3,
        "sc_category_per": 18.5,
        "muslim_category_per": 22.0,
        "age_18_24_per": 25.4,
        "age_50_above_per": 18.7
      }
    ],
    "summary": {
      "total_target_sample": 2970,
      "total_interviewer": 165,
      "total_pscovered": 495,
      "total_interview": 3421,
      "total_invalid": 275,
      "total_reject_auto": 220,
      "total_valid": 3146,
      "total_reject": 55,
      "total_interview_in_qc": 132
    },
    "metadata": {
      "generated_at": "2025-01-27T10:30:00Z",
      "total_constituencies": 11,
      "report_days": "all",
      "report_type": "progress",
      "report_level": "pc"
    }
  },
  "message": "Progress report retrieved successfully"
}
```

### 4. PC Level Quality Report
```
GET /api/progress?report_days=all&type=quality&level=pc
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "constituencies": [
      {
        "sr_no": 1,
        "pc_code": 1,
        "pc_name": "Valmiki Nagar",
        "target_sample": 270,
        "interviewer": 15,
        "completed_interviews": 311,
        "pass_interviews": 286,
        "without_phone_per": 15.3,
        "sc_category_per": 18.5,
        "muslim_category_per": 22.0,
        "age_18_24_per": 25.4,
        "age_50_above_per": 18.7
      }
    ],
    "summary": {
      "total_target_sample": 2970,
      "total_interviewer": 165,
      "total_completed_interviews": 3421,
      "total_pass_interviews": 3146
    },
    "metadata": {
      "generated_at": "2025-01-27T10:30:00Z",
      "total_constituencies": 11,
      "report_days": "all",
      "report_type": "quality",
      "report_level": "pc"
    }
  },
  "message": "Progress report retrieved successfully"
}
```

### 5. Polling Station Level Progress Report
```
GET /api/progress?report_days=all&type=progress&level=polingstations&ac_code=1
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "constituencies": [
      {
        "sr_no": 1,
        "ps_code": "001",
        "ps_name": "PS 001 - Valmiki Nagar",
        "target_sample": 6,
        "interviewer": 1,
        "total_interview": 8,
        "invalid": 1,
        "reject_auto": 1,
        "valid": 7,
        "reject": 0,
        "interview_in_qc": 2,
        "female_per": 50.0,
        "without_phone_per": 12.5,
        "sc_category_per": 20.0,
        "muslim_category_per": 25.0,
        "age_18_24_per": 30.0,
        "age_50_above_per": 15.0
      }
    ],
    "summary": {
      "total_target_sample": 270,
      "total_interviewer": 15,
      "total_interview": 311,
      "total_invalid": 25,
      "total_reject_auto": 20,
      "total_valid": 286,
      "total_reject": 5,
      "total_interview_in_qc": 12
    },
    "metadata": {
      "generated_at": "2025-01-27T10:30:00Z",
      "total_polling_stations": 45,
      "report_days": "all",
      "report_type": "progress",
      "report_level": "polingstations",
      "ac_code": 1
    }
  },
  "message": "Progress report retrieved successfully"
}
```

### 6. Polling Station Level Quality Report
```
GET /api/progress?report_days=all&type=quality&level=polingstations&ac_code=1
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "constituencies": [
      {
        "sr_no": 1,
        "ps_code": "001",
        "ps_name": "PS 001 - Valmiki Nagar",
        "target_sample": 6,
        "interviewer": 1,
        "completed_interviews": 8,
        "pass_interviews": 7,
        "without_phone_per": 12.5,
        "sc_category_per": 20.0,
        "muslim_category_per": 25.0,
        "age_18_24_per": 30.0,
        "age_50_above_per": 15.0
      }
    ],
    "summary": {
      "total_target_sample": 270,
      "total_interviewer": 15,
      "total_completed_interviews": 311,
      "total_pass_interviews": 286
    },
    "metadata": {
      "generated_at": "2025-01-27T10:30:00Z",
      "total_polling_stations": 45,
      "report_days": "all",
      "report_type": "quality",
      "report_level": "polingstations",
      "ac_code": 1
    }
  },
  "message": "Progress report retrieved successfully"
}
```

### 7. Interviewer Level Progress Report
```
GET /api/progress?report_days=all&type=progress&level=interviewer&ac_code=1
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "constituencies": [
      {
        "sr_no": 1,
        "interviewer_id": "INT001",
        "no_of_ac": 1,
        "pscovered": 3,
        "total_interview": 20,
        "invalid": 2,
        "reject_auto": 1,
        "valid": 18,
        "reject": 1,
        "interview_in_qc": 3,
        "female_per": 45.0,
        "no_of_day": 5,
        "without_audio": 2,
        "average_per_day": 4.0,
        "min_achivement": 3,
        "max_achivement": 6,
        "without_phone_per": 10.0,
        "sc_category_per": 20.0,
        "muslim_category_per": 25.0,
        "age_18_24_per": 30.0,
        "age_50_above_per": 15.0,
        "rejection_per": 5.0
      }
    ],
    "summary": {
      "total_interviewer": 15,
      "total_pscovered": 45,
      "total_interview": 311,
      "total_invalid": 25,
      "total_reject_auto": 20,
      "total_valid": 286,
      "total_reject": 5,
      "total_interview_in_qc": 12
    },
    "metadata": {
      "generated_at": "2025-01-27T10:30:00Z",
      "total_interviewers": 15,
      "report_days": "all",
      "report_type": "progress",
      "report_level": "interviewer",
      "ac_code": 1
    }
  },
  "message": "Progress report retrieved successfully"
}
```

### 8. Interviewer Level Quality Report
```
GET /api/progress?report_days=all&type=quality&level=interviewer&ac_code=1
```

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "constituencies": [
      {
        "sr_no": 1,
        "interviewer_id": "INT001",
        "no_of_ac": 1,
        "completed_interviews": 20,
        "pass_interviews": 18,
        "without_phone_per": 10.0,
        "sc_category_per": 20.0,
        "muslim_category_per": 25.0,
        "age_18_24_per": 30.0,
        "age_50_above_per": 15.0
      }
    ],
    "summary": {
      "total_interviewer": 15,
      "total_completed_interviews": 311,
      "total_pass_interviews": 286
    },
    "metadata": {
      "generated_at": "2025-01-27T10:30:00Z",
      "total_interviewers": 15,
      "report_days": "all",
      "report_type": "quality",
      "report_level": "interviewer",
      "ac_code": 1
    }
  },
  "message": "Progress report retrieved successfully"
}
```

## Custom Date Range Example
```
GET /api/progress?report_days=custom&custom_date=2025-01-01&custom_date_end=2025-01-31&type=progress&level=ac
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Missing required parameters: report_days, type, level",
  "message": "Bad Request"
}
```

### 400 Bad Request (Missing AC Code)
```json
{
  "success": false,
  "error": "ac_code is required for polingstations and interviewer levels",
  "message": "Bad Request"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "Server Error"
}
```

## Database Schema

### Tables Used
- `master_ac` - Assembly Constituency master data
- `master_pc` - Parliamentary Constituency master data
- `master_polling_station` - Polling Station master data
- `interview` - Interview data with status and demographic information

### Key Fields
- `ac_code` - Assembly Constituency code
- `pc_code` - Parliamentary Constituency code
- `ps_code` - Polling Station code
- `interviewer_id` - Interviewer identifier
- `status` - Interview status (10,30,40,50,60,70,80 = valid; 20,25 = invalid)
- `gender` - 1 = Male, 2 = Female
- `age` - Age of respondent
- `social_category` - 1-1000 = SC, 1001-1200 = ST, 2001-2200 = General/OBC
- `religion` - 1 = Hindu, 2 = Muslim, 3 = Christian, 4+ = Others
- `mobile_no` - Phone number for quality checks
- `audio_file` - Audio file for quality checks

## Status Codes
- `10` - Valid interview
- `20` - Auto-rejected interview
- `25` - Manually rejected interview
- `30` - GPS check pending
- `40` - Under QC
- `50` - QC passed
- `60` - QC failed
- `70` - Under review
- `80` - Final approved

## Usage Examples

### Get today's AC progress
```bash
curl -X GET "http://localhost:4001/api/progress?report_days=today&type=progress&level=ac" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

### Get last 7 days interviewer quality report for AC 1
```bash
curl -X GET "http://localhost:4001/api/progress?report_days=l7&type=quality&level=interviewer&ac_code=1" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

### Get custom date range PC progress
```bash
curl -X GET "http://localhost:4001/api/progress?report_days=custom&custom_date=2025-01-01&custom_date_end=2025-01-31&type=progress&level=pc" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

## Notes
- All percentage calculations are rounded to 1 decimal place
- Date filters are applied to the `created_at` field in the interview table
- The API automatically handles different report levels and types
- Summary totals are calculated across all constituencies in the result set
- Serial numbers are automatically assigned to each constituency in the response
