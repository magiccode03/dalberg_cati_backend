# 📞 Teleform User API Documentation

This document outlines the comprehensive Teleform User API implementation for managing teleform users in the CATI (Computer-Assisted Telephone Interviewing) system.

---

## 🚀 **Quick Start**

### **1. Environment Configuration**

The API uses the CATI database configured in your environment variables:

```env
CATI_DB_HOST=localhost
CATI_DB_PORT=3306
CATI_DB_USERNAME=your_username
CATI_DB_PASSWORD=your_password
CATI_DB_DATABASE=wbtele_poll2024
CATI_DB_SSL=false
```

### **2. Database Table**

The API operates on the `teleform_user` table in the CATI database with the following schema:

```sql
CREATE TABLE teleform_user (
  id INT PRIMARY KEY AUTO_INCREMENT,
  teleform_user_id INT UNIQUE NOT NULL,
  name VARCHAR(60) NOT NULL,
  mobile_number VARCHAR(10) NOT NULL,
  form_id INT NOT NULL,
  fill_form INT DEFAULT 0,
  form_data INT DEFAULT 0,
  qc INT DEFAULT 0,
  qc_recheck INT DEFAULT 0,
  supervisor_id INT DEFAULT 1,
  agency_id INT DEFAULT 1,
  telecalling_group_id INT DEFAULT 1,
  under_training TINYINT DEFAULT 0,
  created_at INT,
  created_by INT,
  updated_at INT,
  updated_by INT,
  status INT DEFAULT 1
);
```

### **3. Build and Run**

```bash
npm install
npm run build
npm start
```

The API will be accessible at `http://localhost:4001/api/teleform-users`.

---

## 📡 **API Endpoints**

### **🔐 Authentication**

All endpoints require JWT Bearer Token authentication:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

### **1. Create Teleform User**

**POST** `/api/teleform-users`

Creates a new teleform user.

**Required Fields:**
- `teleform_user_id` (integer) - Unique teleform user ID
- `name` (string, max 60 chars) - User's full name
- `mobile_number` (string, 10 digits) - Mobile phone number
- `form_id` (integer) - Form ID

**Optional Fields:**
- `fill_form` (integer, default: 0) - Fill form status
- `form_data` (integer, default: 0) - Form data status
- `qc` (integer, default: 0) - QC status
- `qc_recheck` (integer, default: 0) - QC recheck status
- `supervisor_id` (integer, default: 1) - Supervisor ID
- `agency_id` (integer, default: 1) - Agency ID
- `telecalling_group_id` (integer, default: 1) - Telecalling group ID
- `under_training` (integer, 0 or 1, default: 0) - Training status
- `status` (integer, 0 or 1, default: 1) - User status

**Request Example:**
```json
{
  "teleform_user_id": 1001,
  "name": "John Doe",
  "mobile_number": "9876543210",
  "form_id": 1,
  "supervisor_id": 1,
  "agency_id": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Teleform user created successfully",
  "data": {
    "id": 1,
    "teleform_user_id": 1001,
    "name": "John Doe",
    "mobile_number": "9876543210",
    "form_id": 1,
    "fill_form": 0,
    "form_data": 0,
    "qc": 0,
    "qc_recheck": 0,
    "supervisor_id": 1,
    "agency_id": 1,
    "telecalling_group_id": 1,
    "under_training": 0,
    "created_at": 1640995200,
    "created_by": 1,
    "updated_at": 1640995200,
    "updated_by": 1,
    "status": 1
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

---

### **2. Get All Teleform Users**

**GET** `/api/teleform-users`

Retrieves all teleform users with optional filtering and pagination.

**Query Parameters:**
- `page` (integer, default: 1) - Page number
- `limit` (integer, default: 10) - Items per page
- `teleform_user_id` (integer) - Filter by teleform user ID
- `mobile_number` (string) - Filter by mobile number
- `name` (string) - Filter by name (partial match)
- `form_id` (integer) - Filter by form ID
- `supervisor_id` (integer) - Filter by supervisor ID
- `agency_id` (integer) - Filter by agency ID
- `telecalling_group_id` (integer) - Filter by telecalling group ID
- `under_training` (integer, 0 or 1) - Filter by training status
- `status` (integer, 0 or 1) - Filter by status
- `search` (string) - Search in name and mobile number

**Request Example:**
```
GET /api/teleform-users?supervisor_id=1&status=1&page=1&limit=5
```

**Response:**
```json
{
  "success": true,
  "message": "Teleform users retrieved successfully",
  "data": [
    {
      "id": 1,
      "teleform_user_id": 1001,
      "name": "John Doe",
      "mobile_number": "9876543210",
      // ... other fields
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 25,
    "totalPages": 5
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

---

### **3. Get Teleform User by ID**

**GET** `/api/teleform-users/:id`

Retrieves a specific teleform user by their database ID.

**Request Example:**
```
GET /api/teleform-users/1
```

---

### **4. Get Teleform User by Teleform User ID**

**GET** `/api/teleform-users/teleform-id/:teleformUserId`

Retrieves a specific teleform user by their teleform_user_id.

**Request Example:**
```
GET /api/teleform-users/teleform-id/1001
```

---

### **5. Get Teleform User by Mobile Number**

**GET** `/api/teleform-users/mobile/:mobileNumber`

Retrieves a specific teleform user by their mobile number.

**Request Example:**
```
GET /api/teleform-users/mobile/9876543210
```

---

### **6. Verify Teleform User**

**POST** `/api/teleform-users/verify`

Verifies a teleform user by teleform_user_id or mobile_number.

**Required Fields (either one):**
- `teleform_user_id` (integer) - Teleform user ID
- `mobile_number` (string) - Mobile number

**Request Example:**
```json
{
  "teleform_user_id": 1001
}
```

**Response:**
```json
{
  "success": true,
  "message": "Teleform user verified successfully",
  "data": {
    "id": 1,
    "teleform_user_id": 1001,
    "name": "John Doe",
    "mobile_number": "9876543210",
    // ... other fields
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

---

### **7. Update Teleform User**

**PUT** `/api/teleform-users/:id`

Updates a teleform user's information.

**⚠️ IMPORTANT: Mandatory Fields for Updates**
- `name` (string) - User's full name
- `mobile_number` (string) - Mobile phone number

**Optional Fields:**
- `form_id` (integer) - Form ID
- `fill_form` (integer) - Fill form status
- `form_data` (integer) - Form data status
- `qc` (integer) - QC status
- `qc_recheck` (integer) - QC recheck status
- `supervisor_id` (integer) - Supervisor ID
- `agency_id` (integer) - Agency ID
- `telecalling_group_id` (integer) - Telecalling group ID
- `under_training` (integer, 0 or 1) - Training status
- `status` (integer, 0 or 1) - User status

**Request Example:**
```json
{
  "name": "John Doe Updated",
  "mobile_number": "9876543210",
  "fill_form": 1,
  "form_data": 1
}
```

---

### **8. Delete Teleform User**

**DELETE** `/api/teleform-users/:id`

Deletes a teleform user.

**Request Example:**
```
DELETE /api/teleform-users/1
```

**Response:**
```json
{
  "success": true,
  "message": "Teleform user deleted successfully",
  "data": null,
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

---

## 🔧 **Field Validation Rules**

### **Mandatory Fields (Create & Update)**
- `teleform_user_id` (Create only): Must be unique, positive integer
- `name`: Required, 1-60 characters
- `mobile_number`: Required, exactly 10 digits

### **Validation Rules**
- `mobile_number`: Must match pattern `^[0-9]{10}$`
- `teleform_user_id`: Must be unique across all records
- `name`: Cannot be empty, maximum 60 characters
- `form_id`: Must be positive integer
- `under_training`: Must be 0 or 1
- `status`: Must be 0 or 1

---

## ⚠️ **Error Handling**

### **Common Error Responses**

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Validation failed",
  "message": "Mobile number must be exactly 10 digits",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**409 Conflict:**
```json
{
  "success": false,
  "error": "Teleform user with ID 1001 already exists",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "Teleform user not found",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

---

## 🧪 **Testing**

### **Test Script**

Run the provided test script:

```bash
node test-teleform-user-api.js
```

### **Manual Testing Examples**

**Create User:**
```bash
curl -X POST "http://localhost:4001/api/teleform-users" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "teleform_user_id": 1001,
    "name": "John Doe",
    "mobile_number": "9876543210",
    "form_id": 1
  }'
```

**Verify User:**
```bash
curl -X POST "http://localhost:4001/api/teleform-users/verify" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"teleform_user_id": 1001}'
```

**Update User:**
```bash
curl -X PUT "http://localhost:4001/api/teleform-users/1" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe Updated",
    "mobile_number": "9876543210"
  }'
```

---

## 📊 **Database Operations**

The API performs the following database operations:
- **CREATE**: Inserts new teleform user records
- **READ**: Retrieves teleform users with filtering and pagination
- **UPDATE**: Updates existing teleform user records
- **DELETE**: Removes teleform user records
- **VERIFY**: Validates teleform user existence and status

---

## 🔒 **Security Features**

- ✅ JWT Bearer Token authentication required
- ✅ Input validation and sanitization
- ✅ SQL injection prevention through parameterized queries
- ✅ Comprehensive error handling
- ✅ Request logging for audit trails
- ✅ Rate limiting ready (can be added)

---

## 📈 **Performance Features**

- ✅ Pagination support for large datasets
- ✅ Efficient database queries with proper indexing
- ✅ Connection pooling for database operations
- ✅ Comprehensive logging for performance monitoring
- ✅ Error handling with proper HTTP status codes

The Teleform User API is now ready for production use with comprehensive CRUD operations, verification capabilities, and robust validation! 🚀
