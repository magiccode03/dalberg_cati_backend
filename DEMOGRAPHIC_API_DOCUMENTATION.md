# Demographic API Documentation

## Overview

This document describes the demographic data API endpoints that have been implemented in the ConvergentView Portal Backend. These endpoints provide comprehensive demographic analysis for the PMT (Project Management Team) Dashboard.

## Database Schema

The demographic endpoints use the following key database tables:

### master_ac
- **ac_code**: Assembly Constituency code
- **ac_name**: Assembly Constituency name
- **male_min_sample, female_min_sample**: Gender quotas
- **age_18_24_min_sample, age_25_34_min_sample, age_35_50_min_sample, age_50_above_min_sample**: Age group quotas
- **urban, rural**: Population percentages
- **hindu, muslim, christian, religion_others, religion_not_stated, sikh, buddhist, jain**: Religion percentages
- **sc, st, general_obc**: Social category percentages

### interview
- **ac_code**: Assembly Constituency code
- **gender**: 1 = Male, 2 = Female
- **age**: Age of respondent
- **locality_type**: 1 = Urban, 2 = Rural
- **religion**: 1 = Hindu, 2 = Muslim, 3 = Christian, 4+ = Others
- **social_category**: 1-1000 = SC, 1001-1200 = ST, 2001-2200 = General/OBC
- **caste**: Caste code
- **status**: Interview status (10,30,40,50,60,70,80 = valid interviews)

### master_ac_caste
- **ac_code**: Assembly Constituency code
- **caste_name**: Name of the caste
- **caste_code**: Caste code
- **minsample**: Minimum sample required for this caste
- **rank**: Priority rank of the caste

## API Endpoints

All demographic endpoints require authentication via Bearer token in the Authorization header.

### Base URL
```
GET /api/progress/demographic/{type}
```

### 1. Gender-wise Demographic Data

**Endpoint**: `GET /api/progress/demographic/genderwise`

**Description**: Provides gender-wise demographic analysis with quotas and coverage.

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "total_male_quota": 1650,
      "total_female_quota": 1320,
      "total_male_covered": 1800,
      "total_female_covered": 1700,
      "total_male_balance": -150,
      "total_female_balance": -380
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "male": {
          "quota": 150,
          "covered": 231,
          "balance": -81
        },
        "female": {
          "quota": 120,
          "covered": 80,
          "balance": 40
        }
      }
    ]
  },
  "message": "Gender-wise demographic data retrieved successfully"
}
```

### 2. Age-wise Demographic Data

**Endpoint**: `GET /api/progress/demographic/agewise`

**Description**: Provides age group-wise demographic analysis.

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "age_groups": {
        "18_24": { "quota": 400, "covered": 350, "balance": 50 },
        "25_34": { "quota": 600, "covered": 650, "balance": -50 },
        "35_50": { "quota": 800, "covered": 750, "balance": 50 },
        "50_above": { "quota": 500, "covered": 550, "balance": -50 }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "age_groups": {
          "18_24": { "quota": 50, "covered": 45, "balance": 5 },
          "25_34": { "quota": 80, "covered": 85, "balance": -5 },
          "35_50": { "quota": 100, "covered": 95, "balance": 5 },
          "50_above": { "quota": 70, "covered": 75, "balance": -5 }
        }
      }
    ]
  },
  "message": "Age-wise demographic data retrieved successfully"
}
```

### 3. Religion-wise Demographic Data

**Endpoint**: `GET /api/progress/demographic/religionwise`

**Description**: Provides religion-wise demographic analysis with population vs sample percentages.

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "religion_groups": {
        "hindu": { "population": 83.6, "sample": 78.0, "difference": 5.6 },
        "muslim": { "population": 10.4, "sample": 1.0, "difference": 9.4 },
        "christian": { "population": 5.7, "sample": 0.8, "difference": 4.9 },
        "others": { "population": 0.3, "sample": 0.2, "difference": 0.1 }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "hindu": {
          "population": 77.40,
          "sample_percentage": 83.6,
          "difference": -6.6
        },
        "muslim": {
          "population": 22.00,
          "sample_percentage": 0,
          "difference": 22.00
        },
        "christian": {
          "population": 0.20,
          "sample_percentage": 0,
          "difference": 0.20
        },
        "others": {
          "population": 0.40,
          "sample_percentage": 0,
          "difference": 0.40
        }
      }
    ]
  },
  "message": "Religion-wise demographic data retrieved successfully"
}
```

### 4. Social Category-wise Demographic Data

**Endpoint**: `GET /api/progress/demographic/socialcategorywise`

**Description**: Provides SC/ST/OBC demographic analysis with population vs sample percentages.

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "social_categories": {
        "sc": { "population": 16.2, "sample": 15.8, "difference": 0.4 },
        "st": { "population": 1.3, "sample": 1.5, "difference": -0.2 },
        "general_obc": { "population": 82.5, "sample": 82.7, "difference": -0.2 }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "social_categories": {
          "sc": {
            "population": 18.5,
            "sample_percentage": 17.2,
            "difference": 1.3
          },
          "st": {
            "population": 0.8,
            "sample_percentage": 1.1,
            "difference": -0.3
          },
          "general_obc": {
            "population": 80.7,
            "sample_percentage": 81.7,
            "difference": -1.0
          }
        }
      }
    ]
  },
  "message": "Social category-wise demographic data retrieved successfully"
}
```

### 5. Caste-wise Demographic Data

**Endpoint**: `GET /api/progress/demographic/castewise`

**Description**: Provides caste-wise demographic analysis.

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "total_castes": 45
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "castes": [
          {
            "caste_name": "Yadav",
            "caste_code": 101,
            "quota": 25,
            "covered": 28,
            "balance": -3,
            "rank": 1
          },
          {
            "caste_name": "Brahmin",
            "caste_code": 102,
            "quota": 15,
            "covered": 12,
            "balance": 3,
            "rank": 2
          }
        ]
      }
    ]
  },
  "message": "Caste-wise demographic data retrieved successfully"
}
```

## Test Endpoint

**Endpoint**: `GET /api/test/demographic`

**Description**: Test endpoint to verify database connection and demographic queries without authentication.

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "message": "Demographic queries test successful",
    "database_connection": "OK",
    "total_ac_count": 243,
    "timestamp": "2025-09-24T14:20:44.228Z"
  },
  "message": "Demographic queries test successful"
}
```

## Authentication

All demographic endpoints (except the test endpoint) require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Error Handling

All endpoints return standardized error responses:

```json
{
  "success": false,
  "error": "Error message",
  "timestamp": "2025-09-24T14:20:44.228Z"
}
```

## Implementation Details

### SQL Queries
The endpoints use optimized SQL queries that:
- Join `master_ac` with `interview` tables
- Filter for valid interview statuses (10,30,40,50,60,70,80)
- Group by Assembly Constituency
- Calculate quotas, coverage, and balances
- Handle NULL values appropriately

### Performance Considerations
- Queries are optimized with proper indexing
- Results are aggregated at the database level
- Connection pooling is used for database connections
- Comprehensive logging for monitoring and debugging

### Data Processing
- Summary calculations are performed in-memory for better performance
- Percentage calculations for population vs sample comparisons
- Balance calculations (quota - covered) for tracking progress
- Proper handling of edge cases (division by zero, NULL values)

## Usage in PMT Dashboard

These endpoints are specifically designed for the PMT (Project Management Team) Dashboard and provide:

1. **Real-time Progress Tracking**: Monitor demographic quotas and coverage
2. **Balance Analysis**: Identify areas needing more interviews
3. **Quality Control**: Ensure representative sampling across demographics
4. **Performance Metrics**: Track progress at constituency and overall levels
5. **Data Visualization**: Structured data ready for charts and graphs

## Files Modified

1. **src/controllers/analytics.controller.ts**: Added all demographic endpoint implementations
2. **src/routes/analytics.routes.ts**: Added demographic route definitions
3. **src/index.ts**: Routes are already registered (analytics routes)

## Testing

The implementation has been tested with:
- Database connection verification
- SQL query execution
- Response format validation
- Error handling scenarios

Use the test endpoint `/api/test/demographic` to verify the system is working correctly.
