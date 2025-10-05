# CATI Survey Calling Interview Update API

## Summary
Created the UPDATE endpoint for CATI Survey Calling Interview with proper validation for mandatory fields.

## Issue
The update API endpoint at `/api/cati/interviews/{id}` did not exist.

## Solution
Created a complete UPDATE endpoint with proper validation. All fields are optional for updates - you only need to provide the fields you want to change. The existing database values will satisfy NOT NULL constraints.

## Changes Made

### 1. Created Update DTO (`src/dto/cati-survey-calling-interview-update.dto.ts`)

**All Fields Are Optional** - Only provide the fields you want to update:
- `survey_data_id` - Survey data ID (integer, optional)
- `phone` - Phone number (string, exactly 10 digits, optional)
- `status` - Interview status (integer, optional)
- `track` - Track number (integer, optional)
- `priority` - Priority level (integer, optional)
- `call_received` - Call received status (integer, optional)
- `invalid_phone` - Invalid phone flag (integer, optional)
- `non_weight` - Non weight value (integer, optional)
- Over 200+ other fields for survey questions, demographics, QC data, etc. (all optional)

#### Validation Rules:
- `survey_data_id`: Must be an integer
- `phone`: Must be exactly 10 digits
- `status`: Must be an integer
- `q_age`: Must be between 0-150 if provided
- `name`: Max 512 characters
- `q_name`: Max 255 characters
- `language_used`: Must be 'english' or 'bengali'
- All date fields: Must be valid ISO date strings

### 2. Added Repository Method (`src/repositories/cati-survey-calling-interview.repository.ts`)

```typescript
async update(id: number, data: Partial<ICatiSurveyCallingInterview>): Promise<ICatiSurveyCallingInterview | null>
```

**Features:**
- Dynamically builds UPDATE query based on provided fields
- Automatically updates `updated_at` timestamp
- Returns the updated interview with all fields
- Includes AC (Assembly Constituency) details via JOIN
- Proper error handling and logging

### 3. Added Service Method (`src/services/cati-survey-calling-interview.service.ts`)

```typescript
async updateInterview(
  id: number,
  updateData: Partial<ICatiSurveyCallingInterview>,
  updatedBy?: number
): Promise<ICatiSurveyCallingInterview | null>
```

**Features:**
- Validates interview exists before updating
- Adds `updated_by` field if provided
- Returns null if interview not found
- Proper logging of update operations

### 4. Added Controller Method (`src/controllers/cati-survey-calling-interview.controller.ts`)

```typescript
public updateInterview = async (req: AuthenticatedRequest, res: Response, next: NextFunction)
```

**Features:**
- Validates interview ID is a positive integer
- Requires authentication
- Validates request body against DTO
- Returns 404 if interview not found
- Returns 400 for validation errors
- Logs all update attempts

### 5. Added Route (`src/routes/cati-survey-calling-interview.routes.ts`)

```typescript
PUT /api/cati/interviews/:id
```

**Middleware:**
- `requireAuthMiddleware` - Authentication required
- `validateBody(UpdateCatiSurveyCallingInterviewDto)` - Request body validation

**Complete Swagger Documentation:**
- Request/response schemas
- All mandatory and optional fields documented
- Example values provided
- Error responses documented

## API Usage

### Endpoint
```
PUT /api/cati/interviews/{id}
```

### Authentication
```
Authorization: Bearer <token>
```

### Request Body Examples

#### Update single field
```json
{
  "status": 1
}
```

#### Update multiple fields
```json
{
  "status": 1,
  "call_attempt": 3,
  "name": "John Doe"
}
```

#### Full Request Example
```json
{
  "survey_data_id": 123,
  "phone": "9876543210",
  "status": 1,
  "track": 0,
  "priority": 1,
  "teleform_user_id": 456,
  "ac_code": 1,
  "name": "John Doe",
  "call_attempt": 3,
  "call_received": 1,
  "callid": "CALL12345",
  "survey_complete_date": "2024-01-15T10:30:00Z",
  "q_call_status": 1,
  "q_consent": 1,
  "q_age": 35,
  "q_gender": 1,
  "q_locality": 1,
  "q_register_voter": 1,
  "q1_1": 1,
  "q1_2": 2,
  "q2": 3,
  "q3": 1,
  "q_religion": 1,
  "q_social_category": 2,
  "resp_education": 3,
  "q_occupation": 5
}
```

### Success Response (200)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "survey_data_id": 123,
    "phone": "9876543210",
    "status": 1,
    "name": "John Doe",
    "ac_code": 1,
    "ac_name": "Mekliganj",
    "ac_district_name": "Cooch Behar",
    "updated_at": 1704123456,
    // ... all other fields
  },
  "message": "Interview updated successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Responses

#### 400 - Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "phone",
      "message": "Phone must be exactly 10 digits"
    },
    {
      "field": "q_age",
      "message": "Age must be between 0 and 150"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Unauthorized - Invalid or missing token",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### 404 - Not Found
```json
{
  "success": false,
  "message": "Interview with ID 999 not found",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### 500 - Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Database Schema Reference

### NOT NULL Fields (Mandatory in DB)
```sql
survey_data_id   INT          NOT NULL
track            INT          NOT NULL  DEFAULT 0
phone            CHAR(10)     NOT NULL
status           TINYINT      NOT NULL
priority         INT          NOT NULL  DEFAULT 0
call_received    INT          NOT NULL  DEFAULT 0
invalid_phone    TINYINT      NOT NULL  DEFAULT 0
non_weight       INT          NOT NULL  DEFAULT 1
```

### Key Nullable Fields
- `agency_id`, `supervisor_id`, `teleform_user_id`
- `generate_date`, `call_date`, `survey_complete_date`
- All question fields (`q1_1`, `q1_2`, etc.)
- All demographic fields (`q_religion`, `q_social_category`, etc.)
- All QC fields (`qc`, `qc_status`, `qc_complete_date`, etc.)

## Testing

### Test Cases

1. **Update single field (status only)**
```bash
curl -X PUT http://localhost:4001/api/cati/interviews/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": 1
  }'
```

2. **Update multiple fields**
```bash
curl -X PUT http://localhost:4001/api/cati/interviews/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": 1,
    "name": "John Doe",
    "call_attempt": 3,
    "q_age": 35
  }'
```

3. **Update with phone validation (should fail if invalid)**
```bash
curl -X PUT http://localhost:4001/api/cati/interviews/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "123"
  }'
```

## Security

- **Authentication Required**: All requests must include a valid Bearer token
- **Authorization**: User must be authenticated (role-based authorization can be added if needed)
- **Input Validation**: All fields are validated against the DTO rules
- **SQL Injection Protection**: Uses parameterized queries
- **Audit Trail**: Records `updated_at` and `updated_by` for all updates

## Performance

- **Selective Updates**: Only updates fields that are provided in the request body
- **Optimized Queries**: Uses JOIN to fetch AC details in a single query
- **Logging**: Comprehensive logging for debugging and monitoring
- **Error Handling**: Graceful error handling with appropriate HTTP status codes

## Future Enhancements

1. **Role-Based Access Control**: Restrict updates based on user roles
2. **Field-Level Permissions**: Allow certain roles to update only specific fields
3. **Audit History**: Store complete update history in a separate table
4. **Bulk Update**: Add endpoint for updating multiple interviews at once
5. **Partial Updates**: Support PATCH method for partial updates without mandatory fields
6. **Versioning**: Add version control for concurrent update handling

## Related Documentation

- [CATI Database Schema](../click_house_schema/*)
- [CATI API Documentation](./CATI_API_FIX_SUMMARY.md)
- [Authentication Guide](./FRONTEND_AUTHENTICATION_GUIDE.md)

## Date
October 5, 2025

## Author
AI Assistant - Backend Development Team

