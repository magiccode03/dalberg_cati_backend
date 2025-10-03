# CATI Survey Assignment API

## Overview
The CATI Survey Assignment API provides functionality to assign survey data to telecallers for conducting Computer Assisted Telephone Interviewing (CATI) surveys. This API manages the process of selecting available caller data from the `caller_master_data` table and assigning it to telecallers in the `cati_survey_calling_interview` table.

## Database Schema

### caller_master_data Table
```sql
CREATE TABLE caller_master_data (
  ac_code VARCHAR(50),     -- Assembly Constituency code
  phone VARCHAR(20),       -- Phone number
  status TINYINT(1)        -- Status (1 = available, 0 = assigned)
);
```

### cati_survey_calling_interview Table
```sql
CREATE TABLE cati_survey_calling_interview (
  id INT AUTO_INCREMENT PRIMARY KEY,
  survey_data_id INT NOT NULL,
  agency_id INT DEFAULT 1,
  supervisor_id INT,
  teleform_user_id INT,    -- Telecaller user ID
  generate_date DATE,
  track INT NOT NULL DEFAULT 0,
  calling_group INT DEFAULT 1,
  priority INT NOT NULL DEFAULT 0,
  status TINYINT NOT NULL,
  ac_code INT,             -- Assembly Constituency code
  part_no INT,
  phone CHAR(10) NOT NULL, -- Phone number
  name VARCHAR(512),
  q_name VARCHAR(255),
  call_attempt INT DEFAULT 0,
  call_received INT NOT NULL DEFAULT 0,
  call_date DATE,
  callid VARCHAR(50),
  starttime INT,
  endtime INT,
  survey_complete_date DATETIME,
  -- ... (additional survey question fields)
  created_at INT,
  created_by INT,
  updated_at INT,
  updated_by INT
);
```

## API Endpoints

### 1. Assign Data to Telecaller
**POST** `/api/cati/assign-data`

Assigns up to 20 records from `caller_master_data` to a telecaller for survey calling.

#### Request Body
```json
{
  "teleform_user_id": 10,
  "ac_code": 105
}
```

#### Response
```json
{
  "success": true,
  "message": "Data assigned to telecaller successfully",
  "data": {
    "assigned_count": 20,
    "teleform_user_id": 10,
    "ac_code": 105,
    "assignment_date": "2024-01-15T10:30:00.000Z",
    "assigned_phones": ["9876543210", "9876543211", "9876543212"],
    "message": "Successfully assigned 20 records to telecaller 10 for AC 105"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### Process Flow
1. Validates the request parameters
2. Checks if AC code exists in `survey_master_ac` table
3. Retrieves available caller data from `caller_master_data` where `status = 1`
4. Selects up to 20 random records for the specified AC
5. Inserts records into `cati_survey_calling_interview` table
6. Updates `caller_master_data` status to `0` (assigned)
7. Returns assignment summary

### 2. Get Assignment Statistics
**GET** `/api/cati/assignment-stats/{acCode}/{teleformUserId}`

Retrieves statistics for data assignments to a telecaller for a specific AC.

#### Parameters
- `acCode` (path): Assembly Constituency code
- `teleformUserId` (path): Telecaller user ID

#### Response
```json
{
  "success": true,
  "message": "Assignment statistics retrieved successfully",
  "data": {
    "total_available": 150,
    "assigned_in_batch": 20,
    "remaining_available": 130,
    "ac_code": 105,
    "teleform_user_id": 10
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 3. Get Telecaller Assignment History
**GET** `/api/cati/assignment-history/{teleformUserId}`

Retrieves assignment history for a specific telecaller.

#### Parameters
- `teleformUserId` (path): Telecaller user ID
- `limit` (query, optional): Number of records to return (default: 50, max: 100)

#### Response
```json
{
  "success": true,
  "message": "Telecaller assignment history retrieved successfully",
  "data": [
    {
      "id": 12345,
      "ac_code": 105,
      "phone": "9876543210",
      "status": 0,
      "generate_date": "2024-01-15",
      "created_at": 1704067200,
      "ac_name": "Sample AC",
      "district_name": "Sample District"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 4. Check Available Data for AC
**GET** `/api/cati/available-data/{acCode}`

Checks how many records are available for assignment in a specific AC.

#### Parameters
- `acCode` (path): Assembly Constituency code

#### Response
```json
{
  "success": true,
  "message": "Available data check completed successfully",
  "data": {
    "acCode": 105,
    "availableCount": 150,
    "hasData": true
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 5. Validate Assignment Request
**POST** `/api/cati/validate-assignment`

Validates if an assignment request is valid before processing.

#### Request Body
```json
{
  "teleform_user_id": 10,
  "ac_code": 105
}
```

#### Response
```json
{
  "success": true,
  "message": "Assignment validation completed",
  "data": {
    "isValid": true,
    "errors": [],
    "acCodeExists": true,
    "telecallerExists": true,
    "availableDataCount": 150
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Data Models

### ICatiSurveyAssignmentRequest
```typescript
interface ICatiSurveyAssignmentRequest {
  teleform_user_id: number;  // Telecaller user ID
  ac_code: number;           // Assembly Constituency code
}
```

### ICatiSurveyAssignmentResponse
```typescript
interface ICatiSurveyAssignmentResponse {
  assigned_count: number;      // Number of records assigned
  teleform_user_id: number;    // Telecaller user ID
  ac_code: number;             // Assembly Constituency code
  assignment_date: Date;       // Assignment timestamp
  assigned_phones: string[];   // List of assigned phone numbers
  message: string;             // Success message
}
```

### ICatiAssignmentStats
```typescript
interface ICatiAssignmentStats {
  total_available: number;     // Total available records for AC
  assigned_in_batch: number;   // Records assigned in this batch
  remaining_available: number; // Remaining available records
  ac_code: number;             // Assembly Constituency code
  teleform_user_id: number;    // Telecaller user ID
}
```

## Business Logic

### Assignment Process
1. **Validation**: Validates teleform_user_id and ac_code
2. **AC Verification**: Checks if AC code exists in survey_master_ac table
3. **Data Retrieval**: Fetches available caller data (status = 1) for the AC
4. **Random Selection**: Selects up to 20 random records using `ORDER BY RAND()`
5. **Assignment**: Inserts records into cati_survey_calling_interview table
6. **Status Update**: Updates caller_master_data status to 0 (assigned)
7. **Response**: Returns assignment summary with assigned phone numbers

### Error Handling
- **Validation Errors**: Invalid parameters or missing data
- **Not Found Errors**: AC code doesn't exist or no available data
- **Database Errors**: Connection issues or query failures
- **Business Logic Errors**: Assignment conflicts or data inconsistencies

### Security
- **Authentication**: All endpoints require Bearer token authentication
- **Authorization**: User must be authenticated to access assignment functions
- **Input Validation**: All inputs are validated using class-validator
- **SQL Injection Protection**: Uses parameterized queries

## Usage Examples

### cURL Examples

#### Assign Data to Telecaller
```bash
curl -X POST "http://localhost:4001/api/cati/assign-data" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "teleform_user_id": 10,
    "ac_code": 105
  }'
```

#### Get Assignment Statistics
```bash
curl -X GET "http://localhost:4001/api/cati/assignment-stats/105/10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Check Available Data
```bash
curl -X GET "http://localhost:4001/api/cati/available-data/105" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Get Assignment History
```bash
curl -X GET "http://localhost:4001/api/cati/assignment-history/10?limit=25" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Validate Assignment Request
```bash
curl -X POST "http://localhost:4001/api/cati/validate-assignment" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "teleform_user_id": 10,
    "ac_code": 105
  }'
```

## Integration with Existing CATI API

The assignment API extends the existing CATI AC Detail API by adding survey management capabilities:

- **Shared Database**: Uses the same CATI database connection
- **Consistent Authentication**: Uses the same authentication middleware
- **Unified Routes**: All endpoints are under `/api/cati/` prefix
- **Shared Documentation**: Integrated with existing Swagger documentation

## Performance Considerations

### Database Optimization
- **Indexes**: Recommended indexes on `ac_code`, `status`, and `teleform_user_id`
- **Random Selection**: Uses `ORDER BY RAND()` which may be slow on large datasets
- **Batch Processing**: Processes up to 20 records per assignment
- **Connection Pooling**: Uses connection pooling for database operations

### Scalability
- **Concurrent Assignments**: Handles multiple telecaller assignments simultaneously
- **Status Management**: Prevents double-assignment through status updates
- **Error Recovery**: Continues processing even if individual records fail

## Monitoring and Logging

### Logging
- **Request Logging**: All API requests are logged with user context
- **Assignment Logging**: Assignment operations are logged with details
- **Error Logging**: All errors are logged with full context
- **Performance Logging**: Database query performance is monitored

### Metrics
- **Assignment Success Rate**: Tracks successful vs failed assignments
- **Data Availability**: Monitors available data counts per AC
- **Telecaller Performance**: Tracks assignment history per telecaller
- **API Response Times**: Monitors endpoint performance

## Status: ✅ COMPLETE

The CATI Survey Assignment API is fully implemented and ready for production use:

- **✅ Interfaces**: Complete data models defined
- **✅ DTOs**: Request/response validation implemented
- **✅ Repository**: Database operations implemented
- **✅ Service**: Business logic implemented
- **✅ Controller**: API endpoints implemented
- **✅ Routes**: REST endpoints configured
- **✅ Documentation**: Swagger documentation complete
- **✅ Build**: TypeScript compilation successful
- **✅ Error Handling**: Comprehensive error management
- **✅ Authentication**: Bearer token authentication required

The API provides a complete solution for managing CATI survey data assignments to telecallers with robust validation, error handling, and monitoring capabilities.
