import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { createServer } from 'http';
import path from 'path';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { typeDefs } from '@/schemas/graphql';
import { resolvers } from '@/resolvers/index';
import { createGraphQLContext } from '@/middleware/auth';
import { initializeDatabases, closeDatabases } from '@/database';
import { env, corsConfig } from '@/config/environment';
import { swaggerSpec, swaggerUiOptions } from '@/config/swagger';
import { logger } from '@/utils/logger';
import { addRequestId, errorHandler } from '@/utils/response';

// Import routes
import authRoutes from '@/routes/auth.routes';
import roleManagementRoutes from '@/routes/role-management.routes';
import userManagementRoutes from '@/routes/user-management.routes';
import systemRoutes from '@/routes/system.routes';
import analyticsRoutes from '@/routes/analytics.routes';
import pollingStationDynamicRoutes from '@/routes/polling-station-dynamic.routes';
import catiAcDetailRoutes from '@/routes/cati-ac-detail.routes';
import catiSurveyCallingInterviewRoutes from '@/routes/cati-survey-calling-interview.routes';
import telecallerPerformanceRoutes from '@/routes/telecaller-performance.routes';
import telecallerWiseDataRoutes from '@/routes/telecaller-wise-data.routes';
import telecallerMetricsRoutes from '@/routes/telecaller-metrics.routes';
import telecallerSummaryRoutes from '@/routes/telecaller-summary.routes';
import catiDashboardRoutes from '@/routes/cati-dashboard.routes';
import catiAcProgressReportRoutes from '@/routes/cati-ac-progress-report.routes';
import teleformUserRoutes from '@/routes/teleform-user.routes';
import dataEntryUserRoutes from '@/routes/data-entry-user.routes';
import webhookRoutes from '@/routes/webhook.routes';
import clickToCallRoutes from '@/routes/click-to-call.routes';
import findingsRoutes from '@/routes/fd/findings.routes';
import internalDashboardRoutes from '@/routes/fd/internal-dashboard.routes';
import interviewAudioRoutes from '@/routes/fd/interviewaudio.routes';
import dataqualityRoutes from '@/routes/dataquality/dataquality.routes';
import psCoveredRoutes from '@/routes/ps-covered.routes';
import debugRoutes from '@/routes/debug.routes';
import qcAssignAcRoutes from '@/routes/qc-assign-ac.routes';
import acDetailsRoutes from '@/routes/ac-details.routes';
import instanceRoutes from '@/routes/instance.routes';
import qcUserWiseDataRoutes from '@/routes/qc-user-wise-data.routes';
import catiQcAcListRoutes from '@/routes/cati-qc-ac-list.routes';
import qcPendingInterviewsRoutes from '@/routes/qc-pending-interviews.routes';
import qcDataEntryListRoutes from '@/routes/qc-data-entry-list.routes';
import catiQcTeleformUserReportRoutes from '@/routes/cati-qc-teleform-user-report.routes';
import qcUserAssignmentRoutes from '@/routes/qc-user-assignment.routes';
import acQcStatisticsRoutes from '@/routes/ac-qc-statistics.routes';
import unifiedUserStatisticsRoutes from '@/routes/unified-user-statistics.routes';
import catiQcUnifiedUserStatisticsRoutes from '@/routes/cati-qc-unified-user-statistics.routes';
import catiAcQcStatisticsRoutes from '@/routes/cati-ac-qc-statistics.routes';
import interviewRoutes from '@/routes/interview.routes';
import interviewDownloadRoutes, { setCronServiceInstance } from '@/routes/interview-download.routes';
import qcAgencyProgressDetailRoutes from '@/routes/qc-agency-progress-detail.routes';
import gpsQcRoutes from '@/routes/qc/gps-qc.routes';
import enumeratorsRoutes from '@/routes/capi/enumerators.routes';
import capiInterviewDownloadRoutes from '@/routes/capi-interview-download.routes';
import catiInterviewDownloadRoutes from '@/routes/cati-interview-download.routes';
import catiTeamsRoutes from '@/routes/cati-teams.routes';
import { InterviewDownloadCronService } from '@/services/interview-download-cron.service';
import reportPageDataRoutes from '@/routes/wbpdf/report-page-data.routes';
import pdfGenerationRoutes from '@/routes/wbpdf/pdf-generation.routes';
import cronJobRoutes from '@/routes/cron-job.routes';
import downloadItemRoutes from '@/routes/download-item.routes';
import catiFileDownloadRoutes from '@/routes/cati-file-download.routes';
import capiFileDownloadRoutes from '@/routes/capi-file-download.routes';
import { CronJobSchedulerService } from '@/services/cron-job-scheduler.service';

/**
 * Create Express app
 */
const app = express();

/**
 * Create HTTP server
 */
const httpServer = createServer(app);

/**
 * Create GraphQL schema
 */
const schema = makeExecutableSchema({
  typeDefs,
  resolvers,
});

/**
 * Create Apollo Server
 */
const server = new ApolloServer({
  schema,
  plugins: [
    ApolloServerPluginDrainHttpServer({ httpServer }),
  ],
  formatError: (formattedError, error) => {
    logger.error('GraphQL Error', { formattedError, error });
    return {
      message: formattedError.message,
      code: formattedError.extensions?.code,
      path: formattedError.path || [],
    };
  },
});

/**
 * Start server
 */
const startServer = async (): Promise<void> => {
  try {
    // Initialize databases
    const dbConnected = await initializeDatabases();
    if (!dbConnected) {
      logger.warn('Some database connections failed, but continuing...');
    }

    // Start Apollo Server
    await server.start();

    // Global middleware
    app.use(addRequestId); // Add request ID to all requests
    app.use(cors(corsConfig));
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Custom JSON parsing error handler
    app.use((error: any, req: any, res: any, next: any) => {
      if (error instanceof SyntaxError && error.message.includes('JSON')) {
        return res.status(400).json({
          success: false,
          error: 'Invalid JSON format in request body. Please check your JSON syntax.',
          timestamp: new Date().toISOString()
        });
      }
      next(error);
    });

    // Apply GraphQL middleware
    app.use(
      '/graphql',
      expressMiddleware(server, {
        context: async ({ req, res }) => {
          return createGraphQLContext(req, res);
        },
      })
    );

    // API Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/roles', roleManagementRoutes);
    app.use('/api/users', userManagementRoutes);
    app.use('/api', analyticsRoutes); // PRIMARY USED IN PMT DASHBOARD - Analytics and QC Reports
    app.use('/api/dashboard/findings', findingsRoutes); // PRIMARY USED IN FINDINGS DASHBOARD - Survey findings and analysis
    app.use('/api/polling-station-dynamic', pollingStationDynamicRoutes); // PRIMARY USED IN PMT DASHBOARD - Polling Station Dynamic Management
    app.use('/api/cati/ac-details', catiAcDetailRoutes); // CATI Database - AC Details Management
    app.use('/api/cati/interviews', catiSurveyCallingInterviewRoutes); // CATI Database - Survey Calling Interview Management
    app.use('/api/cati/telecaller-performance', telecallerPerformanceRoutes); // CATI Database - Telecaller Performance Metrics
    app.use('/api/cati/telecaller-wise-data', telecallerWiseDataRoutes); // CATI Database - Telecaller Wise Data with Call Reports
    app.use('/api/cati/telecaller-metrics', telecallerMetricsRoutes); // CATI Database - Comprehensive Telecaller Metrics (Number/Call/Interview Status)
    app.use('/api/cati/telecaller-summary', telecallerSummaryRoutes); // CATI Database - Telecaller Summary List (Per-caller detailed metrics)
    app.use('/api/cati/dashboard', catiDashboardRoutes); // CATI Database - Today's Dashboard Metrics
    app.use('/api/cati/ac-progress-report', catiAcProgressReportRoutes); // CATI Database - AC Progress Report with Call Metrics
    app.use('/api/teleform-users', teleformUserRoutes); // CATI Database - Teleform User Management
    app.use('/api/data-entry-users', dataEntryUserRoutes); // CATI Database - Data Entry User Management
    app.use('/api/webhooks', webhookRoutes); // Deepcall Webhook Integration - Call Reports and Verification
    app.use('/api/click-to-call', clickToCallRoutes); // Sarv Click-to-Call Integration - Phone Call Management
    app.use('/api/fd/internal-dashboard', internalDashboardRoutes); // Internal Dashboard - PMT vs Client Portal Data Comparison
    app.use('/api/fd/interviewaudio', interviewAudioRoutes); // Interview Audio - Audio QC Management
    app.use('/api', dataqualityRoutes); // Data Quality Analytics - QC User Registration and Management
    app.use('/api/ps-covered', psCoveredRoutes); // PRIMARY USED IN PMT DASHBOARD - PS Covered Reports
    app.use('/api/capi', qcAssignAcRoutes); // QC APIs - Assign AC and Interview Statistics
    app.use('/api/capi', acDetailsRoutes); // AC Details - AC list with QC statistics
    app.use('/api/capi', instanceRoutes); // Instance - Survey Instance Data Management
    app.use('/api/capi', qcUserWiseDataRoutes); // QC User Wise Data - QC Performance Metrics
    app.use('/api/capi', qcUserAssignmentRoutes); // QC User Assignments - QC User to AC and Interviewer Mapping
    app.use('/api/capi', acQcStatisticsRoutes); // AC QC Statistics - AC-wise QC Report with Checker IDs
    app.use('/api/capi', enumeratorsRoutes); // CAPI Enumerators - Enumerator list management
    app.use('/api/capi/interview', capiInterviewDownloadRoutes); // CAPI Interview Download - Download CAPI interview data as CSV
    app.use('/api/cati/interview', catiInterviewDownloadRoutes); // CATI Interview Download - Download CATI interview data as CSV
    app.use('/api/cati/interview', catiFileDownloadRoutes); // CATI File Download - Stream ZIP and CSV files from downloads/cati/ directory
    app.use('/api/cati', unifiedUserStatisticsRoutes); // Unified User Statistics - Combined Telecaller and QC User Data
    app.use('/api/cati/qc', catiQcAcListRoutes); // CATI QC Management - AC List with QC Statistics
    app.use('/api/cati/qc', qcPendingInterviewsRoutes); // CATI QC Management - QC Pending Interviews List
    app.use('/api/cati/qc', qcDataEntryListRoutes); // Data Entry Users - QC Data Entry List (status = 4)
    app.use('/api/cati/qc', catiQcTeleformUserReportRoutes); // CATI QC Management - Detailed QC Teleform User Reports
    app.use('/api/cati/qc', catiQcUnifiedUserStatisticsRoutes); // CATI QC Management - Unified User Statistics with Date Filtering
    app.use('/api/cati', catiAcQcStatisticsRoutes); // CATI AC QC Statistics - AC-wise QC Report with Checker IDs
    app.use('/api/cati', catiTeamsRoutes); // CATI Teams management (list, create, get, update)
    app.use('/api/interview', interviewRoutes); // Interview Table - Advanced filtering and pagination with dynamic joins
    app.use('/api/interview', interviewDownloadRoutes); // Interview Download - Download interview table as CSV (cron job runs every 5 minutes)
    app.use('/api/cati/ppm/qc/agency/progress', qcAgencyProgressDetailRoutes); // QC Agency Progress Detail - Comprehensive QC agency progress management
    app.use('/api/qc/qcchecking/gps-qc', gpsQcRoutes); // GPS QC Management - GPS Quality Control for interviews
    app.use('/api/report', reportPageDataRoutes); // West Bengal Report - Dynamic page data for report pages
    app.use('/api/wbpdf', pdfGenerationRoutes); // West Bengal PDF - PDF generation and download
    app.use('/api/cron-jobs', cronJobRoutes); // CRON Job Manager - Scheduled job management
    app.use('/api/download-items', downloadItemRoutes); // Download Items - API-based download items management
    app.use('/api/capi/instance/download/', capiFileDownloadRoutes); // CAPI File Download - Stream ZIP and CSV files from downloads/capi/ directory
    app.use('/api/debug', debugRoutes); // Debug routes for testing
    app.use('/', systemRoutes);

    // Serve static files (logo, etc.)
    app.use('/static', express.static(path.join(__dirname, '..')));
    
    // Serve report HTML pages
    app.use('/report-pages', express.static(path.join(__dirname, '..', 'report_html_pages')));

    // Swagger Documentation
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));
    
    // Serve Swagger JSON
    app.get('/api-docs.json', (_req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerSpec);
    });

    // Health check endpoint
    app.get('/health', async (_req, res) => {
      try {
        const { healthCheckDatabases } = await import('@/database');
        const dbHealth = await healthCheckDatabases();
        
        res.json({
          status: 'healthy',
          timestamp: new Date().toISOString(),
          databases: dbHealth,
          uptime: process.uptime(),
          version: process.env.npm_package_version || '1.0.0',
        });
      } catch (error) {
        logger.error('Health check failed', { error });
        res.status(500).json({
          status: 'unhealthy',
          timestamp: new Date().toISOString(),
          error: 'Health check failed',
        });
      }
    });

    // Error handling middleware (must be last)
    app.use(errorHandler);

    // Initialize interview download cron job (do not auto-start)
    const interviewDownloadCronService = new InterviewDownloadCronService();
    setCronServiceInstance(interviewDownloadCronService); // Set instance for routes
    // interviewDownloadCronService.start();
    logger.info('Interview download cron job initialized (not started by default)');

    // Start CRON Job Scheduler
    const cronScheduler = new CronJobSchedulerService();
    await cronScheduler.start();
    logger.info('CRON Job Scheduler started');
    
    // Set global scheduler instance for dependency injection
    const { setGlobalSchedulerInstance } = await import('@/services/cron-job-scheduler.service');
    setGlobalSchedulerInstance(cronScheduler);

    // Start HTTP server
    httpServer.listen(env.PORT, env.HOST, () => {
      logger.info(`Server running on http://${env.HOST}:${env.PORT}`);
      logger.info(`GraphQL endpoint: http://${env.HOST}:${env.PORT}/graphql`);
      logger.info(`API Documentation: http://${env.HOST}:${env.PORT}/api-docs`);
      logger.info(`Health check: http://${env.HOST}:${env.PORT}/health`);
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
};

/**
 * Graceful shutdown
 */
const gracefulShutdown = async (): Promise<void> => {
  try {
    logger.info('Shutting down server...');
    
    // Close HTTP server
    httpServer.close(() => {
      logger.info('HTTP server closed');
    });

    // Close databases
    await closeDatabases();

    // Stop Apollo Server
    await server.stop();

    logger.info('Server shutdown complete');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown', { error });
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { error });
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', { reason, promise });
  process.exit(1);
});

// Start the server
startServer();
