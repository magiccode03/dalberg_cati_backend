import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './environment';

/**
 * Swagger configuration options
 */
const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ConvergentView Portal Backend API',
      version: '1.0.0',
      description: `
        A comprehensive GraphQL API for data analytics with real-time features.
        
        ## Features
        - User Management with Role-based Access Control
        - Feature Management for Frontend
        - Page Management for Frontend Navigation
        - API Access Management with Rate Limiting
        - Survey Data Analytics with ClickHouse
        - Real-time Analytics and Reporting
        - File Upload and Management
        - Dashboard Management
        
        ## Authentication
        All protected endpoints require a JWT token in the Authorization header:
        \`Authorization: Bearer <your-jwt-token>\`
        
        ## Roles
        - **Super Admin (Level 3)**: Full system access with all permissions
        - **Admin (Level 2)**: Administrative access with most permissions
        - **PMT (Level 1)**: Project management and survey access
        
        ## Rate Limiting
        API endpoints have rate limits per minute. Check individual endpoint documentation for specific limits.
      `,
      contact: {
        name: 'API Support',
        email: 'support@convergentview.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Development server',
      },
      {
        url: 'https://api.convergentview.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            error: {
              type: 'string',
              example: 'Error message',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
            requestId: {
              type: 'string',
              example: 'req_1234567890_abc123',
            },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            data: {
              type: 'object',
            },
            message: {
              type: 'string',
              example: 'Operation successful',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
            requestId: {
              type: 'string',
              example: 'req_1234567890_abc123',
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com',
            },
            firstName: {
              type: 'string',
              example: 'John',
            },
            lastName: {
              type: 'string',
              example: 'Doe',
            },
            portalSlug: {
              type: 'string',
              example: 'john-doe',
            },
            role: {
              $ref: '#/components/schemas/Role',
            },
            isActive: {
              type: 'boolean',
              example: true,
            },
            lastLoginAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Role: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            name: {
              type: 'string',
              example: 'admin',
            },
            displayName: {
              type: 'string',
              example: 'Administrator',
            },
            description: {
              type: 'string',
              example: 'Administrative access with most permissions',
            },
            level: {
              type: 'integer',
              example: 2,
              description: 'Role hierarchy level (1=PMT, 2=Admin, 3=Super Admin)',
            },
            isActive: {
              type: 'boolean',
              example: true,
            },
          },
        },
        Feature: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            name: {
              type: 'string',
              example: 'user_view',
            },
            displayName: {
              type: 'string',
              example: 'View Users',
            },
            description: {
              type: 'string',
              example: 'View user accounts and profiles',
            },
            category: {
              type: 'string',
              example: 'user_management',
            },
            module: {
              type: 'string',
              example: 'frontend',
            },
            isActive: {
              type: 'boolean',
              example: true,
            },
          },
        },
        Page: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            name: {
              type: 'string',
              example: 'dashboard',
            },
            displayName: {
              type: 'string',
              example: 'Dashboard',
            },
            description: {
              type: 'string',
              example: 'Main dashboard page',
            },
            route: {
              type: 'string',
              example: '/dashboard',
            },
            component: {
              type: 'string',
              example: 'Dashboard',
            },
            isActive: {
              type: 'boolean',
              example: true,
            },
          },
        },
        ApiEndpoint: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            name: {
              type: 'string',
              example: 'user_list',
            },
            displayName: {
              type: 'string',
              example: 'List Users',
            },
            method: {
              type: 'string',
              enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
              example: 'GET',
            },
            path: {
              type: 'string',
              example: '/api/users',
            },
            category: {
              type: 'string',
              example: 'user_management',
            },
            rateLimitPerMinute: {
              type: 'integer',
              example: 100,
            },
          },
        },
        AuthPayload: {
          type: 'object',
          properties: {
            token: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            refreshToken: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            user: {
              $ref: '#/components/schemas/User',
            },
          },
        },
        HealthStatus: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              example: 'healthy',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
            databases: {
              type: 'object',
              properties: {
                mysql: {
                  type: 'boolean',
                  example: true,
                },
                analytics: {
                  type: 'boolean',
                  example: true,
                },
                overall: {
                  type: 'boolean',
                  example: true,
                },
              },
            },
            uptime: {
              type: 'number',
              example: 3600.5,
            },
            version: {
              type: 'string',
              example: '1.0.0',
            },
          },
        },
      },
      parameters: {
        PageParam: {
          name: 'page',
          in: 'query',
          description: 'Page number for pagination',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1,
          },
        },
        LimitParam: {
          name: 'limit',
          in: 'query',
          description: 'Number of items per page',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 20,
          },
        },
        SearchParam: {
          name: 'search',
          in: 'query',
          description: 'Search term for filtering',
          required: false,
          schema: {
            type: 'string',
          },
        },
        SortByParam: {
          name: 'sortBy',
          in: 'query',
          description: 'Field to sort by',
          required: false,
          schema: {
            type: 'string',
            default: 'created_at',
          },
        },
        SortOrderParam: {
          name: 'sortOrder',
          in: 'query',
          description: 'Sort order',
          required: false,
          schema: {
            type: 'string',
            enum: ['asc', 'desc'],
            default: 'desc',
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization',
      },
      {
        name: 'User Management',
        description: 'Manage users, profiles, and user-related operations',
      },
      {
        name: 'Role Management',
        description: 'Manage roles and role-based permissions',
      },
      {
        name: 'Feature Management',
        description: 'Manage system features and permissions',
      },
      {
        name: 'Page Management',
        description: 'Manage frontend pages and navigation',
      },
      {
        name: 'API Management',
        description: 'Manage API endpoints and access control',
      },
      {
        name: 'Survey Analytics',
        description: 'Survey data analytics and reporting',
      },
      {
        name: 'File Management',
        description: 'File upload and management operations',
      },
      {
        name: 'Dashboard',
        description: 'Dashboard and widget management',
      },
      {
        name: 'System',
        description: 'System health and monitoring',
      },
    ],
  },
  apis: [
    './src/routes/*.ts',
    './src/controllers/*.ts',
    './src/index.ts',
  ],
};

/**
 * Generate Swagger specification
 */
export const swaggerSpec = swaggerJsdoc(swaggerOptions);

/**
 * Swagger UI options
 */
export const swaggerUiOptions = {
  customCss: `
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info .title { color: #2c3e50; }
    .swagger-ui .scheme-container { background: #f8f9fa; padding: 15px; border-radius: 5px; }
    .swagger-ui .btn.authorize { background-color: #3498db; border-color: #3498db; }
    .swagger-ui .btn.authorize:hover { background-color: #2980b9; border-color: #2980b9; }
  `,
  customSiteTitle: 'ConvergentView Portal API Documentation',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'none',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
    tryItOutEnabled: true,
  },
};
