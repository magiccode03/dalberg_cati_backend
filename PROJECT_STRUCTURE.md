# ConvergentView Portal Backend - Project Structure

## 🏗️ Enterprise-Grade Architecture Overview

This project follows enterprise-grade best practices with proper separation of concerns, dependency injection, and clean architecture principles.

## 📁 Directory Structure

```
src/
├── 📁 config/                    # Configuration files
│   ├── environment.ts            # Environment variables with validation
│   └── swagger.ts               # API documentation configuration
│
├── 📁 constants/                # Application constants
│   └── messages.ts              # Centralized message constants
│
├── 📁 controllers/              # HTTP request handlers (Thin layer)
│   ├── 📁 analytics/            # Analytics controllers (organized by domain)
│   │   ├── dashboard.controller.ts
│   │   ├── demographic.controller.ts
│   │   ├── gps.controller.ts
│   │   ├── qc.controller.ts
│   │   ├── reports.controller.ts
│   │   ├── settings.controller.ts
│   │   └── index.ts             # Centralized exports
│   ├── analytics.controller.ts  # Main analytics export (backward compatibility)
│   ├── auth.controller.ts       # Authentication endpoints
│   ├── role-management.controller.ts
│   ├── system.controller.ts
│   └── user-management.controller.ts
│
├── 📁 dto/                      # Data Transfer Objects (Request/Response validation)
│   ├── analytics.dto.ts         # Analytics DTOs with validation decorators
│   ├── auth.dto.ts              # Authentication DTOs
│   └── common.dto.ts            # Common DTOs
│
├── 📁 interfaces/               # TypeScript interfaces and contracts
│   ├── analytics.interfaces.ts  # Analytics domain interfaces
│   ├── auth.interfaces.ts       # Authentication interfaces
│   └── common.interfaces.ts     # Common interfaces
│
├── 📁 services/                 # Business logic layer
│   ├── analytics.service.ts     # Analytics business logic
│   ├── auth.service.ts          # Authentication business logic
│   └── common.service.ts        # Common business logic
│
├── 📁 repositories/             # Data access layer
│   ├── analytics.repository.ts  # Analytics data access
│   ├── auth.repository.ts       # Authentication data access
│   └── base.repository.ts       # Base repository with common functionality
│
├── 📁 middleware/               # Express middleware
│   ├── auth.ts                  # Authentication middleware
│   ├── validation.ts            # Request validation middleware
│   └── error-handler.ts         # Global error handling
│
├── 📁 routes/                   # Route definitions
│   ├── analytics.routes.ts      # Analytics routes
│   ├── auth.routes.ts           # Authentication routes
│   └── index.ts                 # Route aggregation
│
├── 📁 database/                 # Database configuration and utilities
│   ├── mysql.ts                 # MySQL connection pool
│   ├── analytics.ts             # Analytics database connection
│   └── index.ts                 # Database initialization
│
├── 📁 utils/                    # Utility functions
│   ├── response.ts              # Standardized API responses
│   ├── errors.ts                # Custom error classes
│   ├── logger.ts                # Application logging
│   ├── jwt.ts                   # JWT utilities
│   └── validation.ts            # Validation utilities
│
├── 📁 types/                    # TypeScript type definitions
│   ├── database.ts              # Database result types
│   ├── auth.ts                  # Authentication types
│   └── index.ts                 # Common types
│
├── 📁 schemas/                  # GraphQL schemas (if applicable)
│   ├── analytics.ts
│   ├── auth.ts
│   └── graphql.ts
│
├── 📁 resolvers/                # GraphQL resolvers (if applicable)
│   ├── analytics.ts
│   ├── auth.ts
│   └── index.ts
│
└── 📁 uploads/                  # File upload directory
```

## 🎯 Architecture Principles

### 1. **Layered Architecture**
- **Controllers**: Handle HTTP requests, validate input, delegate to services
- **Services**: Contain business logic, orchestrate repository calls
- **Repositories**: Handle data access, database queries
- **DTOs**: Validate and transform request/response data
- **Interfaces**: Define contracts and type safety

### 2. **Dependency Injection**
- Services depend on interfaces, not concrete implementations
- Easy to mock for testing
- Loose coupling between layers

### 3. **Separation of Concerns**
- Each layer has a single responsibility
- Business logic is separated from data access
- HTTP concerns are separated from business logic

### 4. **Type Safety**
- Full TypeScript support with strict typing
- Interfaces define contracts
- DTOs provide runtime validation

## 🔧 Key Components

### Controllers (Presentation Layer)
```typescript
// Example: dashboard.controller.ts
export const getDashboardOverview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // 1. Validate request using DTOs
    const validatedData = plainToClass(DashboardOverviewDto, req.query);
    await validateOrReject(validatedData);

    // 2. Delegate to service layer
    const result = await analyticsService.getDashboardOverview();

    // 3. Return standardized response
    return ResponseHelper.success(res, result, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
  } catch (error) {
    next(error);
  }
};
```

### Services (Business Logic Layer)
```typescript
// Example: analytics.service.ts
export class AnalyticsService implements IAnalyticsService {
  constructor(private analyticsRepository: IAnalyticsRepository) {}

  async getDashboardOverview(): Promise<IDashboardOverview> {
    try {
      // Business logic and orchestration
      const overview = await this.analyticsRepository.getDashboardOverview();
      
      // Additional business logic (calculations, transformations)
      return overview;
    } catch (error) {
      logger.error('Error in analytics service:', { error });
      throw new Error('Failed to retrieve dashboard overview');
    }
  }
}
```

### Repositories (Data Access Layer)
```typescript
// Example: analytics.repository.ts
export class AnalyticsRepository implements IAnalyticsRepository {
  async getDashboardOverview(): Promise<IDashboardOverview> {
    try {
      // Direct database queries
      const startDateResult = await executeAnalyticsQueryOne<{ survey_start_date: string }>(
        'SELECT survey_start_date FROM survey_setting LIMIT 1'
      );
      
      // Data transformation and return
      return {
        survey_start_date: startDateResult?.survey_start_date || null,
        // ... other fields
      };
    } catch (error) {
      logger.error('Database error:', { error });
      throw error;
    }
  }
}
```

### DTOs (Data Validation)
```typescript
// Example: analytics.dto.ts
export class DashboardOverviewDto {
  // No query parameters needed for dashboard overview
}

export class ACProgressDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(1000)
  min_sample_per_ac?: number = 10;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(10000)
  ac_sample?: number = 150;
}
```

### Interfaces (Contracts)
```typescript
// Example: analytics.interfaces.ts
export interface IAnalyticsService {
  getDashboardOverview(): Promise<IDashboardOverview>;
  getStatusBreakdown(): Promise<IStatusBreakdown>;
  // ... other methods
}

export interface IAnalyticsRepository {
  getDashboardOverview(): Promise<IDashboardOverview>;
  getStatusBreakdown(): Promise<IStatusBreakdown>;
  // ... other methods
}
```

## 🚀 Benefits of This Architecture

### 1. **Maintainability**
- Clear separation of concerns
- Easy to locate and modify specific functionality
- Reduced coupling between components

### 2. **Testability**
- Each layer can be tested independently
- Easy to mock dependencies
- Business logic is isolated from infrastructure

### 3. **Scalability**
- Easy to add new features
- Can scale different layers independently
- Supports microservices migration

### 4. **Type Safety**
- Compile-time error detection
- Better IDE support and autocomplete
- Reduced runtime errors

### 5. **Team Development**
- Multiple developers can work on different layers
- Clear contracts through interfaces
- Reduced merge conflicts

## 📋 Development Guidelines

### 1. **Controller Guidelines**
- Keep controllers thin - delegate to services
- Use DTOs for request validation
- Handle errors appropriately
- Return standardized responses

### 2. **Service Guidelines**
- Contain all business logic
- Don't access databases directly
- Use interfaces for dependencies
- Handle business rule validation

### 3. **Repository Guidelines**
- Handle only data access
- Use parameterized queries
- Return typed results
- Handle database-specific errors

### 4. **DTO Guidelines**
- Validate all input data
- Use appropriate decorators
- Transform data types
- Provide default values

### 5. **Interface Guidelines**
- Define clear contracts
- Use descriptive method names
- Include proper return types
- Document complex parameters

## 🔄 Data Flow

```
HTTP Request → Controller → DTO Validation → Service → Repository → Database
                    ↓
HTTP Response ← Controller ← Service ← Repository ← Database
```

## 🧪 Testing Strategy

### 1. **Unit Tests**
- Test each layer independently
- Mock dependencies
- Test business logic thoroughly

### 2. **Integration Tests**
- Test service-repository interactions
- Test database queries
- Test API endpoints

### 3. **End-to-End Tests**
- Test complete user workflows
- Test API integration
- Test error scenarios

## 📈 Performance Considerations

### 1. **Database Optimization**
- Use connection pooling
- Optimize queries
- Use appropriate indexes
- Implement caching where needed

### 2. **Memory Management**
- Use proper TypeScript types
- Avoid memory leaks
- Implement proper error handling

### 3. **API Performance**
- Implement pagination
- Use appropriate HTTP status codes
- Optimize response sizes

This architecture ensures the project is maintainable, scalable, and follows enterprise-grade best practices.
