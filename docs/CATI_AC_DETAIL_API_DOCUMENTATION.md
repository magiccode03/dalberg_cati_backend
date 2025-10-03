# CATI AC Detail API Documentation

## Overview
This document describes the comprehensive CATI AC Detail API that provides access to Assembly Constituency (AC) information from the CATI database. The API allows retrieval of AC details by various criteria including AC code, state, district, and advanced filtering options.

## Database Configuration
The API uses the CATI database configuration from environment variables:
- **Host**: `CATI_DB_HOST`
- **Port**: `CATI_DB_PORT` 
- **Database**: `CATI_DB_DATABASE`
- **Username**: `CATI_DB_USERNAME`
- **Password**: `CATI_DB_PASSWORD`
- **SSL**: `CATI_DB_SSL`

**Table**: `survey_master_ac`

## API Endpoints

### Base URL
```
/api/cati/ac-details
```

### Authentication
All endpoints require Bearer token authentication.

---

## 1. Get AC Detail by AC Code

### Endpoint
```
GET /api/cati/ac-details/{acCode}
```

### Description
Retrieve detailed information about a specific Assembly Constituency by its code.

### Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| acCode | string | Yes | Assembly Constituency code | "AC001" |

### Response
```json
{
  "success": true,
  "data": {
    "id": 1,
    "ac_code": "AC001",
    "ac_name": "Mekliganj",
    "state_code": "WB",
    "state_name": "West Bengal",
    "district_code": "COO",
    "district_name": "Cooch Behar",
    "pc_code": "PC001",
    "pc_name": "Cooch Behar",
    "total_polling_stations": 250,
    "total_voters": 150000,
    "male_voters": 75000,
    "female_voters": 74000,
    "other_voters": 1000,
    "reserved_category": "GEN",
    "status": "Active",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "AC detail retrieved successfully",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Responses
- **400**: AC code is required
- **404**: AC detail not found
- **401**: Unauthorized
- **500**: Internal server error

---

## 2. Get All AC Details (with Filters & Pagination)

### Endpoint
```
GET /api/cati/ac-details
```

### Description
Retrieve a list of Assembly Constituency details with optional filtering and pagination.

### Query Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| ac_code | string | No | Filter by AC code | "AC001" |
| ac_name | string | No | Filter by AC name (partial match) | "Mekliganj" |
| state_code | string | No | Filter by state code | "WB" |
| state_name | string | No | Filter by state name (partial match) | "West Bengal" |
| district_code | string | No | Filter by district code | "COO" |
| district_name | string | No | Filter by district name (partial match) | "Cooch Behar" |
| pc_code | string | No | Filter by PC code | "PC001" |
| pc_name | string | No | Filter by PC name (partial match) | "Cooch Behar" |
| reserved_category | string | No | Filter by reserved category (GEN/SC/ST) | "GEN" |
| status | string | No | Filter by status | "Active" |
| min_voters | integer | No | Minimum total voters | 100000 |
| max_voters | integer | No | Maximum total voters | 300000 |
| min_polling_stations | integer | No | Minimum total polling stations | 100 |
| max_polling_stations | integer | No | Maximum total polling stations | 500 |
| page | integer | No | Page number (default: 1) | 1 |
| limit | integer | No | Items per page (1-100, default: 10) | 10 |
| sort_by | string | No | Field to sort by (default: "ac_name") | "total_voters" |
| sort_order | string | No | Sort order: ASC/DESC (default: "ASC") | "DESC" |

### Response
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "ac_code": "AC001",
      "ac_name": "Mekliganj",
      "state_code": "WB",
      "state_name": "West Bengal",
      "district_code": "COO",
      "district_name": "Cooch Behar",
      "pc_code": "PC001",
      "pc_name": "Cooch Behar",
      "total_polling_stations": 250,
      "total_voters": 150000,
      "male_voters": 75000,
      "female_voters": 74000,
      "other_voters": 1000,
      "reserved_category": "GEN",
      "status": "Active",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  },
  "message": "AC details retrieved successfully",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 3. Get AC Detail Summary Statistics

### Endpoint
```
GET /api/cati/ac-details/summary
```

### Description
Retrieve summary statistics for all Assembly Constituencies.

### Response
```json
{
  "success": true,
  "data": {
    "total_ac": 294,
    "total_voters": 50000000,
    "total_polling_stations": 75000,
    "ac_by_category": {
      "GEN": 200,
      "SC": 60,
      "ST": 34
    },
    "ac_by_status": {
      "Active": 290,
      "Inactive": 4
    },
    "top_ac_by_voters": [
      {
        "ac_code": "AC001",
        "ac_name": "Mekliganj",
        "total_voters": 200000
      }
    ]
  },
  "message": "AC detail summary retrieved successfully",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 4. Check AC Code Existence

### Endpoint
```
GET /api/cati/ac-details/check/{acCode}
```

### Description
Check whether a specific AC code exists in the database.

### Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| acCode | string | Yes | AC code to check | "AC001" |

### Response
```json
{
  "success": true,
  "data": {
    "acCode": "AC001",
    "exists": true
  },
  "message": "AC code existence check completed",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 5. Get AC Details by State

### Endpoint
```
GET /api/cati/ac-details/state/{stateCode}
```

### Description
Retrieve all Assembly Constituency details for a specific state.

### Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| stateCode | string | Yes | State code | "WB" |

### Response
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "ac_code": "AC001",
      "ac_name": "Mekliganj",
      "state_code": "WB",
      "state_name": "West Bengal",
      "district_code": "COO",
      "district_name": "Cooch Behar",
      "pc_code": "PC001",
      "pc_name": "Cooch Behar",
      "total_polling_stations": 250,
      "total_voters": 150000,
      "male_voters": 75000,
      "female_voters": 74000,
      "other_voters": 1000,
      "reserved_category": "GEN",
      "status": "Active",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "message": "AC details by state retrieved successfully",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 6. Get AC Details by District

### Endpoint
```
GET /api/cati/ac-details/district/{districtCode}
```

### Description
Retrieve all Assembly Constituency details for a specific district.

### Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| districtCode | string | Yes | District code | "COO" |

### Response
Same structure as "Get AC Details by State"

---

## 7. Search AC Details

### Endpoint
```
GET /api/cati/ac-details/search
```

### Description
Search Assembly Constituency details with advanced filtering.

### Query Parameters
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| q | string | Yes | Search term | "Mekliganj" |
| page | integer | No | Page number (default: 1) | 1 |
| limit | integer | No | Items per page (default: 10) | 10 |

### Response
```json
{
  "success": true,
  "data": {
    "searchTerm": "Mekliganj",
    "data": [
      {
        "id": 1,
        "ac_code": "AC001",
        "ac_name": "Mekliganj",
        // ... other fields
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5,
      "totalPages": 1
    }
  },
  "message": "AC details search completed successfully",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 8. Get AC Details with Voter Statistics

### Endpoint
```
GET /api/cati/ac-details/voter-stats
```

### Description
Retrieve AC details with comprehensive voter statistics.

### Response
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 1,
        "ac_code": "AC001",
        "ac_name": "Mekliganj",
        // ... other fields
      }
    ],
    "voterStats": {
      "totalVoters": 5000000,
      "totalMaleVoters": 2500000,
      "totalFemaleVoters": 2400000,
      "totalOtherVoters": 100000,
      "averageVotersPerAC": 170000,
      "maxVoters": 300000,
      "minVoters": 50000
    },
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  },
  "message": "AC details with voter statistics retrieved successfully",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Data Model

### AC Detail Object
| Field | Type | Description |
|-------|------|-------------|
| id | integer | Unique identifier |
| ac_code | string | Assembly Constituency code |
| ac_name | string | Assembly Constituency name |
| state_code | string | State code |
| state_name | string | State name |
| district_code | string | District code |
| district_name | string | District name |
| pc_code | string | Parliamentary Constituency code |
| pc_name | string | Parliamentary Constituency name |
| total_polling_stations | integer | Total number of polling stations |
| total_voters | integer | Total number of voters |
| male_voters | integer | Number of male voters |
| female_voters | integer | Number of female voters |
| other_voters | integer | Number of other gender voters |
| reserved_category | string | Reserved category (GEN/SC/ST) |
| status | string | AC status |
| created_at | string (ISO 8601) | Creation timestamp |
| updated_at | string (ISO 8601) | Last update timestamp |

---

## Error Handling

### Standard Error Response
```json
{
  "success": false,
  "error": "Error message",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Common Error Codes
- **400**: Bad Request - Invalid parameters
- **401**: Unauthorized - Missing or invalid token
- **404**: Not Found - Resource not found
- **500**: Internal Server Error - Server error

---

## Usage Examples

### cURL Examples

#### 1. Get AC Detail by Code
```bash
curl -X GET "http://localhost:4001/api/cati/ac-details/AC001" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json"
```

#### 2. Get AC Details with Filters
```bash
curl -X GET "http://localhost:4001/api/cati/ac-details?state_code=WB&reserved_category=GEN&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json"
```

#### 3. Get AC Summary
```bash
curl -X GET "http://localhost:4001/api/cati/ac-details/summary" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json"
```

#### 4. Check AC Code Existence
```bash
curl -X GET "http://localhost:4001/api/cati/ac-details/check/AC001" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json"
```

#### 5. Search AC Details
```bash
curl -X GET "http://localhost:4001/api/cati/ac-details/search?q=Mekliganj" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json"
```

---

## Implementation Details

### Architecture
The API follows a layered architecture:
1. **Controller Layer**: Handles HTTP requests and responses
2. **Service Layer**: Contains business logic
3. **Repository Layer**: Handles database operations
4. **Database Layer**: CATI database connection

### Files Created
- `src/interfaces/cati.interfaces.ts` - TypeScript interfaces
- `src/dto/cati.dto.ts` - Data Transfer Objects
- `src/repositories/cati-ac-detail.repository.ts` - Database operations
- `src/services/cati-ac-detail.service.ts` - Business logic
- `src/controllers/cati-ac-detail.controller.ts` - HTTP handlers
- `src/routes/cati-ac-detail.routes.ts` - Route definitions
- `src/database/cati.ts` - Database connection

### Database Connection
The CATI database connection is configured in `src/database/cati.ts` and integrated into the main database initialization system.

### Swagger Documentation
Complete Swagger/OpenAPI documentation is available at `/api-docs` with detailed schemas and examples.

---

## Security
- All endpoints require Bearer token authentication
- Input validation using DTOs and Zod schemas
- SQL injection protection through parameterized queries
- Rate limiting and CORS configuration

---

## Performance Considerations
- Database connection pooling for optimal performance
- Pagination support to handle large datasets
- Indexed database queries for fast lookups
- Efficient filtering and sorting mechanisms

---

## Status: ✅ COMPLETE

The CATI AC Detail API is fully implemented and ready for use. All endpoints are functional with comprehensive error handling, validation, and documentation.
