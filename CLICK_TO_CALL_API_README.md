# 📞 Click-to-Call API Integration

A comprehensive wrapper API for the Sarv Click-to-Call service that enables phone call initiation through a RESTful interface.

## 🚀 **Quick Start**

### **1. Environment Configuration**

Add the following environment variables to your `.env` file:

```env
# Sarv Click-to-Call Configuration
SARV_CTC_BASE_URL=https://s-ct3.sarv.com/v2
SARV_CTC_USER_ID=50345024
SARV_CTC_TOKEN=6JExgLsg6Vlsp5424S9U
```

### **2. API Endpoints**

All endpoints are available under `/api/click-to-call` and require authentication.

---

## 📡 **API Endpoints**

### **1. Initiate Click-to-Call (Phone Numbers)**

**POST** `/api/click-to-call/initiate`

Initiates a call between two phone numbers (strings are converted to integers automatically).

**Request Body:**
```json
{
  "from": "+919876543210",
  "to": "+919876543211"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Click-to-call initiated successfully",
  "data": {
    "callId": "call_1704067200000",
    "status": "success",
    "from": "+919876543210",
    "to": "+919876543211",
    "timestamp": "2024-01-01T12:00:00.000Z"
  }
}
```

### **2. Initiate Click-to-Call with Types**

**POST** `/api/click-to-call/initiate-with-types`

Initiates a call between numbers/agents/groups with explicit type specification.

**Request Body:**
```json
{
  "from": 9876543210,
  "to": 9876543211,
  "fromType": "phone",
  "toType": "phone"
}
```

**Parameters:**
- `from` (integer): Source number, agent id, or group id
- `to` (integer): Destination number, agent id, or group id  
- `fromType` (optional): "phone", "agent", or "group"
- `toType` (optional): "phone", "agent", or "group"

**Response:**
```json
{
  "success": true,
  "message": "Click-to-call initiated successfully",
  "data": {
    "callId": "call_1704067200000",
    "status": "success",
    "from": 9876543210,
    "to": 9876543211,
    "fromType": "phone",
    "toType": "phone",
    "timestamp": "2024-01-01T12:00:00.000Z"
  }
}
```

### **3. Validate Phone Number**

**POST** `/api/click-to-call/validate-phone`

Validates and formats a phone number.

**Request Body:**
```json
{
  "phone": "9876543210"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Phone number is valid",
  "data": {
    "isValid": true,
    "formatted": "+919876543210",
    "error": null
  }
}
```

### **4. Test Phone Formatting**

**POST** `/api/click-to-call/test-formatting`

Tests phone number validation and formatting without making a call.

**Request Body:**
```json
{
  "phone": "9876543210"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Phone formatting test completed",
  "data": {
    "original": "9876543210",
    "isValid": true,
    "formatted": "+919876543210",
    "error": null
  }
}
```

### **5. Get Statistics**

**GET** `/api/click-to-call/stats`

Retrieves click-to-call usage statistics.

**Query Parameters:**
- `date_from` (optional): Start date (YYYY-MM-DD)
- `date_to` (optional): End date (YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "message": "Click-to-call statistics retrieved successfully",
  "data": {
    "totalCalls": 150,
    "successfulCalls": 142,
    "failedCalls": 8,
    "successRate": 94.67,
    "averageResponseTime": 1.23,
    "lastCallTime": "2024-01-01T12:00:00.000Z"
  }
}
```

### **6. Get Call History**

**GET** `/api/click-to-call/history`

Retrieves history of click-to-call requests.

**Query Parameters:**
- `from` (optional): Filter by source phone number
- `to` (optional): Filter by destination phone number
- `status` (optional): Filter by call status (initiated, success, failed, pending)
- `date_from` (optional): Filter by start date
- `date_to` (optional): Filter by end date
- `user_id` (optional): Filter by user ID
- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 10)
- `sort_by` (optional): Sort field (default: timestamp)
- `sort_order` (optional): Sort order (ASC/DESC, default: DESC)

**Response:**
```json
{
  "success": true,
  "message": "Call history retrieved successfully",
  "data": [
    {
      "id": 1,
      "callId": "call_1704067200000",
      "from": "+919876543210",
      "to": "+919876543211",
      "status": "success",
      "responseTime": 1.23,
      "timestamp": "2024-01-01T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

### **7. Health Check**

**GET** `/api/click-to-call/health`

Checks the health status of the click-to-call service.

**Response:**
```json
{
  "success": true,
  "message": "Click-to-call service is healthy",
  "data": {
    "status": "healthy",
    "service": "click-to-call",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "uptime": 3600,
    "version": "1.0.0",
    "config": {
      "baseUrl": "configured",
      "userId": "configured",
      "token": "configured"
    }
  }
}
```

---

## 🔧 **Phone Number Formats & Parameter Types**

### **Supported Formats:**

1. **International Format:**
   - `+919876543210`
   - `+1234567890`

2. **National Format (India):**
   - `9876543210`
   - `09876543210` (leading zero will be removed)

3. **Auto-Formatting:**
   - National numbers are automatically prefixed with `+91`
   - Leading zeros are removed
   - Invalid characters are stripped

### **Validation Rules:**

- Minimum 10 digits
- Maximum 15 digits
- Must start with a non-zero digit (for national format)
- International format must start with `+`

### **Parameter Types:**

The Sarv API supports three types of parameters:

1. **Phone Numbers** (`fromType: "phone"`)
   - Regular phone numbers
   - Example: `9876543210`

2. **Agent IDs** (`fromType: "agent"`)
   - Internal agent identifiers
   - Example: `12345`

3. **Group IDs** (`fromType: "group"`)
   - Group or department identifiers
   - Example: `67890`

### **Integer Conversion:**

- Phone numbers are converted to integers by removing country codes and non-digit characters
- `+919876543210` becomes `9876543210`
- `+1234567890` becomes `1234567890`

---

## 🧪 **Testing**

### **Run Test Suite:**

```bash
node test-click-to-call-endpoints.js
```

### **Manual Testing:**

```bash
# Health Check
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:4001/api/click-to-call/health

# Validate Phone
curl -X POST \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"phone": "9876543210"}' \
  http://localhost:4001/api/click-to-call/validate-phone

# Test Formatting
curl -X POST \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"phone": "9876543210"}' \
  http://localhost:4001/api/click-to-call/test-formatting

# Get Statistics
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:4001/api/click-to-call/stats

# Get Call History
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:4001/api/click-to-call/history

# Initiate Call (⚠️ Makes actual call)
curl -X POST \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"from": "+919876543210", "to": "+919876543211"}' \
  http://localhost:4001/api/click-to-call/initiate

# Initiate Call with Types (⚠️ Makes actual call)
curl -X POST \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"from": 9876543210, "to": 9876543211, "fromType": "phone", "toType": "phone"}' \
  http://localhost:4001/api/click-to-call/initiate-with-types
```

---

## 🔐 **Authentication**

All endpoints require JWT authentication via Bearer token:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 📊 **Error Handling**

### **Common Error Responses:**

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Invalid phone number format",
  "message": "Bad request",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "Authentication required",
  "message": "Unauthorized",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**502 Bad Gateway (External Service Error):**
```json
{
  "success": false,
  "error": "invalid mobile number in from parameter",
  "message": "External service error",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "data": {
    "details": {
      "status": "error",
      "message": "invalid mobile number in from parameter",
      "code": 1508
    }
  }
}
```

---

## 🏗️ **Architecture**

### **Components:**

1. **Controller** (`src/controllers/click-to-call.controller.ts`)
   - Handles HTTP requests
   - Validates input
   - Returns standardized responses

2. **Service** (`src/services/click-to-call.service.ts`)
   - Business logic
   - Phone number validation and formatting
   - External API integration with retry logic

3. **Interfaces** (`src/interfaces/click-to-call.interfaces.ts`)
   - TypeScript interfaces for type safety

4. **DTOs** (`src/dto/click-to-call.dto.ts`)
   - Request/response validation using class-validator

5. **Routes** (`src/routes/click-to-call.routes.ts`)
   - Express routes with Swagger documentation

### **Features:**

- ✅ **Phone Number Validation**: Supports international and national formats
- ✅ **Auto-Formatting**: Converts national numbers to international format
- ✅ **Retry Logic**: Automatic retries for network failures
- ✅ **Error Handling**: Comprehensive error responses
- ✅ **Authentication**: JWT-based security
- ✅ **Swagger Documentation**: Complete API documentation
- ✅ **Health Monitoring**: Service health checks
- ✅ **Statistics**: Usage tracking and analytics
- ✅ **Call History**: Request logging and retrieval

---

## 🔗 **Integration with Sarv API**

The service integrates with the Sarv Click-to-Call API:

**Endpoint:** `https://s-ct3.sarv.com/v2/clickToCall/para`

**Parameters:**
- `user_id`: Your Sarv user ID
- `token`: Your Sarv API token
- `from`: Source phone number
- `to`: Destination phone number

**Response:**
- `status`: "success" or "error"
- `message`: Response message
- `code`: Error code (if applicable)

---

## 📝 **Notes**

1. **Phone Number Requirements**: Ensure phone numbers are valid and reachable
2. **Rate Limiting**: Be mindful of API rate limits
3. **Costs**: Each successful call may incur charges
4. **Testing**: Use the test endpoints before making actual calls
5. **Monitoring**: Monitor the health endpoint for service status

---

## 🆘 **Support**

For issues or questions:
1. Check the health endpoint for service status
2. Review error messages for specific issues
3. Verify environment configuration
4. Test with the provided test scripts

---

**Built with ❤️ for ConvergentView Portal**
