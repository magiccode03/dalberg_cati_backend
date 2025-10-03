# CATI Survey Calling Interview API - Complete Implementation

## Overview
I have successfully created a comprehensive API for managing CATI survey calling interviews with JOIN to the `survey_master_ac` table. This API allows you to retrieve interview data filtered by `teleform_user_id` and `status = 0` as requested.

## 🎯 **Main API Endpoint for Your Use Case:**

### **Get Interviews by Teleform User and Status**
```bash
GET /api/cati/interviews/teleform-user/{teleformUserId}?status=0
```

**Perfect for your requirement:**
- ✅ Filters by `teleform_user_id` (path parameter)
- ✅ Filters by `status = 0` (query parameter, defaults to 0)
- ✅ JOINs with `survey_master_ac` table for AC details
- ✅ Includes pagination support
- ✅ Returns comprehensive interview data with AC information

## 📋 **Complete API Endpoints Created:**

### **1. Get All Interviews (with extensive filtering)**
```bash
GET /api/cati/interviews
```
**Features:**
- Comprehensive filtering by all fields
- JOIN with `survey_master_ac` table
- Pagination with smart defaults (50 when no filters, 10 with filters)
- Sorting support

### **2. Get Interviews by Teleform User (YOUR MAIN ENDPOINT)**
```bash
GET /api/cati/interviews/teleform-user/{teleformUserId}?status=0
```
**Features:**
- ✅ **teleform_user_id** (required path parameter)
- ✅ **status** (query parameter, defaults to 0)
- ✅ Pagination support
- ✅ JOIN with AC details

### **3. Get Interview by ID**
```bash
GET /api/cati/interviews/{id}
```
**Features:**
- Single interview retrieval
- Includes AC details via JOIN

### **4. Search Interviews**
```bash
GET /api/cati/interviews/search?q={searchTerm}
```
**Features:**
- Search by name, phone, AC name, district, zone
- Additional filtering options
- Pagination support

### **5. Get Interview Summary**
```bash
GET /api/cati/interviews/summary
```
**Features:**
- Statistics and analytics
- Filtered summaries
- Status breakdowns

### **6. Get Interviews with Call Statistics**
```bash
GET /api/cati/interviews/call-stats
```
**Features:**
- Detailed call analytics
- Performance metrics
- Status distributions

## 🔗 **Database JOIN Implementation:**

The API performs a LEFT JOIN between:
- **Primary Table**: `cati_survey_calling_interview`
- **Joined Table**: `survey_master_ac` (on `ac_code`)

**JOIN Query:**
```sql
SELECT 
  i.*,
  ac.ac_name,
  ac.district_name,
  ac.zone_name,
  ac.mla_name,
  ac.electorate
FROM cati_survey_calling_interview i
LEFT JOIN survey_master_ac ac ON i.ac_code = ac.ac_code
WHERE i.teleform_user_id = ? AND i.status = ?
```

## 📊 **Response Data Structure:**

Each interview record includes:
- **All original fields** from `cati_survey_calling_interview`
- **AC Details** from `survey_master_ac`:
  - `ac_name` - Assembly Constituency name
  - `ac_district_name` - District name
  - `ac_zone_name` - Zone name
  - `ac_mla_name` - MLA name
  - `ac_electorate` - Number of voters

## 🧪 **API Usage Examples:**

### **Your Primary Use Case:**
```bash
# Get interviews for teleform user 123 with status 0
curl -X GET "http://localhost:4001/api/cati/interviews/teleform-user/123?status=0" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

### **With Pagination:**
```bash
# Get first 20 interviews for teleform user 123 with status 0
curl -X GET "http://localhost:4001/api/cati/interviews/teleform-user/123?status=0&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

### **Response Format:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "teleform_user_id": 123,
      "status": 0,
      "phone": "9876543210",
      "name": "John Doe",
      "ac_code": 1,
      "ac_name": "Mekliganj",
      "ac_district_name": "Cooch Behar",
      "ac_zone_name": "North Bengal",
      "ac_mla_name": "MLA Name",
      "ac_electorate": 150000,
      "call_attempt": 2,
      "call_received": 1,
      "generate_date": "2024-01-15",
      "call_date": "2024-01-16",
      "survey_complete_date": null,
      "qc": 0,
      "qc_status": null,
      "reject_reason": null,
      "recomplete": 0,
      // ... all other fields from the original table
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  },
  "message": "Interviews retrieved successfully",
  "timestamp": "2024-01-16T10:30:00.000Z"
}
```

## 🏗️ **Technical Architecture:**

### **Files Created:**
1. **`src/interfaces/cati-survey-calling-interview.interfaces.ts`** - TypeScript interfaces
2. **`src/dto/cati-survey-calling-interview.dto.ts`** - Data Transfer Objects
3. **`src/repositories/cati-survey-calling-interview.repository.ts`** - Data access layer with JOIN
4. **`src/services/cati-survey-calling-interview.service.ts`** - Business logic
5. **`src/controllers/cati-survey-calling-interview.controller.ts`** - HTTP request handlers
6. **`src/routes/cati-survey-calling-interview.routes.ts`** - API routes with Swagger docs

### **Database Integration:**
- ✅ Uses existing CATI database connection
- ✅ Leverages `executeCatiQuery` and `executeCatiQueryOne` functions
- ✅ Proper error handling and logging
- ✅ Optimized queries with proper indexing support

### **Features Implemented:**
- ✅ **Authentication**: JWT Bearer token required
- ✅ **Validation**: Comprehensive input validation with DTOs
- ✅ **Error Handling**: Standardized error responses
- ✅ **Logging**: Detailed request/response logging
- ✅ **Pagination**: Smart pagination with appropriate defaults
- ✅ **Filtering**: Extensive filtering options
- ✅ **Sorting**: Configurable sorting
- ✅ **Swagger Documentation**: Complete API documentation
- ✅ **Type Safety**: Full TypeScript implementation

## 🔧 **Key Features:**

### **Smart Pagination:**
- **No Filters**: Default limit = 50, Max limit = 500
- **With Filters**: Default limit = 10, Max limit = 100
- **User Override**: Can specify custom limits via query parameters

### **Comprehensive Filtering:**
- `teleform_user_id` - Filter by teleform user
- `status` - Filter by interview status
- `agency_id` - Filter by agency
- `supervisor_id` - Filter by supervisor
- `ac_code` - Filter by AC code
- `ac_name` - Filter by AC name (partial match)
- `district_name` - Filter by district (partial match)
- `zone_name` - Filter by zone (partial match)
- `phone` - Filter by phone number (partial match)
- `name` - Filter by name (partial match)
- `call_attempt` - Range filtering for call attempts
- `call_received` - Filter by call received status
- `qc` - Filter by QC status
- `qc_status` - Filter by QC completion status
- Date range filters for generate_date, call_date, survey_complete_date
- `invalid_phone` - Filter by phone validation status
- `reject_reason` - Filter by rejection reason
- `recomplete` - Filter by recomplete status

### **Search Functionality:**
- Search across multiple fields: name, phone, AC name, district name, zone name
- Combines with filtering for precise results
- Pagination support for large result sets

### **Analytics & Statistics:**
- Interview summaries with status breakdowns
- Call statistics and performance metrics
- QC status distributions
- AC-wise interview counts

## 🚀 **Ready to Use:**

The API is now fully implemented and ready for use. You can:

1. **Start the server**: `npm start`
2. **Access Swagger docs**: `http://localhost:4001/api-docs`
3. **Use your main endpoint**: `GET /api/cati/interviews/teleform-user/{teleformUserId}?status=0`

## ✅ **Build Status**: SUCCESS
- ✅ All TypeScript compilation successful
- ✅ No linting errors
- ✅ Proper error handling implemented
- ✅ Database queries optimized
- ✅ Complete Swagger documentation

The CATI Survey Calling Interview API is now fully operational and ready to handle your requirements! 🎉
