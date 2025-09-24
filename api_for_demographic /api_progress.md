---
description: Updated Node.js API for Progress Report functionality with correct URL structure
---

#  Progress Report API Specification

## Overview
This API replicates the functionality of `/bh/poll202504/pmt/progress` with all search filters and report levels using the correct URL structure.

## API Endpoints

### Base URL
```
GET /api/progress?report_days=all&type=progress&level=ac

## Search Filters (Query Parameters)

### 1. Report Days Filter
- `report_days`: `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `custom_date`: Start date (when report_days = 'custom')
- `custom_date_end`: End date (when report_days = 'custom')

### 2. Report Type Filter
- `type`: `progress`, `quality`

### 3. Report Level Filter
- `level`: `ac`, `pc`, `polingstations`, `interviewer`

### 4. AC Code Filter
- `ac_code`: AC code (required for polingstations, interviewer levels)

## API Endpoints

### 1. AC Level Performance Report
```
GET /api/progress?report_days=all&type=progress&level=ac
```

**Query Parameters:**
- `report_days` (required): `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): `progress`
- `level` (required): `ac`
- `custom_date` (optional): Start date for custom period
- `custom_date_end` (optional): End date for custom period

**SQL Query:**
```sql
SELECT 
    `ac_code`, 
    `ac_name`,
    `district_name`,
    `pc_name`,
    `sc`,
    `muslim`,
    270 as target_sample,
    (SELECT count(DISTINCT(`interviewer_id`)) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as interviewer,
    (SELECT count(DISTINCT(concat(`ac_code`, `ps_code`))) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as pscovered,
    (SELECT count(`server_id`) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as total_interview,
    (SELECT count(`server_id`) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code and `status` IN (20, 25)) as invalid,
    (SELECT count(`server_id`) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code and `status` = 20) as reject_auto,
    (SELECT count(`server_id`) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code and `status` IN (10, 30, 40, 50, 60, 70, 80)) as valid,
    (SELECT count(`server_id`) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code and `status` = 25) as reject,
    (SELECT count(`server_id`) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code and `status` IN (60, 70)) as interview_in_qc,
    (SELECT ROUND((count(CASE WHEN `gender` = 2 AND `status` IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(`server_id`)), 1) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as female_per,
    (SELECT ROUND((count(CASE WHEN (`mobile_no` = '' OR `mobile_no` IS NULL) AND `status` IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(`server_id`)), 1) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as without_phone_per,
    (SELECT ROUND((count(CASE WHEN `social_category` BETWEEN 1 AND 1000 AND `status` IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(`server_id`)), 1) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as sc_category_per,
    (SELECT ROUND((count(CASE WHEN `religion` = 2 AND `status` IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(`server_id`)), 1) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as muslim_category_per,
    (SELECT ROUND((count(CASE WHEN `age` BETWEEN 18 AND 24 AND `status` IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(`server_id`)), 1) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as age_18_24_per,
    (SELECT ROUND((count(CASE WHEN `age` >= 51 AND `status` IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / count(`server_id`)), 1) FROM `interview` WHERE {date_filter} and `ac_code` = record_table.ac_code) as age_50_above_per
FROM `master_ac` as record_table
WHERE `ac_code` != 0
ORDER BY `ac_code`
```

**JSON Response:**
```json
{
  "success": true,
  "data": {
    "constituencies": [
      {
        "sr_no": 1,
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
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
      "report_level": "ac"
    }
  }
}
```

### 2. AC Level Quality Report
```
GET /api/progress?report_days=all&type=quality&level=ac
```

**Query Parameters:**
- `report_days` (required): `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): `quality`
- `level` (required): `ac`

**JSON Response:**
```json
{
  "success": true,
  "data": {
    "constituencies": [
      {
        "sr_no": 1,
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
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
      "report_level": "ac"
    }
  }
}
```

### 3. PC Level Performance Report
```
GET /api/progress?report_days=all&type=progress&level=pc
```

**Query Parameters:**
- `report_days` (required): `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): `progress`
- `level` (required): `pc`

**JSON Response:**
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
  }
}
```

### 4. PC Level Quality Report
```
GET /api/progress?report_days=all&type=quality&level=pc
```

**Query Parameters:**
- `report_days` (required): `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): `quality`
- `level` (required): `pc`

**JSON Response:**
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
  }
}
```

### 5. Polling Station Level Performance Report
```
GET /api/progress?report_days=all&type=progress&level=polingstations&ac_code=1
```

**Query Parameters:**
- `report_days` (required): `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): `progress`
- `level` (required): `polingstations`
- `ac_code` (required): AC code

**JSON Response:**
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
  }
}
```

### 6. Polling Station Level Quality Report
```
GET /api/progress?report_days=all&type=quality&level=polingstations&ac_code=1
```

**Query Parameters:**
- `report_days` (required): `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): `quality`
- `level` (required): `polingstations`
- `ac_code` (required): AC code

**JSON Response:**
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
  }
}
```

### 7. Interviewer Level Performance Report
```
GET /api/progress?report_days=all&type=progress&level=interviewer&ac_code=1
```

**Query Parameters:**
- `report_days` (required): `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): `progress`
- `level` (required): `interviewer`
- `ac_code` (required): AC code

**JSON Response:**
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
  }
}
```

### 8. Interviewer Level Quality Report
```
GET /api/progress?report_days=all&type=quality&level=interviewer&ac_code=1
```

**Query Parameters:**
- `report_days` (required): `all`, `today`, `yesterday`, `dby`, `l3`, `l7`, `l15`, `currentmonth`, `custom`
- `type` (required): `quality`
- `level` (required): `interviewer`
- `ac_code` (required): AC code

**JSON Response:**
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
  }
}
```