# API Development Prompt Template

Use this prompt when requesting new API development to ensure enterprise standards and consistency.

## 🚀 **API Development Request Template**

```
I need to create a new API endpoint for [FUNCTIONALITY_NAME]. Please follow the enterprise architecture standards established in this project.

## 📋 **API Requirements**

### **Endpoint Details**
- **Method**: [GET/POST/PUT/DELETE]
- **Path**: `/api/[module]/[endpoint]`
- **Description**: [Brief description of what this API does]
- **Authentication**: [Required/Optional - specify role requirements]

### **Request/Response Specifications**

#### **Request Body** (if applicable)
```json
{
  "field1": "string",
  "field2": "number",
  "field3": "boolean"
}
```

#### **Query Parameters** (if applicable)
- `param1`: string (optional) - Description
- `param2`: number (optional) - Description
- `page`: number (optional) - Page number for pagination
- `limit`: number (optional) - Items per page

#### **Response Format**
```json
{
  "success": true,
  "message": "Success message",
  "data": {
    // Response data structure
  },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### **Business Logic Requirements**
- [ ] Validation rules for input data
- [ ] Business logic constraints
- [ ] Error handling scenarios
- [ ] Data transformation requirements
- [ ] Database operations needed

### **Security Requirements**
- [ ] Authentication required
- [ ] Authorization level needed
- [ ] Input sanitization
- [ ] Rate limiting considerations

## 🏗️ **Implementation Checklist**

Please ensure the implementation includes:

### **1. DTOs (Data Transfer Objects)**
- [ ] Create request DTO with validation decorators
- [ ] Create response DTO for structured output
- [ ] Add proper validation messages
- [ ] Include JSDoc documentation

### **2. Interfaces**
- [ ] Define service interface
- [ ] Define repository interface
- [ ] Add TypeScript types for data structures

### **3. Repository Layer**
- [ ] Extend BaseRepository
- [ ] Implement data access methods
- [ ] Add proper error handling
- [ ] Include logging for database operations

### **4. Service Layer**
- [ ] Extend BaseService
- [ ] Implement business logic
- [ ] Add input validation
- [ ] Include comprehensive error handling
- [ ] Add logging for business operations

### **5. Controller Layer**
- [ ] Create controller class
- [ ] Add route handlers
- [ ] Implement request/response handling
- [ ] Add Swagger documentation
- [ ] Include proper error responses

### **6. Routes**
- [ ] Define route in appropriate router file
- [ ] Add middleware for validation
- [ ] Include authentication middleware if needed
- [ ] Add Swagger documentation

### **7. Dependency Injection**
- [ ] Register service in service container
- [ ] Register repository in service container
- [ ] Update container exports

### **8. Error Handling**
- [ ] Use custom error classes
- [ ] Implement proper HTTP status codes
- [ ] Add meaningful error messages
- [ ] Include error logging

### **9. Validation**
- [ ] Use class-validator decorators
- [ ] Add custom validation rules if needed
- [ ] Implement validation middleware
- [ ] Add proper error responses for validation failures

### **10. Documentation**
- [ ] Add JSDoc comments to all methods
- [ ] Include Swagger/OpenAPI documentation
- [ ] Document request/response examples
- [ ] Add error response documentation

## 📝 **Example Implementation Structure**

```
src/
├── dto/
│   └── [module].dto.ts          # Request/Response DTOs
├── interfaces/
│   └── [module].interfaces.ts   # TypeScript interfaces
├── repositories/
│   └── [module].repository.ts   # Data access layer
├── services/
│   └── [module].service.ts      # Business logic layer
├── controllers/
│   └── [module].controller.ts   # API endpoints
└── routes/
    └── [module].routes.ts       # Route definitions
```

## 🔧 **Code Standards**

### **Naming Conventions**
- **Files**: kebab-case (e.g., `user-management.controller.ts`)
- **Classes**: PascalCase (e.g., `UserManagementController`)
- **Methods**: camelCase (e.g., `getAllUsers`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `DEFAULT_PAGE_SIZE`)

### **Error Handling Pattern**
```typescript
try {
  // Business logic
  const result = await this.service.methodName(data);
  return ResponseHelper.success(res, result, MessageHelper.getSuccess('MODULE', 'OPERATION_SUCCESS'));
} catch (error) {
  next(error);
}
```

### **Validation Pattern**
```typescript
@IsNotEmpty({ message: 'Field is required' })
@IsString({ message: 'Field must be a string' })
@MaxLength(100, { message: 'Field too long' })
field: string;
```

### **Service Method Pattern**
```typescript
async methodName(data: RequestDto): Promise<ResponseDto> {
  try {
    this.logInfo('Starting operation', { data });
    
    // Validation
    // Business logic
    // Database operations
    
    this.logInfo('Operation completed successfully');
    return result;
  } catch (error) {
    this.handleServiceError('methodName', error, { data });
  }
}
```

## 🧪 **Testing Requirements**

Please also create:
- [ ] Unit tests for the service layer
- [ ] Unit tests for the repository layer
- [ ] Integration tests for the controller
- [ ] Test cases for error scenarios
- [ ] Test cases for validation failures

## 📚 **Reference Files**

Use these existing files as reference for implementation patterns:
- `src/controllers/auth.controller.ts` - Authentication patterns
- `src/services/auth.service.ts` - Service layer patterns
- `src/repositories/user.repository.ts` - Repository patterns
- `src/dto/auth.dto.ts` - DTO validation patterns
- `src/routes/auth.routes.ts` - Route definition patterns

## ✅ **Final Checklist**

Before considering the API complete, ensure:
- [ ] All layers follow enterprise architecture
- [ ] Proper error handling throughout
- [ ] Comprehensive logging
- [ ] Input validation
- [ ] Swagger documentation
- [ ] TypeScript types are correct
- [ ] No linting errors
- [ ] Build passes successfully
- [ ] Tests are included and passing

---

**Note**: This prompt ensures consistency with the established enterprise architecture. Please implement all components following the patterns shown in the existing codebase.
```

## 🎯 **Quick Usage Examples**

### **For Simple CRUD API:**
```
I need to create a new API endpoint for managing [ENTITY_NAME]. Please follow the enterprise architecture standards.

**Endpoint**: POST /api/[module]/[entity]
**Purpose**: Create new [ENTITY_NAME]
**Authentication**: Required (Admin role)
**Request Body**: { "name": "string", "description": "string" }
**Response**: { "success": true, "data": { "id": 1, "name": "string" } }
```

### **For Complex Business Logic API:**
```
I need to create a new API endpoint for [COMPLEX_FUNCTIONALITY]. Please follow the enterprise architecture standards.

**Endpoint**: POST /api/[module]/[complex-operation]
**Purpose**: [Detailed description of complex business logic]
**Authentication**: Required ([SPECIFIC_ROLE])
**Business Rules**: [List specific business requirements]
**Database Operations**: [Describe data operations needed]
**Error Scenarios**: [List potential error cases]
```

### **For Reporting/Analytics API:**
```
I need to create a new API endpoint for [REPORT_NAME] analytics. Please follow the enterprise architecture standards.

**Endpoint**: GET /api/analytics/[report-name]
**Purpose**: Generate [REPORT_DESCRIPTION]
**Authentication**: Required (Analytics role)
**Query Parameters**: [List filters and pagination params]
**Response Format**: [Describe data structure]
**Performance**: [Any performance requirements]
```

---

**💡 Pro Tip**: Copy the full template above and customize it for your specific API requirements. This ensures Cursor AI has all the context needed to implement enterprise-grade APIs consistently.
