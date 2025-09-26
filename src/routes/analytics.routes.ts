/**
 * Analytics Routes - Enterprise Architecture
 * PRIMARY USED IN PMT DASHBOARD - Project Management Team analytics and survey data
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery, sanitizeInput } from '@/middleware/validation';
import { asyncHandler } from '@/utils/error-handler';
import { 
  DashboardOverviewDto,
  StatusBreakdownDto,
  ACProgressDto,
  PollingStationsProgressDto,
  SurveyDatesDto,
  SampleStatisticsDto,
  QCFailReportDto,
  ReQCFailReportDto,
  CombinedQCReportDto,
  GPSMapDataDto,
  InterviewDetailDto,
  PollingStationDataDto,
  FilterOptionsDto,
  GenderWiseDemographicDto,
  AgeWiseDemographicDto,
  ReligionWiseDemographicDto,
  SocialCategoryWiseDemographicDto,
  CasteWiseDemographicDto,
  ProgressReportDto,
  RejectReportDto,
  SampleSizeSettingDto,
  SurveyDatesSettingDto,
  ProjectThemeSettingDto,
  QuestionTypeSettingDto,
  ReportDaysDto,
  ReportLevelDto,
  QualityReportStatusListDto,
  InterviewersListDto,
  SupervisorListDto,
  BroadcastLogDetailDto,
  ACListForDropdownDto,
  AgencyListDto
} from '@/dto/analytics.dto';

// Import the dashboard controller
import { dashboardController } from '@/controllers/analytics/dashboard.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Dashboard analytics and survey data (PRIMARY USED IN PMT DASHBOARD)
 */

/**
 * @swagger
 * /api/dashboard/overview:
 *   get:
 *     summary: Get dashboard overview statistics
 *     description: Retrieve comprehensive dashboard overview data including survey dates, sample statistics, and interview counts
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: Dashboard overview data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/DashboardOverview'
 *                 message:
 *                   type: string
 *                   example: 'Dashboard overview retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/dashboard/status-breakdown:
 *   get:
 *     summary: Get interview status breakdown
 *     description: Retrieve detailed breakdown of interview statuses including GPS checks, QC status, and rejections
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Status breakdown data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/StatusBreakdown'
 *                 message:
 *                   type: string
 *                   example: 'Status breakdown retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/dashboard/ac-progress:
 *   get:
 *     summary: Get Assembly Constituency progress
 *     description: Retrieve progress statistics for Assembly Constituencies including completed, in-progress, and pending ACs
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: minSamplePerAC
 *         in: query
 *         description: Minimum sample per AC to consider as started
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 10
 *       - name: acSample
 *         in: query
 *         description: Target sample per AC to consider as completed
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 150
 *     responses:
 *       200:
 *         description: AC progress data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ACProgress'
 *                 message:
 *                   type: string
 *                   example: 'AC progress retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/dashboard/polling-stations:
 *   get:
 *     summary: Get polling stations progress
 *     description: Retrieve progress statistics for polling stations including completed, in-progress, and pending stations
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: psSample
 *         in: query
 *         description: Target sample per polling station
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 15
 *     responses:
 *       200:
 *         description: Polling stations progress data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/PollingStations'
 *                 message:
 *                   type: string
 *                   example: 'Polling stations progress retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/dashboard/survey-dates:
 *   get:
 *     summary: Get survey dates information
 *     description: Retrieve survey start and end dates with total days calculation
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Survey dates data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/SurveyDates'
 *                 message:
 *                   type: string
 *                   example: 'Survey dates retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/dashboard/sample-statistics:
 *   get:
 *     summary: Get sample statistics
 *     description: Retrieve comprehensive sample statistics including total sample, achieved sample, and remaining sample
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sample statistics data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/SampleStatistics'
 *                 message:
 *                   type: string
 *                   example: 'Sample statistics retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/qc/fail-report:
 *   get:
 *     summary: Get QC fail report
 *     description: Retrieve Quality Control failure report with detailed breakdown by rejection levels
 *     tags: [QC Fail Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: agencyId
 *         in: query
 *         description: Agency ID for filtering
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *     responses:
 *       200:
 *         description: QC fail report data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/QCFailReport'
 *                 message:
 *                   type: string
 *                   example: 'QC fail report retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/qc/re-qc-fail-report:
 *   get:
 *     summary: Get Re-QC fail report
 *     description: Retrieve Re-Quality Control failure report with detailed breakdown by rejection levels
 *     tags: [QC Fail Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: agencyId
 *         in: query
 *         description: Agency ID for filtering
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *     responses:
 *       200:
 *         description: Re-QC fail report data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ReQCFailReport'
 *                 message:
 *                   type: string
 *                   example: 'Re-QC fail report retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/qc/combined-report:
 *   get:
 *     summary: Get combined QC and Re-QC report
 *     description: Retrieve combined Quality Control and Re-QC failure report with summary statistics
 *     tags: [QC Fail Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: agencyId
 *         in: query
 *         description: Agency ID for filtering
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *     responses:
 *       200:
 *         description: Combined QC report data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/CombinedQCReport'
 *                 message:
 *                   type: string
 *                   example: 'Combined QC report retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/gps/map-data:
 *   get:
 *     summary: Get GPS map data
 *     description: Retrieve GPS coordinates and interview data for map visualization
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: state
 *         in: query
 *         description: Filter by state
 *         required: false
 *         schema:
 *           type: string
 *       - name: district
 *         in: query
 *         description: Filter by district
 *         required: false
 *         schema:
 *           type: string
 *       - name: constituency
 *         in: query
 *         description: Filter by constituency
 *         required: false
 *         schema:
 *           type: string
 *       - name: pollingStation
 *         in: query
 *         description: Filter by polling station
 *         required: false
 *         schema:
 *           type: string
 *       - name: status
 *         in: query
 *         description: Filter by interview status
 *         required: false
 *         schema:
 *           type: integer
 *       - name: dateFrom
 *         in: query
 *         description: Filter from date (YYYY-MM-DD)
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *       - name: dateTo
 *         in: query
 *         description: Filter to date (YYYY-MM-DD)
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: GPS map data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_count:
 *                       type: integer
 *                       example: 1000
 *                     filtered_count:
 *                       type: integer
 *                       example: 500
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           latitude:
 *                             type: number
 *                           longitude:
 *                             type: number
 *                           status:
 *                             type: string
 *                 message:
 *                   type: string
 *                   example: 'GPS map data retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/demographic/gender-wise:
 *   get:
 *     summary: Get gender-wise demographic data
 *     description: Retrieve demographic statistics broken down by gender
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: agencyId
 *         in: query
 *         description: Agency ID for filtering
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *     responses:
 *       200:
 *         description: Gender-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     male:
 *                       type: integer
 *                       example: 25000
 *                     female:
 *                       type: integer
 *                       example: 25025
 *                     other:
 *                       type: integer
 *                       example: 0
 *                     total:
 *                       type: integer
 *                       example: 50025
 *                 message:
 *                   type: string
 *                   example: 'Gender-wise demographic data retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/demographic/age-wise:
 *   get:
 *     summary: Get age-wise demographic data
 *     description: Retrieve demographic statistics broken down by age groups
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: agencyId
 *         in: query
 *         description: Agency ID for filtering
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *     responses:
 *       200:
 *         description: Age-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       age_group:
 *                         type: string
 *                         example: '18-25'
 *                       count:
 *                         type: integer
 *                         example: 15000
 *                       percentage:
 *                         type: number
 *                         example: 30.0
 *                 message:
 *                   type: string
 *                   example: 'Age-wise demographic data retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/reports/progress:
 *   get:
 *     summary: Get progress report
 *     description: Retrieve comprehensive progress report with various metrics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: agencyId
 *         in: query
 *         description: Agency ID for filtering
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: dateFrom
 *         in: query
 *         description: Filter from date (YYYY-MM-DD)
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *       - name: dateTo
 *         in: query
 *         description: Filter to date (YYYY-MM-DD)
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Progress report data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_interviews:
 *                       type: integer
 *                       example: 105772
 *                     valid_interviews:
 *                       type: integer
 *                       example: 50025
 *                     rejected_interviews:
 *                       type: integer
 *                       example: 55747
 *                     completion_percentage:
 *                       type: number
 *                       example: 47.3
 *                 message:
 *                   type: string
 *                   example: 'Progress report retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

// Apply sanitization middleware to all routes
router.use(sanitizeInput);

/**
 * ========================================
 * DASHBOARD ROUTES
 * ========================================
 */

/**
 * GET /api/dashboard/overview
 * Get comprehensive dashboard overview statistics
 * PRIMARY USED IN PMT DASHBOARD - Main dashboard metrics
 */
router.get('/dashboard/overview', 
  requireAuthMiddleware,
  validateQuery(DashboardOverviewDto),
  asyncHandler(dashboardController.getDashboardOverview)
);

/**
 * GET /api/dashboard/status-breakdown
 * Get interview status breakdown and rejection reasons
 * PRIMARY USED IN PMT DASHBOARD - Status tracking and quality control
 */
router.get('/dashboard/status-breakdown', 
  requireAuthMiddleware,
  validateQuery(StatusBreakdownDto),
  asyncHandler(dashboardController.getStatusBreakdown)
);

/**
 * GET /api/dashboard/ac-progress
 * Get Assembly Constituency progress statistics
 * PRIMARY USED IN PMT DASHBOARD - AC-level progress monitoring
 */
router.get('/dashboard/ac-progress', 
  requireAuthMiddleware,
  validateQuery(ACProgressDto),
  asyncHandler(dashboardController.getACProgress)
);

/**
 * GET /api/dashboard/polling-stations
 * Get polling stations progress and completion status
 * PRIMARY USED IN PMT DASHBOARD - Polling station level tracking
 */
router.get('/dashboard/polling-stations', 
  requireAuthMiddleware,
  validateQuery(PollingStationsProgressDto),
  asyncHandler(dashboardController.getPollingStationsProgress)
);

/**
 * GET /api/dashboard/survey-dates
 * Get survey start and end dates with total days calculation
 * PRIMARY USED IN PMT DASHBOARD - Timeline management
 */
router.get('/dashboard/survey-dates', 
  requireAuthMiddleware,
  validateQuery(SurveyDatesDto),
  asyncHandler(dashboardController.getSurveyDates)
);

/**
 * GET /api/dashboard/sample-statistics
 * Get sample statistics and completion metrics
 * PRIMARY USED IN PMT DASHBOARD - Sample tracking
 */
router.get('/dashboard/sample-statistics', 
  requireAuthMiddleware,
  validateQuery(SampleStatisticsDto),
  asyncHandler(dashboardController.getSampleStatistics)
);

/**
 * ========================================
 * QC ROUTES
 * ========================================
 */

/**
 * GET /api/qc/fail-report
 * Get QC fail report with detailed breakdown
 * PRIMARY USED IN PMT DASHBOARD - Quality control analysis
 */
router.get('/qc/fail-report', 
  requireAuthMiddleware,
  validateQuery(QCFailReportDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement QC controller with new architecture
    res.status(501).json({ message: 'QC routes not yet refactored' });
  })
);

/**
 * GET /api/qc/re-qc-fail-report
 * Get Re-QC fail report with detailed breakdown
 * PRIMARY USED IN PMT DASHBOARD - Re-QC analysis
 */
router.get('/qc/re-qc-fail-report', 
  requireAuthMiddleware,
  validateQuery(ReQCFailReportDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement QC controller with new architecture
    res.status(501).json({ message: 'QC routes not yet refactored' });
  })
);

/**
 * GET /api/qc/combined-report
 * Get combined QC and Re-QC report
 * PRIMARY USED IN PMT DASHBOARD - Comprehensive QC analysis
 */
router.get('/qc/combined-report', 
  requireAuthMiddleware,
  validateQuery(CombinedQCReportDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement QC controller with new architecture
    res.status(501).json({ message: 'QC routes not yet refactored' });
  })
);

/**
 * ========================================
 * GPS ROUTES
 * ========================================
 */

/**
 * GET /api/gps/map-data
 * Get GPS map data for visualization
 * PRIMARY USED IN PMT DASHBOARD - Geographic data analysis
 */
router.get('/gps/map-data', 
  requireAuthMiddleware,
  validateQuery(GPSMapDataDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/gps/interview-detail/:server_id
 * Get detailed interview information
 * PRIMARY USED IN PMT DASHBOARD - Interview details
 */
router.get('/gps/interview-detail/:server_id', 
  requireAuthMiddleware,
  validateQuery(InterviewDetailDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * ========================================
 * DEMOGRAPHIC ROUTES
 * ========================================
 */

/**
 * GET /api/demographic/gender-wise
 * Get gender-wise demographic analysis
 * PRIMARY USED IN PMT DASHBOARD - Gender demographics
 */
router.get('/demographic/gender-wise', 
  requireAuthMiddleware,
  validateQuery(GenderWiseDemographicDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Demographic controller with new architecture
    res.status(501).json({ message: 'Demographic routes not yet refactored' });
  })
);

/**
 * GET /api/demographic/age-wise
 * Get age-wise demographic analysis
 * PRIMARY USED IN PMT DASHBOARD - Age demographics
 */
router.get('/demographic/age-wise', 
  requireAuthMiddleware,
  validateQuery(AgeWiseDemographicDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Demographic controller with new architecture
    res.status(501).json({ message: 'Demographic routes not yet refactored' });
  })
);

/**
 * ========================================
 * REPORTS ROUTES
 * ========================================
 */

/**
 * GET /api/reports/progress
 * Get progress report with filtering options
 * PRIMARY USED IN PMT DASHBOARD - Progress tracking
 */
router.get('/reports/progress', 
  requireAuthMiddleware,
  validateQuery(ProgressReportDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Reports controller with new architecture
    res.status(501).json({ message: 'Reports routes not yet refactored' });
  })
);

/**
 * GET /api/reports/reject
 * Get reject report with detailed analysis
 * PRIMARY USED IN PMT DASHBOARD - Rejection analysis
 */
router.get('/reports/reject', 
  requireAuthMiddleware,
  validateQuery(RejectReportDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Reports controller with new architecture
    res.status(501).json({ message: 'Reports routes not yet refactored' });
  })
);

/**
 * ========================================
 * SETTINGS ROUTES
 * ========================================
 */

/**
 * GET /api/settings/sample-size
 * Get sample size configuration
 * PRIMARY USED IN PMT DASHBOARD - Sample configuration
 */
router.get('/settings/sample-size', 
  requireAuthMiddleware,
  validateQuery(SampleSizeSettingDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/settings/survey-dates
 * Get survey dates configuration
 * PRIMARY USED IN PMT DASHBOARD - Survey timeline
 */
router.get('/settings/survey-dates', 
  requireAuthMiddleware,
  validateQuery(SurveyDatesSettingDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/settings/project-theme
 * Get project theme configuration
 * PRIMARY USED IN PMT DASHBOARD - Project branding
 */
router.get('/settings/project-theme', 
  requireAuthMiddleware,
  validateQuery(ProjectThemeSettingDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * ========================================
 * ADDITIONAL ROUTES (Backward Compatibility)
 * ========================================
 */

/**
 * GET /api/progress/demographic/religionwise
 * Get religion-wise demographic data
 * PRIMARY USED IN PMT DASHBOARD - Religious distribution analysis
 */
router.get('/progress/demographic/religionwise', 
  requireAuthMiddleware,
  validateQuery(ReligionWiseDemographicDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Demographic controller with new architecture
    res.status(501).json({ message: 'Demographic routes not yet refactored' });
  })
);

/**
 * GET /api/progress/demographic/socialcategorywise
 * Get social category-wise demographic data (SC/ST/OBC)
 * PRIMARY USED IN PMT DASHBOARD - Social category distribution analysis
 */
router.get('/progress/demographic/socialcategorywise', 
  requireAuthMiddleware,
  validateQuery(SocialCategoryWiseDemographicDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Demographic controller with new architecture
    res.status(501).json({ message: 'Demographic routes not yet refactored' });
  })
);

/**
 * GET /api/progress/demographic/castewise
 * Get caste-wise demographic data
 * PRIMARY USED IN PMT DASHBOARD - Caste distribution analysis
 */
router.get('/progress/demographic/castewise', 
  requireAuthMiddleware,
  validateQuery(CasteWiseDemographicDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Demographic controller with new architecture
    res.status(501).json({ message: 'Demographic routes not yet refactored' });
  })
);

/**
 * GET /api/demographicpc/genderwise
 * Get PC-level gender-wise demographic data
 * PRIMARY USED IN PMT DASHBOARD - PC gender distribution analysis
 */
router.get('/demographicpc/genderwise', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Demographic controller with new architecture
    res.status(501).json({ message: 'Demographic routes not yet refactored' });
  })
);

/**
 * GET /api/demographicpc/agewise
 * Get PC-level age-wise demographic data
 * PRIMARY USED IN PMT DASHBOARD - PC age group distribution analysis
 */
router.get('/demographicpc/agewise', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Demographic controller with new architecture
    res.status(501).json({ message: 'Demographic routes not yet refactored' });
  })
);

/**
 * GET /api/ac-list
 * Get AC list for dropdown selection
 * PRIMARY USED IN PMT DASHBOARD - AC code filter dropdown
 */
router.get('/ac-list', 
  requireAuthMiddleware,
  validateQuery(ACListForDropdownDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Reports controller with new architecture
    res.status(501).json({ message: 'Reports routes not yet refactored' });
  })
);

/**
 * GET /api/test/demographic
 * Test demographic queries without authentication
 * For testing database connection and query functionality
 */
router.get('/test/demographic', asyncHandler(async (req, res, next) => {
  // TODO: Implement test functionality
  res.status(501).json({ message: 'Test routes not yet refactored' });
}));

/**
 * GET /api/broadcast/logdetail
 * Get broadcast log details for today
 * PRIMARY USED IN PMT DASHBOARD - Broadcast log detail monitoring and tracking
 */
router.get('/broadcast/logdetail', 
  requireAuthMiddleware,
  validateQuery(BroadcastLogDetailDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/master-agency
 * Get Agency list with calculated statistics
 * PRIMARY USED IN PMT DASHBOARD - Agency management and tracking
 */
router.get('/master-agency', 
  requireAuthMiddleware,
  validateQuery(AgencyListDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Reports controller with new architecture
    res.status(501).json({ message: 'Reports routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/gps-map
 * Get GPS Map data for visualization (Legacy route)
 * PRIMARY USED IN PMT DASHBOARD - GPS coordinates and interview data for map visualization
 */
router.get('/dashboard/gps-map', 
  requireAuthMiddleware,
  validateQuery(GPSMapDataDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/gps-map/interview-detail
 * Get detailed interview information for GPS map (Legacy route)
 * PRIMARY USED IN PMT DASHBOARD - Interview details by server ID
 */
router.get('/dashboard/gps-map/interview-detail', 
  requireAuthMiddleware,
  validateQuery(InterviewDetailDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/gps-map/polling-stations
 * Get polling station data for GPS map
 * PRIMARY USED IN PMT DASHBOARD - Polling station locations and details
 */
router.get('/dashboard/gps-map/polling-stations', 
  requireAuthMiddleware,
  validateQuery(PollingStationDataDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/gps-map/filter-options
 * Get filter options for GPS map interface
 * PRIMARY USED IN PMT DASHBOARD - Available filter options for GPS map
 */
router.get('/dashboard/gps-map/filter-options', 
  requireAuthMiddleware,
  validateQuery(FilterOptionsDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/interview-detail
 * Get interview detail data with filtering
 * PRIMARY USED IN PMT DASHBOARD - Interview data with comprehensive filtering
 */
router.get('/dashboard/interview-detail', 
  requireAuthMiddleware,
  validateQuery(InterviewDetailDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/interview-detail/filter-options
 * Get filter options for interview detail interface
 * PRIMARY USED IN PMT DASHBOARD - Available filter options for interview detail
 */
router.get('/dashboard/interview-detail/filter-options', 
  requireAuthMiddleware,
  validateQuery(FilterOptionsDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/interview-detail/audio-files
 * Get audio files for a specific interview
 * PRIMARY USED IN PMT DASHBOARD - Audio files for interview playback
 */
router.get('/dashboard/interview-detail/audio-files', 
  requireAuthMiddleware,
  validateQuery(InterviewDetailDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/interview-detail/gps-data
 * Get GPS data for a specific interview
 * PRIMARY USED IN PMT DASHBOARD - GPS data for interview mapping
 */
router.get('/dashboard/interview-detail/gps-data', 
  requireAuthMiddleware,
  validateQuery(InterviewDetailDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/dashboard/master-polling-station
 * Get Master Polling Station data with filtering
 * PRIMARY USED IN PMT DASHBOARD - Master polling station data with GPS coordinates
 */
router.get('/dashboard/master-polling-station', 
  requireAuthMiddleware,
  validateQuery(PollingStationDataDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement GPS controller with new architecture
    res.status(501).json({ message: 'GPS routes not yet refactored' });
  })
);

/**
 * GET /api/setting/sample
 * Get sample size settings (Legacy route)
 * PRIMARY USED IN PMT DASHBOARD - Sample size configuration management
 */
router.get('/setting/sample', 
  requireAuthMiddleware,
  validateQuery(SampleSizeSettingDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/setting/dates
 * Get survey dates settings (Legacy route)
 * PRIMARY USED IN PMT DASHBOARD - Survey dates configuration management
 */
router.get('/setting/dates', 
  validateQuery(SurveyDatesSettingDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/setting/theme
 * Get project themes settings (Legacy route)
 * PRIMARY USED IN PMT DASHBOARD - Project themes configuration management
 */
router.get('/setting/theme', 
  validateQuery(ProjectThemeSettingDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/setting/questiontype
 * Get question type for SPSS file settings
 * PRIMARY USED IN PMT DASHBOARD - Question type configuration management
 */
router.get('/setting/questiontype', 
  validateQuery(QuestionTypeSettingDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/progress/default/rejectreport
 * Get reject report data (Legacy route)
 * PRIMARY USED IN PMT DASHBOARD - Reject report data for quality control
 */
router.get('/progress/default/rejectreport', 
  validateQuery(RejectReportDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Reports controller with new architecture
    res.status(501).json({ message: 'Reports routes not yet refactored' });
  })
);

/**
 * GET /api/reportdays
 * Get report days options
 * PRIMARY USED IN PMT DASHBOARD - Report days filter options
 */
router.get('/reportdays', 
  validateQuery(ReportDaysDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/reportlevel
 * Get report level options
 * PRIMARY USED IN PMT DASHBOARD - Report level filter options
 */
router.get('/reportlevel', 
  validateQuery(ReportLevelDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/qualityreportstatuslist
 * Get quality report status list options
 * PRIMARY USED IN PMT DASHBOARD - Quality report status filter options
 */
router.get('/qualityreportstatuslist', 
  validateQuery(QualityReportStatusListDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/interviewerslist
 * Get interviewers list
 * PRIMARY USED IN PMT DASHBOARD - Interviewers filter options
 */
router.get('/interviewerslist', 
  validateQuery(InterviewersListDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

/**
 * GET /api/supervisorlist
 * Get supervisors list
 * PRIMARY USED IN PMT DASHBOARD - Supervisors filter options
 */
router.get('/supervisorlist', 
  validateQuery(SupervisorListDto),
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Settings controller with new architecture
    res.status(501).json({ message: 'Settings routes not yet refactored' });
  })
);

export default router;
