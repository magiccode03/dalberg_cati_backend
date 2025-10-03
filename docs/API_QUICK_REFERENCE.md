# API Development Quick Reference

## 🚀 **Quick API Request Templates**

### **1. Simple CRUD API**
```
Create a [ENTITY] management API with full CRUD operations following enterprise standards.

**Entity**: [EntityName]
**Endpoints**: 
- GET /api/[module]/[entity] - List all
- GET /api/[module]/[entity]/:id - Get by ID  
- POST /api/[module]/[entity] - Create
- PUT /api/[module]/[entity]/:id - Update
- DELETE /api/[module]/[entity]/:id - Delete

**Authentication**: [Required/Optional]
**Role**: [Admin/User/etc]
**Fields**: [List main fields]
```

### **2. Authentication API**
```
Create authentication API endpoints following enterprise standards.

**Endpoints**:
- POST /api/auth/login - User login
- POST /api/auth/register - User registration
- POST /api/auth/refresh - Refresh token
- POST /api/auth/logout - User logout
- GET /api/auth/me - Get current user

**Security**: JWT tokens, password hashing, validation
**Response**: Standard auth response format
```

### **3. Analytics/Reporting API**
```
Create analytics API for [REPORT_TYPE] following enterprise standards.

**Endpoint**: GET /api/analytics/[report-name]
**Purpose**: [Report description]
**Filters**: [List available filters]
**Pagination**: Required
**Authentication**: Analytics role required
**Response**: [Describe data structure]
```

### **4. File Upload API**
```
Create file upload API following enterprise standards.

**Endpoint**: POST /api/[module]/upload
**Purpose**: Upload [file type] files
**File Types**: [Allowed file types]
**Size Limit**: [Maximum file size]
**Storage**: [Local/Cloud storage]
**Response**: File metadata and URL
```

### **5. Search/Filter API**
```
Create search API for [ENTITY] following enterprise standards.

**Endpoint**: GET /api/[module]/search
**Purpose**: Search and filter [ENTITY]
**Query Parameters**: [List search parameters]
**Pagination**: Required
**Sorting**: [Available sort options]
**Response**: Paginated results with metadata
```

## 📋 **Common Field Patterns**

### **Standard Entity Fields**
```typescript
interface BaseEntity {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  createdBy?: number;
  updatedBy?: number;
}
```

### **Pagination Fields**
```typescript
interface PaginationParams {
  page?: number;      // Default: 1
  limit?: number;     // Default: 10
  sortBy?: string;    // Field to sort by
  sortOrder?: 'ASC' | 'DESC'; // Default: ASC
}
```

### **Search/Filter Fields**
```typescript
interface SearchFilters {
  search?: string;    // General search term
  status?: string;    // Filter by status
  dateFrom?: string;  // Date range start
  dateTo?: string;    // Date range end
  // Add specific filters as needed
}
```

## 🔧 **Quick Implementation Patterns**

### **Controller Method Pattern**
```typescript
public methodName = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Validation
    const data = req.body as RequestDto;
    
    // Business logic
    const result = await this.service.methodName(data, req.user?.id);
    
    // Response
    return ResponseHelper.success(res, result, MessageHelper.getSuccess('MODULE', 'OPERATION_SUCCESS'));
  } catch (error) {
    next(error);
  }
};
```

### **Service Method Pattern**
```typescript
async methodName(data: RequestDto, userId?: number): Promise<ResponseDto> {
  try {
    this.logInfo('Starting operation', { data, userId });
    
    // Validation
    // Business logic
    const result = await this.repository.methodName(data);
    
    this.logInfo('Operation completed successfully');
    return result;
  } catch (error) {
    this.handleServiceError('methodName', error, { data, userId });
  }
}
```

### **Repository Method Pattern**
```typescript
async methodName(data: RequestDto): Promise<ResponseDto> {
  try {
    const result = await this.executeQuery(`
      SELECT * FROM table_name 
      WHERE condition = ?
    `, [data.value]);
    
    return result;
  } catch (error) {
    this.handleDatabaseError(error, 'methodName');
  }
}
```

## 📝 **DTO Validation Patterns**

### **Basic Validation**
```typescript
export class CreateEntityDto {
  @IsNotEmpty({ message: 'Name is required' })
  @IsString({ message: 'Name must be a string' })
  @MaxLength(100, { message: 'Name too long' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MaxLength(500, { message: 'Description too long' })
  description?: string;

  @IsOptional()
  @IsBoolean({ message: 'Active must be boolean' })
  isActive?: boolean;
}
```

### **Complex Validation**
```typescript
export class UpdateEntityDto {
  @IsNotEmpty({ message: 'ID is required' })
  @IsNumber({}, { message: 'ID must be a number' })
  id: number;

  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @MaxLength(100, { message: 'Name too long' })
  name?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Invalid email format' })
  email?: string;

  @IsOptional()
  @IsEnum(['active', 'inactive'], { message: 'Invalid status' })
  status?: string;
}
```

## 🚨 **Error Response Patterns**

### **Standard Error Responses**
```typescript
// Validation Error
ResponseHelper.validationError(res, validationErrors);

// Not Found Error
ResponseHelper.notFound(res, MessageHelper.getError('MODULE', 'NOT_FOUND'));

// Unauthorized Error
ResponseHelper.unauthorized(res, MessageHelper.getError('AUTH', 'UNAUTHORIZED'));

// Forbidden Error
ResponseHelper.forbidden(res, MessageHelper.getError('MODULE', 'INSUFFICIENT_PERMISSIONS'));

// Server Error
ResponseHelper.error(res, MessageHelper.getError('MODULE', 'INTERNAL_ERROR'), 500);
```

## 📊 **Response Format Standards**

### **Success Response**
```typescript
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### **Error Response**
```typescript
{
  "success": false,
  "message": "Error message",
  "error": {
    "code": "ERROR_CODE",
    "details": "Detailed error information"
  }
}
```

## 🧪 **Testing Patterns**

### **Service Test Pattern**
```typescript
describe('ServiceName', () => {
  let service: ServiceName;
  let mockRepository: jest.Mocked<RepositoryName>;

  beforeEach(() => {
    mockRepository = createMockRepository();
    service = new ServiceName(mockRepository);
  });

  describe('methodName', () => {
    it('should handle success case', async () => {
      // Arrange
      const input = { field: 'value' };
      const expectedOutput = { result: 'success' };
      mockRepository.methodName.mockResolvedValue(expectedOutput);

      // Act
      const result = await service.methodName(input);

      // Assert
      expect(result).toEqual(expectedOutput);
      expect(mockRepository.methodName).toHaveBeenCalledWith(input);
    });
  });
});
```

## 🎯 **Quick Copy-Paste Templates**

### **Complete API Request**
```
Create a [FUNCTIONALITY] API following enterprise standards:

**Endpoint**: [METHOD] /api/[module]/[endpoint]
**Purpose**: [Description]
**Authentication**: [Required/Optional]
**Role**: [Specific role if needed]
**Request**: [Describe request structure]
**Response**: [Describe response structure]
**Business Rules**: [List any specific requirements]
**Validation**: [List validation requirements]

Please implement all layers (DTO, Interface, Repository, Service, Controller, Routes) following the established patterns.
```

### **Update Existing API**
```
Update the [EXISTING_API] to add [NEW_FUNCTIONALITY] following enterprise standards:

**Current Endpoint**: [Existing endpoint]
**New Requirements**: [List new requirements]
**Changes Needed**: [Describe what needs to be modified]
**Backward Compatibility**: [Maintain existing functionality]

Please update all relevant layers while maintaining existing functionality.
```

---

**💡 Usage**: Copy any of these templates and customize them for your specific API requirements. This ensures consistent, enterprise-grade API development every time!
