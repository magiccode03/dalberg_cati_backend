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
            mobile: {
              type: 'string',
              example: '+1234567890',
              description: 'User mobile phone number (required)',
              minLength: 1,
              maxLength: 15,
            },
            agency: {
              type: 'integer',
              example: 1,
              description: 'Agency ID (foreign key to agency table, required for specific roles)',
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
        SampleSizeSettings: {
          type: 'object',
          description: 'Sample size settings (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            id: {
              type: 'integer',
              example: 1,
              description: 'Setting ID',
            },
            total_sample: {
              type: 'integer',
              example: 12000,
              description: 'Total sample size',
            },
            ac_sample: {
              type: 'integer',
              example: 150,
              description: 'AC sample size',
            },
            pollingstation_sample: {
              type: 'integer',
              example: 15,
              description: 'Polling station sample size',
            },
            pollingstation_overdraft_limit: {
              type: 'integer',
              example: 5,
              description: 'Polling station overdraft limit',
            },
            enumerator_sample: {
              type: 'integer',
              example: 20,
              description: 'Enumerator sample size',
            },
            female_quota: {
              type: 'integer',
              example: 50,
              description: 'Female quota percentage',
            },
            ps_cricle_radius: {
              type: 'integer',
              example: 100,
              description: 'PS circle radius in meters',
            },
          },
        },
        SurveyDatesSettings: {
          type: 'object',
          description: 'Survey dates settings (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            id: {
              type: 'integer',
              example: 1,
              description: 'Setting ID',
            },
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
          },
        },
        ProjectThemeSettings: {
          type: 'object',
          description: 'Project themes settings (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            id: {
              type: 'integer',
              example: 1,
              description: 'Setting ID',
            },
            qc_theme: {
              type: 'string',
              example: 'Quality Control Theme',
              description: 'QC theme',
            },
            client_theme: {
              type: 'string',
              example: 'Client Theme',
              description: 'Client theme',
            },
            pmt_theme: {
              type: 'string',
              example: 'PMT Theme',
              description: 'PMT theme',
            },
            quality_theme: {
              type: 'string',
              example: 'Quality Theme',
              description: 'Quality theme',
            },
          },
        },
        QuestionTypeSettings: {
          type: 'object',
          description: 'Question type settings for SPSS file (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            id: {
              type: 'integer',
              example: 1,
              description: 'Setting ID',
            },
            json_data: {
              type: 'string',
              example: '{"form_name": "Survey Form 2024", "question_types": {...}}',
              description: 'Question type JSON data for SPSS file',
            },
          },
        },
        ReportDaysOptions: {
          type: 'object',
          description: 'Report days options (PRIMARY USED IN PMT DASHBOARD)',
          additionalProperties: {
            type: 'string',
          },
          example: {
            'all': 'All',
            'today': 'Today',
            'yesterday': 'Yesterday',
            'dby': 'Day Before Yesterday',
            'l3': 'Last 3 Days',
            'l7': 'Last 7 Days',
            'l15': 'Last 15 Days',
            'currentmonth': 'Current Month',
            'custom': 'Custom Date',
          },
        },
        ReportLevelOptions: {
          type: 'object',
          description: 'Report level options (PRIMARY USED IN PMT DASHBOARD)',
          additionalProperties: {
            type: 'string',
          },
          example: {
            '0': 'All',
            'ac': 'Ac Level',
            'interviewer': 'Interviewer Level',
            'polingstation': 'Poling Station Level',
          },
        },
        QualityReportStatusListOptions: {
          type: 'object',
          description: 'Quality report status list options (PRIMARY USED IN PMT DASHBOARD)',
          additionalProperties: {
            type: 'string',
          },
          example: {
            'autorejectstatus': 'System Fail',
            'shortinterviewstatus': 'System Fail : Short Interview',
            'duplicatemobilenumberstatus': 'System Fail: Duplicate Mobile Number',
            'noaudionomobilestatus': 'System Fail: No Auido',
            'gpsrejectedstatus': 'GPS Check Fail',
            'autorejectedstatus': 'Audio QC Fail',
            'rtastatus': 'N+W+RTA Rejected (Manually)',
          },
        },
        InterviewersList: {
          type: 'object',
          description: 'Interviewers list (PRIMARY USED IN PMT DASHBOARD)',
          additionalProperties: {
            type: 'string',
          },
          example: {
            'INT001': 'INT001',
            'INT002': 'INT002',
            'INT003': 'INT003',
          },
        },
        SupervisorsList: {
          type: 'object',
          description: 'Supervisors list (PRIMARY USED IN PMT DASHBOARD)',
          additionalProperties: {
            type: 'string',
          },
          example: {
            'SUP001': 'SUP001',
            'SUP002': 'SUP002',
            'SUP003': 'SUP003',
          },
        },
        BroadcastLogDetail: {
          type: 'object',
          description: 'Broadcast log details (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            broadcast_logs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: {
                    type: 'integer',
                    example: 1,
                    description: 'Log ID',
                  },
                  broadcast_id: {
                    type: 'string',
                    example: 'BC001',
                    description: 'Broadcast ID',
                  },
                  message: {
                    type: 'string',
                    example: 'Survey reminder message',
                    description: 'Broadcast message',
                  },
                  sent_at: {
                    type: 'string',
                    format: 'date-time',
                    example: '2025-01-25T10:30:00Z',
                    description: 'Message sent timestamp',
                  },
                  status: {
                    type: 'string',
                    example: 'sent',
                    description: 'Message status',
                  },
                  created_at: {
                    type: 'string',
                    format: 'date-time',
                    example: '2025-01-25T10:30:00Z',
                    description: 'Log creation timestamp',
                  },
                },
              },
            },
            total_logs: {
              type: 'integer',
              example: 150,
              description: 'Total number of broadcast logs',
            },
            date: {
              type: 'string',
              format: 'date',
              example: '2025-01-25',
              description: 'Date of the logs',
            },
          },
        },
        MasterPollingStationDynamicResponse: {
          type: 'object',
          description: 'Master Polling Station Dynamic response (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            id: {
              type: 'integer',
              example: 1,
              description: 'Record ID',
            },
            pc_code: {
              type: 'integer',
              example: 1,
              description: 'Parliamentary Constituency code',
            },
            ac_lot: {
              type: 'string',
              example: 'AC001-LOT01',
              description: 'AC lot identifier',
            },
            week_no: {
              type: 'integer',
              example: 1,
              description: 'Week number',
            },
            lot_no: {
              type: 'integer',
              example: 1,
              description: 'Lot number',
            },
            ac_code: {
              type: 'integer',
              example: 1,
              description: 'Assembly Constituency code',
            },
            polling_station_no: {
              type: 'string',
              example: 'PS001',
              description: 'Polling station number',
            },
            polling_station_name: {
              type: 'string',
              example: 'Central School',
              description: 'Polling station name',
            },
            gps_lng: {
              type: 'number',
              example: 77.2090,
              description: 'GPS longitude',
            },
            gps_lat: {
              type: 'number',
              example: 28.6139,
              description: 'GPS latitude',
            },
            gps: {
              type: 'string',
              example: '28.6139,77.2090',
              description: 'GPS coordinates',
            },
            polling_station_name_l2: {
              type: 'string',
              example: 'Main Campus',
              description: 'Polling station name L2',
            },
            polling_station_name_l3: {
              type: 'string',
              example: 'Building A',
              description: 'Polling station name L3',
            },
            polling_station_location: {
              type: 'string',
              example: 'Near Metro Station',
              description: 'Polling station location',
            },
            booth_no: {
              type: 'integer',
              example: 1,
              description: 'Booth number',
            },
            ps_no_location: {
              type: 'string',
              example: 'PS001-LOC001',
              description: 'PS number location',
            },
            valid_interview: {
              type: 'integer',
              example: 10,
              description: 'Valid interview count',
            },
            valid_interview_limit: {
              type: 'integer',
              example: 15,
              description: 'Valid interview limit',
            },
            gps_qc_required: {
              type: 'boolean',
              example: true,
              description: 'GPS QC required flag',
            },
            booster: {
              type: 'boolean',
              example: false,
              description: 'Booster flag',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              example: '2025-01-25T10:30:00Z',
              description: 'Creation timestamp',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              example: '2025-01-25T10:30:00Z',
              description: 'Last update timestamp',
            },
            polling_station_full_name: {
              type: 'string',
              example: 'Central School (Main Campus)',
              description: 'Computed full name',
            },
            ps_name_and_code: {
              type: 'string',
              example: 'Central School (PS001)',
              description: 'Computed name and code',
            },
          },
        },
        CreateMasterPollingStationDynamic: {
          type: 'object',
          description: 'Create Master Polling Station Dynamic request',
          properties: {
            pc_code: {
              type: 'integer',
              example: 1,
              description: 'Parliamentary Constituency code',
            },
            ac_lot: {
              type: 'string',
              example: 'AC001-LOT01',
              description: 'AC lot identifier',
            },
            week_no: {
              type: 'integer',
              example: 1,
              description: 'Week number',
            },
            lot_no: {
              type: 'integer',
              example: 1,
              description: 'Lot number',
            },
            ac_code: {
              type: 'integer',
              example: 1,
              description: 'Assembly Constituency code',
            },
            polling_station_no: {
              type: 'string',
              example: 'PS001',
              description: 'Polling station number',
            },
            polling_station_name: {
              type: 'string',
              example: 'Central School',
              description: 'Polling station name',
            },
            gps_lng: {
              type: 'number',
              example: 77.2090,
              description: 'GPS longitude',
            },
            gps_lat: {
              type: 'number',
              example: 28.6139,
              description: 'GPS latitude',
            },
            gps: {
              type: 'string',
              example: '28.6139,77.2090',
              description: 'GPS coordinates',
            },
            polling_station_name_l2: {
              type: 'string',
              example: 'Main Campus',
              description: 'Polling station name L2',
            },
            polling_station_name_l3: {
              type: 'string',
              example: 'Building A',
              description: 'Polling station name L3',
            },
            polling_station_location: {
              type: 'string',
              example: 'Near Metro Station',
              description: 'Polling station location',
            },
            booth_no: {
              type: 'integer',
              example: 1,
              description: 'Booth number',
            },
            ps_no_location: {
              type: 'string',
              example: 'PS001-LOC001',
              description: 'PS number location',
            },
            valid_interview: {
              type: 'integer',
              example: 10,
              description: 'Valid interview count',
            },
            valid_interview_limit: {
              type: 'integer',
              example: 15,
              description: 'Valid interview limit',
            },
            gps_qc_required: {
              type: 'boolean',
              example: true,
              description: 'GPS QC required flag',
            },
            booster: {
              type: 'boolean',
              example: false,
              description: 'Booster flag',
            },
          },
        },
        UpdateMasterPollingStationDynamic: {
          type: 'object',
          description: 'Update Master Polling Station Dynamic request',
          properties: {
            pc_code: {
              type: 'integer',
              example: 1,
              description: 'Parliamentary Constituency code',
            },
            ac_lot: {
              type: 'string',
              example: 'AC001-LOT01',
              description: 'AC lot identifier',
            },
            week_no: {
              type: 'integer',
              example: 1,
              description: 'Week number',
            },
            lot_no: {
              type: 'integer',
              example: 1,
              description: 'Lot number',
            },
            ac_code: {
              type: 'integer',
              example: 1,
              description: 'Assembly Constituency code',
            },
            polling_station_no: {
              type: 'string',
              example: 'PS001',
              description: 'Polling station number',
            },
            polling_station_name: {
              type: 'string',
              example: 'Central School',
              description: 'Polling station name',
            },
            gps_lng: {
              type: 'number',
              example: 77.2090,
              description: 'GPS longitude',
            },
            gps_lat: {
              type: 'number',
              example: 28.6139,
              description: 'GPS latitude',
            },
            gps: {
              type: 'string',
              example: '28.6139,77.2090',
              description: 'GPS coordinates',
            },
            polling_station_name_l2: {
              type: 'string',
              example: 'Main Campus',
              description: 'Polling station name L2',
            },
            polling_station_name_l3: {
              type: 'string',
              example: 'Building A',
              description: 'Polling station name L3',
            },
            polling_station_location: {
              type: 'string',
              example: 'Near Metro Station',
              description: 'Polling station location',
            },
            booth_no: {
              type: 'integer',
              example: 1,
              description: 'Booth number',
            },
            ps_no_location: {
              type: 'string',
              example: 'PS001-LOC001',
              description: 'PS number location',
            },
            valid_interview: {
              type: 'integer',
              example: 10,
              description: 'Valid interview count',
            },
            valid_interview_limit: {
              type: 'integer',
              example: 15,
              description: 'Valid interview limit',
            },
            gps_qc_required: {
              type: 'boolean',
              example: true,
              description: 'GPS QC required flag',
            },
            booster: {
              type: 'boolean',
              example: false,
              description: 'Booster flag',
            },
          },
        },
        BulkUpdateMasterPollingStationDynamic: {
          type: 'object',
          description: 'Bulk update Master Polling Station Dynamic request',
          required: ['ids', 'updateData'],
          properties: {
            ids: {
              type: 'array',
              items: {
                type: 'integer',
                minimum: 1,
              },
              example: [1, 2, 3, 4, 5],
              description: 'Array of record IDs to update',
            },
            updateData: {
              $ref: '#/components/schemas/UpdateMasterPollingStationDynamic',
            },
          },
        },
        BulkDeleteMasterPollingStationDynamic: {
          type: 'object',
          description: 'Bulk delete Master Polling Station Dynamic request',
          required: ['ids'],
          properties: {
            ids: {
              type: 'array',
              items: {
                type: 'integer',
                minimum: 1,
              },
              example: [1, 2, 3, 4, 5],
              description: 'Array of record IDs to delete',
            },
          },
        },
        UploadPSList: {
          type: 'object',
          description: 'Upload PS list request',
          required: ['file_path'],
          properties: {
            file_path: {
              type: 'string',
              example: '/uploads/polling_stations.csv',
              description: 'Path to the uploaded file',
            },
            skip_duplicates: {
              type: 'boolean',
              example: true,
              description: 'Skip duplicate records',
              default: true,
            },
            validate_gps: {
              type: 'boolean',
              example: true,
              description: 'Validate GPS coordinates',
              default: true,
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
          required: ['uniqueId', 'email', 'password', 'firstName', 'lastName', 'roleId', 'mobile'],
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
            mobile: {
              type: 'string',
              example: '+1234567890',
              description: 'User mobile phone number (required)',
              pattern: '^[0-9+\\-\\s()]+$',
              minLength: 1,
              maxLength: 15,
            },
            agency: {
              type: 'integer',
              example: 1,
              description: 'Agency ID (foreign key to agency table, required for specific roles)',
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
            mobile: {
              type: 'string',
              example: '+1234567890',
              description: 'User mobile phone number',
              pattern: '^[0-9+\\-\\s()]+$',
            },
            agency: {
              type: 'integer',
              example: 1,
              description: 'Agency ID (foreign key to agency table, required for specific roles)',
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
        },
        InternalDashboardRecord: {
          type: 'object',
          description: 'Internal Dashboard Record - PMT vs Client Portal data comparison',
          properties: {
            ac_code: {
              type: 'integer',
              example: 101,
              description: 'Assembly Constituency code'
            },
            ac_name: {
              type: 'string',
              example: 'Valmiki Nagar',
              description: 'Assembly Constituency name'
            },
            target_sample: {
              type: 'integer',
              example: 300,
              description: 'Target sample size for the AC'
            },
            valid_client: {
              type: 'integer',
              example: 323,
              description: 'Valid interviews from Client Portal (instance_data table)'
            },
            valid_pmt: {
              type: 'integer',
              example: 310,
              description: 'Valid interviews from PMT system (interview table with status=10)'
            },
            difference: {
              type: 'integer',
              example: -13,
              description: 'Difference between PMT and Client data (PMT - Client)'
            },
            color_code: {
              type: 'string',
              example: '#b4eed4',
              description: 'Color code for visual representation based on difference value'
            }
          }
        },
        InternalDashboardTotals: {
          type: 'object',
          description: 'Internal Dashboard Totals - Overall statistics',
          properties: {
            total_target_sample: {
              type: 'integer',
              example: 50000,
              description: 'Total target sample across all ACs'
            },
            valid_client: {
              type: 'integer',
              example: 41033,
              description: 'Total valid client data across all ACs'
            },
            valid_pmt: {
              type: 'integer',
              example: 50025,
              description: 'Total valid PMT data across all ACs'
            },
            total_difference: {
              type: 'integer',
              example: 8992,
              description: 'Total difference between PMT and Client data'
            },
            completion_percentage: {
              type: 'number',
              example: 100.05,
              description: 'Overall completion percentage'
            },
            data_sync_status: {
              type: 'string',
              enum: ['good', 'warning', 'critical'],
              example: 'good',
              description: 'Data synchronization status'
            }
          }
        },
        InternalDashboardStatistics: {
          type: 'object',
          description: 'Internal Dashboard Statistics - Key metrics for dashboard cards',
          properties: {
            total_client_data: {
              type: 'integer',
              example: 41033,
              description: 'Total client data count'
            },
            total_pmt_data: {
              type: 'integer',
              example: 50025,
              description: 'Total PMT data count'
            },
            formatted_client_data: {
              type: 'string',
              example: '41,033',
              description: 'Formatted client data with Indian number format'
            },
            formatted_pmt_data: {
              type: 'string',
              example: '50,025',
              description: 'Formatted PMT data with Indian number format'
            },
            total_acs: {
              type: 'integer',
              example: 543,
              description: 'Total number of Assembly Constituencies'
            },
            completed_acs: {
              type: 'integer',
              example: 163,
              description: 'Number of completed ACs'
            },
            in_progress_acs: {
              type: 'integer',
              example: 271,
              description: 'Number of ACs in progress'
            },
            yet_to_begin_acs: {
              type: 'integer',
              example: 109,
              description: 'Number of ACs yet to begin'
            },
            completion_percentage: {
              type: 'number',
              example: 30.0,
              description: 'AC completion percentage'
            },
            data_sync_accuracy: {
              type: 'number',
              example: 82.0,
              description: 'Data synchronization accuracy percentage'
            }
          }
        },
        ColorCodingRule: {
          type: 'object',
          description: 'Color coding rules for difference values',
          properties: {
            condition: {
              type: 'string',
              example: 'difference <= 0',
              description: 'Condition for the color rule'
            },
            color: {
              type: 'string',
              example: '#b4eed4',
              description: 'Hex color code'
            },
            description: {
              type: 'string',
              example: 'Good - No discrepancy or PMT has more data',
              description: 'Description of the color rule'
            },
            min_value: {
              type: 'number',
              example: -Infinity,
              description: 'Minimum value for the rule'
            },
            max_value: {
              type: 'number',
              example: 0,
              description: 'Maximum value for the rule'
            }
          }
        },
        ACProgressStatus: {
          type: 'object',
          description: 'AC Progress Status - Individual AC progress tracking',
          properties: {
            ac_code: {
              type: 'integer',
              example: 101,
              description: 'Assembly Constituency code'
            },
            ac_name: {
              type: 'string',
              example: 'Valmiki Nagar',
              description: 'Assembly Constituency name'
            },
            status: {
              type: 'string',
              enum: ['completed', 'in_progress', 'yet_to_begin'],
              example: 'in_progress',
              description: 'AC progress status'
            },
            completion_percentage: {
              type: 'number',
              example: 75.5,
              description: 'AC completion percentage'
            },
            target_sample: {
              type: 'integer',
              example: 300,
              description: 'Target sample for the AC'
            },
            achieved_sample: {
              type: 'integer',
              example: 226,
              description: 'Achieved sample for the AC'
            },
            remaining_sample: {
              type: 'integer',
              example: 74,
              description: 'Remaining sample for the AC'
            },
            last_interview_date: {
              type: 'string',
              format: 'date',
              example: '2025-01-25',
              description: 'Last interview date for the AC'
            },
            color_code: {
              type: 'string',
              example: '#f5bcbc',
              description: 'Color code for visual representation'
            }
          }
        },
        DataQualityMetrics: {
          type: 'object',
          description: 'Data Quality Metrics - Quality validation statistics',
          properties: {
            total_records: {
              type: 'integer',
              example: 91058,
              description: 'Total number of records'
            },
            valid_records: {
              type: 'integer',
              example: 41033,
              description: 'Number of valid records'
            },
            invalid_records: {
              type: 'integer',
              example: 50025,
              description: 'Number of invalid records'
            },
            quality_percentage: {
              type: 'number',
              example: 45.0,
              description: 'Data quality percentage'
            },
            sync_accuracy: {
              type: 'number',
              example: 82.0,
              description: 'Data synchronization accuracy'
            },
            data_consistency_score: {
              type: 'number',
              example: 75.5,
              description: 'Data consistency score'
            },
            last_validation_date: {
              type: 'string',
              format: 'date-time',
              example: '2025-01-25T10:30:00Z',
              description: 'Last validation timestamp'
            }
          }
        },
        DashboardSummary: {
          type: 'object',
          description: 'Dashboard Summary - High-level dashboard overview',
          properties: {
            total_target_sample: {
              type: 'integer',
              example: 50000,
              description: 'Total target sample'
            },
            total_valid_client: {
              type: 'integer',
              example: 41033,
              description: 'Total valid client data'
            },
            total_valid_pmt: {
              type: 'integer',
              example: 50025,
              description: 'Total valid PMT data'
            },
            total_difference: {
              type: 'integer',
              example: 8992,
              description: 'Total difference between systems'
            },
            completion_percentage: {
              type: 'number',
              example: 100.05,
              description: 'Overall completion percentage'
            },
            data_sync_status: {
              type: 'string',
              enum: ['good', 'warning', 'critical'],
              example: 'good',
              description: 'Data synchronization status'
            },
            last_updated: {
              type: 'string',
              format: 'date-time',
              example: '2025-01-25T10:30:00Z',
              description: 'Last update timestamp'
            },
            quality_metrics: {
              $ref: '#/components/schemas/DataQualityMetrics'
            }
          }
        },
        FilterOptions: {
          type: 'object',
          description: 'Filter Options - Available filter options for dropdowns',
          properties: {
            ac_codes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  ac_code: { type: 'integer', example: 101 },
                  ac_name: { type: 'string', example: 'Valmiki Nagar' }
                }
              },
              description: 'Available AC codes and names'
            },
            districts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  district_code: { type: 'integer', example: 1 },
                  district_name: { type: 'string', example: 'North Delhi' }
                }
              },
              description: 'Available districts'
            },
            pc_codes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  pc_code: { type: 'integer', example: 1 },
                  pc_name: { type: 'string', example: 'Delhi North' }
                }
              },
              description: 'Available Parliamentary Constituencies'
            },
            agencies: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  agency_id: { type: 'integer', example: 1 },
                  agency_name: { type: 'string', example: 'Survey Agency 1' }
                }
              },
              description: 'Available agencies'
            }
          }
        },
        InterviewAudioRecord: {
          type: 'object',
          description: 'Interview Audio Record - Basic interview audio information',
          properties: {
            server_token: {
              type: 'string',
              example: 'RPVb1749801098JhPk',
              description: 'Submission token from interview table'
            },
            ac_code: {
              type: 'number',
              example: 145,
              description: 'Assembly Constituency code'
            },
            ac_name: {
              type: 'string',
              example: 'Sahebpur Kamal',
              description: 'Assembly Constituency name'
            },
            interview_date: {
              type: 'string',
              format: 'date',
              example: '2025-06-12',
              description: 'Interview date'
            },
            interview_audio: {
              type: 'string',
              nullable: true,
              example: 'Available',
              description: 'Audio availability status'
            }
          }
        },
        InterviewAudioDetails: {
          type: 'object',
          description: 'Interview Audio Details - Detailed interview audio information with audio files',
          properties: {
            server_token: {
              type: 'string',
              description: 'Submission token'
            },
            server_id: {
              type: 'number',
              description: 'Server ID'
            },
            ac_code: {
              type: 'number',
              description: 'AC code'
            },
            ac_name: {
              type: 'string',
              description: 'AC name'
            },
            interview_date: {
              type: 'string',
              format: 'date',
              description: 'Interview date'
            },
            status: {
              type: 'number',
              description: 'Interview status'
            },
            audio_qc: {
              type: 'number',
              description: 'Audio QC status'
            },
            audio_qc_status: {
              type: 'number',
              description: 'Audio QC status code'
            },
            audio1: {
              type: 'string',
              nullable: true,
              description: 'Audio file 1 path'
            },
            audio2: {
              type: 'string',
              nullable: true,
              description: 'Audio file 2 path'
            },
            audio3: {
              type: 'string',
              nullable: true,
              description: 'Audio file 3 path'
            },
            audio1_status: {
              type: 'number',
              nullable: true,
              description: 'Audio 1 status'
            },
            audio2_status: {
              type: 'number',
              nullable: true,
              description: 'Audio 2 status'
            },
            audio3_status: {
              type: 'number',
              nullable: true,
              description: 'Audio 3 status'
            },
            audio_files: {
              type: 'object',
              properties: {
                audio1: {
                  type: 'object',
                  properties: {
                    filename: { type: 'string' },
                    duration: { type: 'string' },
                    status: { type: 'number' },
                    url: { type: 'string' }
                  }
                },
                audio2: {
                  type: 'object',
                  properties: {
                    filename: { type: 'string' },
                    duration: { type: 'string' },
                    status: { type: 'number' },
                    url: { type: 'string' }
                  }
                },
                audio3: {
                  type: 'object',
                  properties: {
                    filename: { type: 'string' },
                    duration: { type: 'string' },
                    status: { type: 'number' },
                    url: { type: 'string' }
                  }
                }
              }
            },
            instance_data: {
              type: 'object',
              properties: {
                audio1: { type: 'string', nullable: true },
                audio2: { type: 'string', nullable: true },
                audio3: { type: 'string', nullable: true },
                audio1_duration: { type: 'string', nullable: true },
                audio2_duration: { type: 'string', nullable: true },
                audio3_duration: { type: 'string', nullable: true }
              }
            }
          }
        },
        InterviewAudioStatistics: {
          type: 'object',
          description: 'Interview Audio Statistics - Statistical data about interview audio records',
          properties: {
            total_records: {
              type: 'number',
              description: 'Total number of records'
            },
            pending_audio_qc: {
              type: 'number',
              description: 'Records pending audio QC'
            },
            failed_audio_qc: {
              type: 'number',
              description: 'Records with failed audio QC'
            },
            passed_audio_qc: {
              type: 'number',
              description: 'Records with passed audio QC'
            },
            audio_files_available: {
              type: 'number',
              description: 'Records with audio files available'
            },
            audio_files_missing: {
              type: 'number',
              description: 'Records with missing audio files'
            }
          }
        },
        InterviewAudioSummary: {
          type: 'object',
          description: 'Interview Audio Summary - Summary information about interview audio records',
          properties: {
            total_interviews: {
              type: 'number',
              description: 'Total number of interviews'
            },
            audio_qc_pending: {
              type: 'number',
              description: 'Audio QC pending count'
            },
            audio_qc_failed: {
              type: 'number',
              description: 'Audio QC failed count'
            },
            audio_qc_passed: {
              type: 'number',
              description: 'Audio QC passed count'
            },
            audio_files_available: {
              type: 'number',
              description: 'Audio files available count'
            },
            audio_files_missing: {
              type: 'number',
              description: 'Audio files missing count'
            },
            recent_activity: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  server_token: { type: 'string' },
                  ac_name: { type: 'string' },
                  interview_date: { type: 'string' },
                  audio_qc_status: { type: 'number' }
                }
              }
            }
          }
        },
        InterviewAudioFilterOptions: {
          type: 'object',
          description: 'Interview Audio Filter Options - Available filter options for interview audio',
          properties: {
            ac_codes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  ac_code: { type: 'number' },
                  ac_name: { type: 'string' }
                }
              }
            },
            interview_dates: {
              type: 'array',
              items: {
                type: 'string',
                format: 'date'
              }
            },
            status_options: {
              type: 'array',
              items: { type: 'number' }
            },
            audio_qc_options: {
              type: 'array',
              items: { type: 'number' }
            }
          }
        },
        InterviewAudioPagination: {
          type: 'object',
          description: 'Interview Audio Pagination - Pagination information for interview audio records',
          properties: {
            page: {
              type: 'number',
              description: 'Current page number'
            },
            limit: {
              type: 'number',
              description: 'Number of records per page'
            },
            total: {
              type: 'number',
              description: 'Total number of records'
            },
            total_pages: {
              type: 'number',
              description: 'Total number of pages'
            },
            has_next: {
              type: 'boolean',
              description: 'Whether there is a next page'
            },
            has_prev: {
              type: 'boolean',
              description: 'Whether there is a previous page'
            }
          }
        },
        InterviewAudioFilters: {
          type: 'object',
          description: 'Interview Audio Filters - Filter options for interview audio queries',
          properties: {
            ac_code: {
              type: 'number',
              nullable: true,
              description: 'Filter by AC code'
            },
            interview_date: {
              type: 'string',
              format: 'date',
              nullable: true,
              description: 'Filter by interview date'
            },
            status: {
              type: 'number',
              nullable: true,
              description: 'Filter by status'
            },
            audio_qc: {
              type: 'number',
              nullable: true,
              description: 'Filter by audio QC status'
            },
            search: {
              type: 'string',
              nullable: true,
              description: 'Search term'
            },
            sort_by: {
              type: 'string',
              nullable: true,
              description: 'Sort field'
            },
            sort_order: {
              type: 'string',
              enum: ['asc', 'desc'],
              nullable: true,
              description: 'Sort order'
            },
            page: {
              type: 'number',
              minimum: 1,
              default: 1,
              description: 'Page number'
            },
            limit: {
              type: 'number',
              minimum: 1,
              maximum: 100,
              default: 10,
              description: 'Number of records per page'
            }
          }
        },
        PSCoveredReport: {
          type: 'object',
          description: 'PS Covered Report - Polling station coverage statistics (PRIMARY USED IN PMT DASHBOARD)',
          properties: {
            title: {
              type: 'string',
              example: 'PS Covered Report',
              description: 'Report title based on ps_covered type'
            },
            ps_covered_type: {
              type: 'string',
              example: 'pscovered',
              description: 'Type of PS coverage report'
            },
            total_ps_covered: {
              type: 'number',
              example: 150,
              description: 'Total number of polling stations covered'
            },
            ps_list: {
              type: 'array',
              description: 'List of polling stations with detailed metrics',
              items: {
                $ref: '#/components/schemas/PSCoveredItem'
              }
            },
            applied_filters: {
              $ref: '#/components/schemas/PSCoveredFilters'
            }
          }
        },
        PSCoveredItem: {
          type: 'object',
          description: 'PS Covered Item - Individual polling station coverage data',
          properties: {
            sr_no: {
              type: 'number',
              example: 1,
              description: 'Sequential number'
            },
            ps_code: {
              type: 'string',
              example: '001',
              description: 'Polling Station Code'
            },
            no_of_interviewers_worked: {
              type: 'number',
              example: 3,
              description: 'Count of unique interviewers'
            },
            completed_interviews: {
              type: 'number',
              example: 45,
              description: 'Total interview count'
            },
            valid_interviews: {
              type: 'number',
              example: 42,
              description: 'Completed interviews with status=10'
            },
            interviews_under_qc: {
              type: 'number',
              example: 2,
              description: 'QC pending interviews'
            },
            rejected_interviews: {
              type: 'number',
              example: 1,
              description: 'Rejected interviews'
            },
            interviewers: {
              type: 'array',
              description: 'Interviewer sub-table for each PS',
              items: {
                $ref: '#/components/schemas/PSCoveredInterviewer'
              }
            }
          }
        },
        PSCoveredInterviewer: {
          type: 'object',
          description: 'PS Covered Interviewer - Interviewer details for each polling station',
          properties: {
            interviewer_id: {
              type: 'string',
              example: 'INT001',
              description: 'Unique identifier'
            },
            full_interviews: {
              type: 'number',
              example: 15,
              description: 'Total interviews by that interviewer'
            }
          }
        },
        PSCoveredFilters: {
          type: 'object',
          description: 'PS Covered Filters - Applied filters for the report',
          properties: {
            ps_covered: {
              type: 'string',
              example: 'pscovered',
              description: 'Type of PS coverage report'
            },
            report_days: {
              type: 'string',
              example: 'all',
              description: 'Report period for data filtering'
            },
            custom_date: {
              type: 'string',
              format: 'date',
              example: '2024-01-01',
              description: 'Start date for custom period'
            },
            custom_date_end: {
              type: 'string',
              format: 'date',
              example: '2024-01-31',
              description: 'End date for custom period'
            },
            district_code: {
              type: 'string',
              example: '001',
              description: 'District filter'
            },
            ac_code: {
              type: 'number',
              example: 1,
              description: 'Assembly Constituency filter'
            },
            pc_code: {
              type: 'string',
              example: '001',
              description: 'Parliamentary Constituency filter'
            },
            interviewer_id: {
              type: 'string',
              example: 'INT001',
              description: 'Interviewer filter'
            },
            supervisor_id: {
              type: 'string',
              example: 'SUP001',
              description: 'Supervisor filter'
            },
            enumerator_id: {
              type: 'string',
              example: 'ENU001',
              description: 'Enumerator filter'
            },
            mandal_id: {
              type: 'string',
              example: 'MAN001',
              description: 'Mandal filter'
            }
          }
        },
        PSCoveredType: {
          type: 'object',
          description: 'PS Covered Type - Available PS coverage report types',
          properties: {
            value: {
              type: 'string',
              example: 'pscovered',
              description: 'PS coverage type value'
            },
            label: {
              type: 'string',
              example: 'Basic PS Coverage',
              description: 'PS coverage type label'
            },
            description: {
              type: 'string',
              example: 'Shows all polling stations with interviews',
              description: 'PS coverage type description'
            }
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
        name: 'CATI AC Details',
        description: 'CATI Database - Assembly Constituency Details Management',
      },
      {
        name: 'QC Fail Report',
        description: 'Quality Control failure statistics and reporting (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'Settings',
        description: 'System settings, configuration, and utility endpoints (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'Polling Station Dynamic',
        description: 'Master Polling Station Dynamic management (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'Progress Reports',
        description: 'Comprehensive progress and quality reports for all levels (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'Master AC',
        description: 'Assembly Constituency management with demographic data (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'Internal Dashboard',
        description: 'Internal Dashboard API for PMT vs Client Portal data comparison (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'Interview Audio',
        description: 'Interview Audio management APIs for audio QC and file management',
      },
      {
        name: 'PS Covered Reports',
        description: 'PS Covered reporting system for tracking polling station coverage statistics (PRIMARY USED IN PMT DASHBOARD)',
      },
      {
        name: 'GPS QC',
        description: 'GPS Quality Control API for reviewing and validating GPS coordinates of survey interviews',
      },
      {
        name: 'CAPI - Enumerators',
        description: 'CAPI Enumerators Management API',
      },
      {
        name: 'CATI QC Management',
        description: 'CATI Quality Control management endpoints',
      },
      {
        name: 'PDF Generation',
        description: 'West Bengal Survey Report PDF generation and download',
      },
    ],
  },
  apis: [
    './src/routes/*.ts',
    './src/routes/**/*.ts',
    './src/controllers/*.ts',
    './src/controllers/**/*.ts',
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
