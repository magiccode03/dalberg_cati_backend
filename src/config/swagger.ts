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
        - Survey Data Analytics with ClickHouse
        - Real-time Analytics and Reporting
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
        DashboardOverview: {
          type: 'object',
          description: 'Dashboard overview statistics (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            survey_start_date: {
              type: 'string',
              format: 'date',
              example: '2025-04-05',
              description: 'Survey start date',
            },
            survey_end_date: {
              type: 'string',
              format: 'date',
              example: '2025-09-24',
              description: 'Survey end date',
            },
            total_no_of_days: {
              type: 'integer',
              example: 172,
              description: 'Total number of days in survey period',
            },
            total_sample_to_be_achieved: {
              type: 'integer',
              example: 12000,
              description: 'Total sample size target',
            },
            total_interviews_conducted: {
              type: 'integer',
              example: 105772,
              description: 'Total interviews conducted',
            },
            total_valid_interviews: {
              type: 'integer',
              example: 50025,
              description: 'Total valid interviews',
            },
            balance_sample_to_be_achieved: {
              type: 'integer',
              example: -38025,
              description: 'Remaining sample to be achieved',
            },
            interviewers_on_field: {
              type: 'integer',
              example: 657,
              description: 'Number of active interviewers',
            },
            total_rejections: {
              type: 'integer',
              example: 55747,
              description: 'Total rejected interviews',
            },
          },
        },
        StatusBreakdown: {
          type: 'object',
          description: 'Interview status breakdown (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            gps_check_pending: {
              type: 'integer',
              example: 0,
              description: 'Interviews pending GPS check',
            },
            under_qc: {
              type: 'integer',
              example: 0,
              description: 'Interviews under quality control',
            },
            due_to_auto_checks: {
              type: 'integer',
              example: 6020,
              description: 'Rejections due to auto checks (short interviews + repeated numbers)',
            },
            due_to_tbc: {
              type: 'integer',
              example: 0,
              description: 'Rejections due to TBC',
            },
            due_to_gps_checks: {
              type: 'integer',
              example: 0,
              description: 'Rejections due to GPS checks',
            },
            interviews_without_phone: {
              type: 'integer',
              example: 0,
              description: 'Interviews without phone numbers',
            },
          },
        },
        ACProgress: {
          type: 'object',
          description: 'Assembly Constituency progress (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            acs_yet_to_start: {
              type: 'integer',
              example: 9,
              description: 'ACs yet to start',
            },
            acs_in_progress: {
              type: 'integer',
              example: 178,
              description: 'ACs in progress',
            },
            acs_completed: {
              type: 'integer',
              example: 56,
              description: 'ACs completed',
            },
            min_sample_per_ac: {
              type: 'integer',
              example: 10,
              description: 'Minimum sample per AC to consider as started',
            },
            ac_sample: {
              type: 'integer',
              example: 150,
              description: 'Target sample per AC to consider as completed',
            },
          },
        },
        PollingStations: {
          type: 'object',
          description: 'Polling stations progress (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            total_polling_stations_sampled: {
              type: 'integer',
              example: 520,
              description: 'Total polling stations sampled',
            },
            polling_stations_yet_to_start: {
              type: 'integer',
              example: -4154,
              description: 'Polling stations yet to start',
            },
            polling_stations_in_progress: {
              type: 'integer',
              example: 3806,
              description: 'Polling stations in progress',
            },
            polling_stations_completed: {
              type: 'integer',
              example: 4674,
              description: 'Polling stations completed',
            },
            ps_sample: {
              type: 'integer',
              example: 15,
              description: 'Target sample per polling station',
            },
          },
        },
        SurveyDates: {
          type: 'object',
          description: 'Survey dates information (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            survey_start_date: {
              type: 'string',
              format: 'date',
              example: '2025-04-05',
              description: 'Survey start date',
            },
            survey_end_date: {
              type: 'string',
              format: 'date',
              example: '2025-09-24',
              description: 'Survey end date',
            },
            total_no_of_days: {
              type: 'integer',
              example: 172,
              description: 'Total number of days in survey period',
            },
          },
        },
        SampleStatistics: {
          type: 'object',
          description: 'Sample statistics (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            total_sample_to_be_achieved: {
              type: 'integer',
              example: 12000,
              description: 'Total sample size target',
            },
            total_interviews_conducted: {
              type: 'integer',
              example: 105772,
              description: 'Total interviews conducted',
            },
            total_valid_interviews: {
              type: 'integer',
              example: 50025,
              description: 'Total valid interviews',
            },
            balance_sample_to_be_achieved: {
              type: 'integer',
              example: -38025,
              description: 'Remaining sample to be achieved',
            },
          },
        },
        QCFailReport: {
          type: 'object',
          description: 'QC Fail Report data (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            qc_fail_report: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  row_label: {
                    type: 'string',
                    example: 'Survey Conversation can be heard',
                    description: 'Audio QC status label',
                  },
                  audio1_status: {
                    type: 'integer',
                    example: 1,
                    description: 'Audio QC status code',
                  },
                  completed_interviews: {
                    type: 'integer',
                    example: 63012,
                    description: 'Total completed interviews',
                  },
                  passed: {
                    type: 'integer',
                    example: 52600,
                    description: 'Passed interviews',
                  },
                  rejected: {
                    type: 'integer',
                    example: 10412,
                    description: 'Rejected interviews',
                  },
                  rejection_breakdown: {
                    type: 'object',
                    description: 'Breakdown of rejections by level',
                    properties: {
                      rejection_level_1: { type: 'integer', example: 0 },
                      rejection_level_2: { type: 'integer', example: 3498 },
                      rejection_level_3: { type: 'integer', example: 586 },
                      rejection_level_4: { type: 'integer', example: 3201 },
                      rejection_level_5: { type: 'integer', example: 1093 },
                      rejection_level_6: { type: 'integer', example: 1280 },
                      rejection_level_7: { type: 'integer', example: 754 },
                    },
                  },
                  no_audio: {
                    type: 'integer',
                    example: 0,
                    description: 'No audio rejected interviews',
                  },
                },
              },
            },
            grand_total: {
              type: 'object',
              description: 'Grand total statistics',
              properties: {
                completed_interviews: { type: 'integer', example: 90653 },
                passed: { type: 'integer', example: 53097 },
                rejected: { type: 'integer', example: 37556 },
                rejection_breakdown: {
                  type: 'object',
                  properties: {
                    rejection_level_1: { type: 'integer', example: 24789 },
                    rejection_level_2: { type: 'integer', example: 5381 },
                    rejection_level_3: { type: 'integer', example: 641 },
                    rejection_level_4: { type: 'integer', example: 3390 },
                    rejection_level_5: { type: 'integer', example: 1183 },
                    rejection_level_6: { type: 'integer', example: 1340 },
                    rejection_level_7: { type: 'integer', example: 763 },
                  },
                },
                no_audio: { type: 'integer', example: 1602 },
              },
            },
          },
        },
        ReQCFailReport: {
          type: 'object',
          description: 'Re-QC Fail Report data (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            reqc_fail_report: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  row_label: {
                    type: 'string',
                    example: 'Survey conversation can be heard',
                    description: 'Re-QC audio status label',
                  },
                  qc_recheck_audio_value: {
                    type: 'integer',
                    example: 1,
                    description: 'Re-QC audio status code',
                  },
                  completed_interviews: {
                    type: 'integer',
                    example: 18168,
                    description: 'Total completed Re-QC interviews',
                  },
                  passed: {
                    type: 'integer',
                    example: 16657,
                    description: 'Passed Re-QC interviews',
                  },
                  rejected: {
                    type: 'integer',
                    example: 1511,
                    description: 'Rejected Re-QC interviews',
                  },
                  rejection_breakdown: {
                    type: 'object',
                    description: 'Breakdown of Re-QC rejections by level',
                    properties: {
                      rejection_level_1: { type: 'integer', example: 0 },
                      rejection_level_2: { type: 'integer', example: 282 },
                      rejection_level_3: { type: 'integer', example: 43 },
                      rejection_level_4: { type: 'integer', example: 372 },
                      rejection_level_5: { type: 'integer', example: 174 },
                      rejection_level_6: { type: 'integer', example: 130 },
                      rejection_level_7: { type: 'integer', example: 77 },
                      rejection_level_8: { type: 'integer', example: 432 },
                    },
                  },
                  no_audio: {
                    type: 'integer',
                    example: 0,
                    description: 'No audio rejected Re-QC interviews',
                  },
                },
              },
            },
            grand_total: {
              type: 'object',
              description: 'Grand total Re-QC statistics',
              properties: {
                completed_interviews: { type: 'integer', example: 19140 },
                passed: { type: 'integer', example: 16676 },
                rejected: { type: 'integer', example: 2464 },
                rejection_breakdown: {
                  type: 'object',
                  properties: {
                    rejection_level_1: { type: 'integer', example: 833 },
                    rejection_level_2: { type: 'integer', example: 374 },
                    rejection_level_3: { type: 'integer', example: 45 },
                    rejection_level_4: { type: 'integer', example: 381 },
                    rejection_level_5: { type: 'integer', example: 185 },
                    rejection_level_6: { type: 'integer', example: 135 },
                    rejection_level_7: { type: 'integer', example: 78 },
                    rejection_level_8: { type: 'integer', example: 432 },
                  },
                },
                no_audio: { type: 'integer', example: 4 },
              },
            },
          },
        },
        CombinedQCReport: {
          type: 'object',
          description: 'Combined QC and Re-QC Fail Report data (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            qc_fail_report: {
              $ref: '#/components/schemas/QCFailReport',
            },
            reqc_fail_report: {
              $ref: '#/components/schemas/ReQCFailReport',
            },
            summary: {
              type: 'object',
              description: 'Summary statistics',
              properties: {
                total_qc_interviews: {
                  type: 'integer',
                  example: 90653,
                  description: 'Total QC interviews',
                },
                total_reqc_interviews: {
                  type: 'integer',
                  example: 19140,
                  description: 'Total Re-QC interviews',
                },
                overall_pass_rate: {
                  type: 'number',
                  example: 58.6,
                  description: 'Overall pass rate percentage',
                },
                overall_reject_rate: {
                  type: 'number',
                  example: 41.4,
                  description: 'Overall reject rate percentage',
                },
              },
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
        CreateRoleInput: {
          type: 'object',
          required: ['name', 'displayName', 'level'],
          properties: {
            name: {
              type: 'string',
              example: 'data_analyst',
              description: 'Unique role name (lowercase, no spaces)',
              minLength: 1,
              maxLength: 50,
            },
            displayName: {
              type: 'string',
              example: 'Data Analyst',
              description: 'Human-readable role name',
              minLength: 1,
              maxLength: 100,
            },
            description: {
              type: 'string',
              example: 'Role for data analysis and reporting',
              description: 'Role description',
              maxLength: 500,
            },
            level: {
              type: 'integer',
              example: 2,
              description: 'Role hierarchy level (1=PMT, 2=Admin, 3=Super Admin)',
              minimum: 1,
              maximum: 10,
            },
            isActive: {
              type: 'boolean',
              example: true,
              description: 'Whether the role is active',
              default: true,
            },
          },
        },
        UpdateRoleInput: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              example: 'senior_data_analyst',
              description: 'Unique role name (lowercase, no spaces)',
              minLength: 1,
              maxLength: 50,
            },
            displayName: {
              type: 'string',
              example: 'Senior Data Analyst',
              description: 'Human-readable role name',
              minLength: 1,
              maxLength: 100,
            },
            description: {
              type: 'string',
              example: 'Updated role for senior data analysis',
              description: 'Role description',
              maxLength: 500,
            },
            level: {
              type: 'integer',
              example: 3,
              description: 'Role hierarchy level (1=PMT, 2=Admin, 3=Super Admin)',
              minimum: 1,
              maximum: 10,
            },
            isActive: {
              type: 'boolean',
              example: true,
              description: 'Whether the role is active',
            },
          },
        },
        CreateUserInput: {
          type: 'object',
          required: ['uniqueId', 'email', 'password', 'firstName', 'lastName', 'roleId'],
          properties: {
            uniqueId: {
              type: 'string',
              example: 'USER001',
              description: 'Unique alphanumeric ID for the user',
              minLength: 1,
              maxLength: 50,
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john.doe@example.com',
              description: 'User email address',
            },
            password: {
              type: 'string',
              example: 'SecurePassword123!',
              description: 'User password (minimum 8 characters)',
              minLength: 8,
            },
            firstName: {
              type: 'string',
              example: 'John',
              description: 'User first name',
              minLength: 1,
              maxLength: 100,
            },
            lastName: {
              type: 'string',
              example: 'Doe',
              description: 'User last name',
              minLength: 1,
              maxLength: 100,
            },
            portalSlug: {
              type: 'string',
              example: 'john-doe',
              description: 'URL-friendly user identifier (auto-generated if not provided)',
            },
            roleId: {
              type: 'integer',
              example: 2,
              description: 'Role ID for the user',
              minimum: 1,
            },
          },
        },
        UpdateUserInput: {
          type: 'object',
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'john.smith@example.com',
              description: 'User email address',
            },
            firstName: {
              type: 'string',
              example: 'John',
              description: 'User first name',
              minLength: 1,
              maxLength: 100,
            },
            lastName: {
              type: 'string',
              example: 'Smith',
              description: 'User last name',
              minLength: 1,
              maxLength: 100,
            },
            portalSlug: {
              type: 'string',
              example: 'john-smith',
              description: 'URL-friendly user identifier',
            },
            roleId: {
              type: 'integer',
              example: 3,
              description: 'Role ID for the user',
              minimum: 1,
            },
            isActive: {
              type: 'boolean',
              example: true,
              description: 'Whether the user account is active',
            },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              example: 1,
              description: 'Current page number',
            },
            limit: {
              type: 'integer',
              example: 10,
              description: 'Number of items per page',
            },
            total: {
              type: 'integer',
              example: 100,
              description: 'Total number of items',
            },
            totalPages: {
              type: 'integer',
              example: 10,
              description: 'Total number of pages',
            },
          },
        },
        MasterAC: {
          type: 'object',
          properties: {
            ac_code: { type: 'integer', example: 71 },
            ac_name: { type: 'string', example: 'Bihariganj' },
            district_code: { type: 'integer', example: 1 },
            district_name: { type: 'string', example: 'Patna' },
            pc_code: { type: 'integer', example: 1 },
            pc_name: { type: 'string', example: 'Patna Sahib' },
            agency_id: { type: 'integer', example: 1 },
            agency_name: { type: 'string', example: 'Agency Name' },
            acnameandcode: { type: 'string', example: 'Bihariganj (71)' },
            male: { type: 'integer', example: 50000 },
            female: { type: 'integer', example: 45000 },
            total_electorate: { type: 'integer', example: 96000 },
            rural: { type: 'integer', example: 60000 },
            urban: { type: 'integer', example: 36000 },
            sc: { type: 'integer', example: 15000 },
            st: { type: 'integer', example: 5000 },
            general_obc: { type: 'integer', example: 76000 },
            hindu: { type: 'integer', example: 80000 },
            muslim: { type: 'integer', example: 15000 },
            christian: { type: 'integer', example: 1000 },
            current_mla: { type: 'string', example: 'John Doe' },
            ac_target: { type: 'integer', example: 1000 },
            total_interviews: { type: 'integer', example: 500 },
            valid_interviews: { type: 'integer', example: 400 },
            rejected_interviews: { type: 'integer', example: 50 },
            under_qc_interviews: { type: 'integer', example: 50 }
          }
        },
        MasterACCreate: {
          type: 'object',
          required: ['ac_code', 'ac_name', 'district_code', 'district_name', 'pc_code', 'pc_name', 'agency_id'],
          properties: {
            ac_code: { type: 'integer', example: 71 },
            ac_name: { type: 'string', example: 'Bihariganj' },
            district_code: { type: 'integer', example: 1 },
            district_name: { type: 'string', example: 'Patna' },
            pc_code: { type: 'integer', example: 1 },
            pc_name: { type: 'string', example: 'Patna Sahib' },
            agency_id: { type: 'integer', example: 1 },
            male: { type: 'integer', example: 50000 },
            female: { type: 'integer', example: 45000 },
            total_electorate: { type: 'integer', example: 96000 },
            current_mla: { type: 'string', example: 'John Doe' },
            ac_target: { type: 'integer', example: 1000 }
          }
        },
        MasterACUpdate: {
          type: 'object',
          properties: {
            ac_name: { type: 'string', example: 'Bihariganj' },
            district_code: { type: 'integer', example: 1 },
            district_name: { type: 'string', example: 'Patna' },
            pc_code: { type: 'integer', example: 1 },
            pc_name: { type: 'string', example: 'Patna Sahib' },
            agency_id: { type: 'integer', example: 1 },
            male: { type: 'integer', example: 50000 },
            female: { type: 'integer', example: 45000 },
            total_electorate: { type: 'integer', example: 96000 },
            current_mla: { type: 'string', example: 'John Doe' },
            ac_target: { type: 'integer', example: 1000 }
          }
        },
        MasterACCaste: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            ac_code: { type: 'integer', example: 71 },
            caste_name: { type: 'string', example: 'General' },
            absoulte_caste: { type: 'string', example: 'General' },
            caste: { type: 'string', example: 'General' },
            rank: { type: 'integer', example: 1 },
            caste_code: { type: 'string', example: 'GEN' },
            castecode: { type: 'string', example: 'GEN' },
            minsample: { type: 'integer', example: 100 }
          }
        },
        MasterPollingStation: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            pc_code: { type: 'integer', example: 15 },
            ac_code: { type: 'integer', example: 71 },
            polling_station_no: { type: 'string', example: '111' },
            polling_station_name: { type: 'string', example: 'Primary School, Rajani Milik' },
            polling_station_name_l2: { type: 'string', example: 'प्राथमिक विद्यालय, राजनी मिलिक' },
            gps_lng: { type: 'number', example: 85.123456 },
            gps_lat: { type: 'number', example: 25.654321 },
            gps: { type: 'string', example: '25.654321,85.123456' },
            ac_name: { type: 'string', example: 'Bihariganj' },
            district_name: { type: 'string', example: 'Patna' },
            zone_name: { type: 'string', example: 'Tirhut' },
            pc_name: { type: 'string', example: 'Patna Sahib' },
            agency_name: { type: 'string', example: 'Agency Name' }
          }
        },
        GPSMapData: {
          type: 'object',
          properties: {
            server_id: { type: 'integer', example: 302275 },
            gps: { type: 'string', example: '25.654321,85.123456' },
            gps_lat: { type: 'number', example: 25.654321 },
            gps_lng: { type: 'number', example: 85.123456 },
            status: { type: 'integer', example: 10 },
            app_instance_id: { type: 'string', example: '9b565985d11c4d77' },
            start_time: { type: 'string', example: '2025-06-17 10:30:00' },
            interviewer_id: { type: 'string', example: '935' },
            interview_date: { type: 'string', example: '2025-06-17' },
            ac_code: { type: 'integer', example: 141 },
            ps_code: { type: 'integer', example: 111 },
            sample_type: { type: 'integer', example: 1 },
            ac_name: { type: 'string', example: 'Cheria Bariarpur' },
            district_name: { type: 'string', example: 'Patna' },
            polling_station_name: { type: 'string', example: 'Utkramit Madhya Vidyalaya, Shekha Tola' }
          }
        },
        PollingStationGPS: {
          type: 'object',
          properties: {
            polling_station_no: { type: 'integer', example: 111 },
            polling_station_name: { type: 'string', example: 'Primary School, Rajani Milik' },
            gps_lat: { type: 'number', example: 25.654321 },
            gps_lng: { type: 'number', example: 85.123456 },
            ac_code: { type: 'integer', example: 141 },
            ac_name: { type: 'string', example: 'Cheria Bariarpur' }
          }
        },
        InterviewDetail: {
          type: 'object',
          properties: {
            server_id: { type: 'integer', example: 302275 },
            gps: { type: 'string', example: '25.654321,85.123456' },
            status: { type: 'integer', example: 10 },
            start_time: { type: 'string', example: '2025-06-17 10:30:00' },
            interviewer_id: { type: 'string', example: '935' },
            interview_date: { type: 'string', example: '2025-06-17' },
            ac_code: { type: 'integer', example: 141 },
            ps_code: { type: 'integer', example: 111 },
            sample_type: { type: 'integer', example: 1 },
            ac_name: { type: 'string', example: 'Cheria Bariarpur' },
            district_name: { type: 'string', example: 'Patna' },
            polling_station_name: { type: 'string', example: 'Utkramit Madhya Vidyalaya, Shekha Tola' }
          }
        }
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
        name: 'System',
        description: 'System health and monitoring',
      },
      {
        name: 'Analytics',
        description: 'Dashboard analytics and survey data (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'QC Fail Report',
        description: 'Quality Control failure statistics and reporting (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'Master AC',
        description: 'Assembly Constituency management with demographic data (PRIMARY USED IN PMT DASHBOARD)',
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
