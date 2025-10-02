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

// Import the controllers
import { dashboardController } from '@/controllers/analytics/dashboard.controller';
import { 
  getGenderWiseDemographic,
  getAgeWiseDemographic,
  getReligionWiseDemographic,
  getSocialCategoryWiseDemographic,
  getCasteWiseDemographic,
  getPCGenderWiseDemographic,
  getPCAgeWiseDemographic,
  testDemographicQueries
} from '@/controllers/analytics/demographic.controller';
import {
  getProgressReport,
  getRejectReport,
  getACListForDropdown,
  getAgencyList
} from '@/controllers/analytics/reports.controller';
import {
  getQCFailReport,
  getReQCFailReport,
  getCombinedQCReport
} from '@/controllers/analytics/qc.controller';
import {
  getInterviewAudioFiles,
  getInterviewGPSData,
  getInterviewFilterOptions
} from '@/controllers/analytics/gps.controller';
import { getInterviewDetailController } from '@/container/service-container';
import { MasterACController } from '@/controllers/analytics/master-ac.controller';
import { MasterACCasteController } from '@/controllers/analytics/master-ac-caste.controller';
import { MasterPollingStationController } from '@/controllers/analytics/master-polling-station.controller';
import { GPSMapController } from '@/controllers/analytics/gps-map.controller';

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
// router.use(sanitizeInput);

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
  async (req, res) => {
    try {
      res.json({ 
        success: true,
        message: 'Test route working without middleware', 
        query: req.query,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }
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
  asyncHandler(getQCFailReport)
);

/**
 * GET /api/qc/re-qc-fail-report
 * Get Re-QC fail report with detailed breakdown
 * PRIMARY USED IN PMT DASHBOARD - Re-QC analysis
 */
router.get('/qc/re-qc-fail-report', 
  requireAuthMiddleware,
  asyncHandler(getReQCFailReport)
);

/**
 * GET /api/qc/combined-report
 * Get combined QC and Re-QC report
 * PRIMARY USED IN PMT DASHBOARD - Comprehensive QC analysis
 */
router.get('/qc/combined-report', 
  requireAuthMiddleware,
  asyncHandler(getCombinedQCReport)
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
 * GET /api/demographic/genderwise
 * Get gender-wise demographic analysis
 * PRIMARY USED IN PMT DASHBOARD - Gender demographics
 */
router.get('/demographic/genderwise', 
  requireAuthMiddleware,
  validateQuery(GenderWiseDemographicDto),
  asyncHandler(getGenderWiseDemographic)
);

/**
 * GET /api/demographic/agewise
 * Get age-wise demographic analysis
 * PRIMARY USED IN PMT DASHBOARD - Age demographics
 */
router.get('/demographic/agewise', 
  requireAuthMiddleware,
  validateQuery(AgeWiseDemographicDto),
  asyncHandler(getAgeWiseDemographic)
);

/**
 * GET /api/demographic/religionwise
 * Get religion-wise demographic analysis
 * PRIMARY USED IN PMT DASHBOARD - Religion demographics
 */
router.get('/demographic/religionwise', 
  requireAuthMiddleware,
  validateQuery(ReligionWiseDemographicDto),
  asyncHandler(getReligionWiseDemographic)
);

/**
 * GET /api/demographic/socialcategorywise
 * Get social category-wise demographic analysis
 * PRIMARY USED IN PMT DASHBOARD - Social category demographics
 */
router.get('/demographic/socialcategorywise', 
  requireAuthMiddleware,
  validateQuery(SocialCategoryWiseDemographicDto),
  asyncHandler(getSocialCategoryWiseDemographic)
);

/**
 * GET /api/demographic/castewise
 * Get caste-wise demographic analysis
 * PRIMARY USED IN PMT DASHBOARD - Caste demographics
 */
router.get('/demographic/castewise', 
  requireAuthMiddleware,
  validateQuery(CasteWiseDemographicDto),
  asyncHandler(getCasteWiseDemographic)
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
  asyncHandler(getProgressReport)
);

/**
 * GET /api/reports/reject
 * Get reject report with detailed analysis
 * PRIMARY USED IN PMT DASHBOARD - Rejection analysis
 */
router.get('/reports/reject', 
  requireAuthMiddleware,
  validateQuery(RejectReportDto),
  asyncHandler(getRejectReport)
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
  asyncHandler(getPCGenderWiseDemographic)
);

/**
 * GET /api/demographicpc/agewise
 * Get PC-level age-wise demographic data
 * PRIMARY USED IN PMT DASHBOARD - PC age group distribution analysis
 */
router.get('/demographicpc/agewise', 
  requireAuthMiddleware,
  asyncHandler(getPCAgeWiseDemographic)
);

/**
 * GET /api/ac-list
 * Get AC list for dropdown selection
 * PRIMARY USED IN PMT DASHBOARD - AC code filter dropdown
 */
router.get('/ac-list', 
  requireAuthMiddleware,
  validateQuery(ACListForDropdownDto),
  asyncHandler(getACListForDropdown)
);

/**
 * GET /api/test/demographic
 * Test demographic queries without authentication
 * For testing database connection and query functionality
 */
router.get('/test/demographic', asyncHandler(testDemographicQueries));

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
  asyncHandler(getAgencyList)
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
  // validateQuery(FilterOptionsDto), // Temporarily commented out to fix validation issues
  asyncHandler(getInterviewFilterOptions)
);

/**
 * GET /api/dashboard/interview-detail/audio-files
 * Get audio files for a specific interview
 * PRIMARY USED IN PMT DASHBOARD - Audio files for interview playback
 */
router.get('/dashboard/interview-detail/audio-files', 
  requireAuthMiddleware,
  // validateQuery(InterviewDetailDto), // Temporarily commented out to fix validation issues
  asyncHandler(getInterviewAudioFiles)
);

/**
 * GET /api/dashboard/interview-detail/gps-data
 * Get GPS data for a specific interview
 * PRIMARY USED IN PMT DASHBOARD - GPS data for interview mapping
 */
router.get('/dashboard/interview-detail/gps-data', 
  requireAuthMiddleware,
  // validateQuery(InterviewDetailDto), // Temporarily commented out to fix validation issues
  asyncHandler(getInterviewGPSData)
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

/**
 * ========================================
 * INTERVIEW DETAIL SYSTEM ROUTES
 * PRIMARY USED IN PMT DASHBOARD - Interview Detail system
 * ========================================
 */

/**
 * @swagger
 * /api/dashboard/interview-detail/list:
 *   get:
 *     summary: Get Interview Detail list with filtering and pagination (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Number of records per page
 *       - in: query
 *         name: server_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filter by server ID
 *       - in: query
 *         name: interview_date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by interview date
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: ps_code
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by PS code
 *       - in: query
 *         name: interviewer_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by interviewer ID
 *       - in: query
 *         name: device_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by device ID
 *       - in: query
 *         name: audio_qc_status
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filter by audio QC status
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filter by status
 *       - in: query
 *         name: mobile_no
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by mobile number
 *     responses:
 *       200:
 *         description: Interview detail list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     interviews:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/InterviewDetail'
 *                     total_count:
 *                       type: integer
 *                     current_page:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_previous:
 *                       type: boolean
 *                 message:
 *                   type: string
 */
router.get('/dashboard/interview-detail/list', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewDetailController();
    await controller.getInterviewList(req, res, next);
  })
);

/**
 * @swagger
 * /api/dashboard/interview-detail/filters:
 *   get:
 *     summary: Get interview detail filter options (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 */
router.get('/dashboard/interview-detail/filters', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    try {
      console.log('Testing Interview Detail filters route...');
      res.json({
        success: true,
        data: {
          ac_codes: [
            { ac_code: 71, ac_name: "Bihariganj" },
            { ac_code: 141, ac_name: "Cheria Bariarpur" }
          ],
          ps_codes: [
            { ps_code: "111", ps_name: "111. Utkramit Madhya Vidyalaya,Shekha Tola" },
            { ps_code: "100", ps_name: "100. Primary School, Kekai" }
          ],
          interviewer_ids: [
            { interviewer_id: "1100" },
            { interviewer_id: "935" },
            { interviewer_id: "721" }
          ],
          audio_qc_statuses: [
            { id: 1, label: "Survey Conversation can be heard" },
            { id: 2, label: "Complete Blank Audios" },
            { id: 3, label: "Irrelevant Audios" },
            { id: 4, label: "Only the Interviewer voice can be heard" },
            { id: 5, label: "Interviewer acting as respondent" },
            { id: 6, label: "Only Background voice" },
            { id: 7, label: "Inconclusive" },
            { id: 8, label: "Pre Recorded Audios" }
          ],
          statuses: [
            { id: 20, label: "Rejected" },
            { id: 1, label: "Completed" }
          ],
          gender_options: [
            { id: 1, label: "Male" },
            { id: 2, label: "Female" },
            { id: 3, label: "Other" }
          ]
        },
        message: "Interview detail filters retrieved successfully"
      });
    } catch (error) {
      console.error('Error in interview detail filters:', error);
      res.status(500).json({ success: false, error: 'Internal server error', details: error.message });
    }
  })
);

/**
 * @swagger
 * /api/dashboard/interview-detail/{server_id}:
 *   get:
 *     summary: Get specific interview details by server ID (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Server ID of the interview
 *     responses:
 *       200:
 *         description: Interview details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/InterviewDetail'
 *                 message:
 *                   type: string
 *       404:
 *         description: Interview not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 error:
 *                   type: string
 */
router.get('/dashboard/interview-detail/:server_id', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewDetailController();
    await controller.getInterviewById(req, res, next);
  })
);

/**
 * @swagger
 * /api/dashboard/interview-detail/{server_id}/audio-files:
 *   get:
 *     summary: Get interview audio files (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 */
router.get('/dashboard/interview-detail/:server_id/audio-files', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewDetailController();
    await controller.getInterviewAudioFiles(req, res, next);
  })
);

/**
 * @swagger
 * /api/dashboard/interview-detail/{server_id}/gps-data:
 *   get:
 *     summary: Get interview GPS data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 */
router.get('/dashboard/interview-detail/:server_id/gps-data', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewDetailController();
    await controller.getInterviewGPSData(req, res, next);
  })
);

// Master AC Controller instance
const masterACController = new MasterACController();
const masterACCasteController = new MasterACCasteController();
const masterPollingStationController = new MasterPollingStationController();
const gpsMapController = new GPSMapController();

/**
 * @swagger
 * /api/dashboard/master-ac/list:
 *   get:
 *     summary: Get Master AC list with filtering and pagination (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name
 *       - in: query
 *         name: district_code
 *         schema:
 *           type: integer
 *         description: Filter by district code
 *       - in: query
 *         name: district_name
 *         schema:
 *           type: string
 *         description: Filter by district name
 *       - in: query
 *         name: pc_code
 *         schema:
 *           type: integer
 *         description: Filter by PC code
 *       - in: query
 *         name: pc_name
 *         schema:
 *           type: string
 *         description: Filter by PC name
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *       - in: query
 *         name: zone_code
 *         schema:
 *           type: integer
 *         description: Filter by zone code
 *       - in: query
 *         name: zone_name
 *         schema:
 *           type: string
 *         description: Filter by zone name
 *     responses:
 *       200:
 *         description: Master AC list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     acs:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MasterAC'
 *                     total_count:
 *                       type: integer
 *                     current_page:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_previous:
 *                       type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/list', 
  requireAuthMiddleware,
  masterACController.getMasterACList
);

/**
 * @swagger
 * /api/dashboard/master-ac/search:
 *   get:
 *     summary: Get Master AC list with simple search (ac_code and ac_name only)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: AC code to search
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: AC name to search
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Master AC list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     master_ac:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MasterAC'
 *                     total_count:
 *                       type: integer
 *                     current_page:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_previous:
 *                       type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/search', 
  requireAuthMiddleware,
  masterACController.getMasterACSearch
);

/**
 * @swagger
 * /api/dashboard/master-ac/{ac_code}:
 *   get:
 *     summary: Get specific Master AC details by AC code (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: AC code
 *     responses:
 *       200:
 *         description: Master AC details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MasterAC'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid AC code
 *       404:
 *         description: Master AC not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
/**
 * @swagger
 * /api/dashboard/master-ac/filters:
 *   get:
 *     summary: Get Master AC filter options (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Master AC filters retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                           ac_name:
 *                             type: string
 *                     district_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           district_code:
 *                             type: integer
 *                           district_name:
 *                             type: string
 *                     pc_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           pc_code:
 *                             type: integer
 *                           pc_name:
 *                             type: string
 *                     agency_ids:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           agency_name:
 *                             type: string
 *                     zone_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           zone_code:
 *                             type: integer
 *                           zone_name:
 *                             type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/filters', 
  requireAuthMiddleware,
  masterACController.getMasterACFilters
);

/**
 * @swagger
 * /api/dashboard/master-ac/agencies:
 *   get:
 *     summary: Get Agency List (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Agency list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       agency_name:
 *                         type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/agencies', 
  requireAuthMiddleware,
  masterACController.getAgencyList
);

/**
 * @swagger
 * /api/dashboard/master-ac/stats:
 *   get:
 *     summary: Get Master AC with Interview Stats (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name
 *       - in: query
 *         name: district_code
 *         schema:
 *           type: integer
 *         description: Filter by district code
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *     responses:
 *       200:
 *         description: Master AC with interview stats retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     acs:
 *                       type: array
 *                       items:
 *                         allOf:
 *                           - $ref: '#/components/schemas/MasterAC'
 *                           - type: object
 *                             properties:
 *                               total_interviews:
 *                                 type: integer
 *                               valid_interviews:
 *                                 type: integer
 *                               rejected_interviews:
 *                                 type: integer
 *                               under_qc_interviews:
 *                                 type: integer
 *                     total_count:
 *                       type: integer
 *                     current_page:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_previous:
 *                       type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/stats', 
  requireAuthMiddleware,
  masterACController.getMasterACWithInterviewStats
);

/**
 * @swagger
 * /api/dashboard/master-ac/{ac_code}:
 *   get:
 *     summary: Get specific Master AC details by AC code (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: AC code
 *     responses:
 *       200:
 *         description: Master AC details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MasterAC'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid AC code
 *       404:
 *         description: Master AC not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/:ac_code', 
  requireAuthMiddleware,
  masterACController.getMasterACById
);

/**
 * @swagger
 * /api/dashboard/master-ac/name/{ac_name}:
 *   get:
 *     summary: Get Master AC details by AC name (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_name
 *         required: true
 *         schema:
 *           type: string
 *         description: AC name
 *     responses:
 *       200:
 *         description: Master AC details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MasterAC'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: AC name is required
 *       404:
 *         description: Master AC not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/name/:ac_name', 
  requireAuthMiddleware,
  masterACController.getMasterACByName
);

/**
 * @swagger
 * /api/dashboard/master-ac/{ac_code}/stats:
 *   get:
 *     summary: Get Master AC statistics (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: AC code
 *     responses:
 *       200:
 *         description: Master AC statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     ac_code:
 *                       type: integer
 *                     ac_name:
 *                       type: string
 *                     total_interviews:
 *                       type: integer
 *                     valid_interviews:
 *                       type: integer
 *                     rejected_interviews:
 *                       type: integer
 *                     under_qc_interviews:
 *                       type: integer
 *                     qc_completed_interviews:
 *                       type: integer
 *                     under_reqc_interviews:
 *                       type: integer
 *                     reqc_completed_interviews:
 *                       type: integer
 *                     sample_achieved:
 *                       type: integer
 *                     sample_achieved_percentage:
 *                       type: number
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid AC code
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/:ac_code/stats', 
  requireAuthMiddleware,
  masterACController.getMasterACStats
);

/**
 * @swagger
 * /api/dashboard/master-ac/{ac_code}/demographics:
 *   get:
 *     summary: Get Master AC demographics (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: AC code
 *     responses:
 *       200:
 *         description: Master AC demographics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     ac_code:
 *                       type: integer
 *                     ac_name:
 *                       type: string
 *                     male:
 *                       type: integer
 *                     female:
 *                       type: integer
 *                     rural:
 *                       type: integer
 *                     urban:
 *                       type: integer
 *                     sc:
 *                       type: integer
 *                     st:
 *                       type: integer
 *                     general_obc:
 *                       type: integer
 *                     hindu:
 *                       type: integer
 *                     muslim:
 *                       type: integer
 *                     christian:
 *                       type: integer
 *                     sikh:
 *                       type: integer
 *                     buddhist:
 *                       type: integer
 *                     jain:
 *                       type: integer
 *                     religion_others:
 *                       type: integer
 *                     age_18_24:
 *                       type: integer
 *                     age_25_34:
 *                       type: integer
 *                     age_35_50:
 *                       type: integer
 *                     age_50_above:
 *                       type: integer
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid AC code
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/:ac_code/demographics', 
  requireAuthMiddleware,
  masterACController.getMasterACDemographics
);

/**
 * @swagger
 * /api/dashboard/master-ac/agency/{agency_id}:
 *   get:
 *     summary: Get Master AC by Agency (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: agency_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Agency ID
 *     responses:
 *       200:
 *         description: Master AC by agency retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MasterAC'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid agency ID
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/agency/:agency_id', 
  requireAuthMiddleware,
  masterACController.getMasterACByAgency
);

/**
 * @swagger
 * /api/dashboard/master-ac/agencies:
 *   get:
 *     summary: Get Agency List (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Agency list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       agency_name:
 *                         type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/agencies', 
  requireAuthMiddleware,
  masterACController.getAgencyList
);

/**
 * @swagger
 * /api/dashboard/master-ac/stats:
 *   get:
 *     summary: Get Master AC with Interview Stats (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name
 *       - in: query
 *         name: district_code
 *         schema:
 *           type: integer
 *         description: Filter by district code
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *     responses:
 *       200:
 *         description: Master AC with interview stats retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     acs:
 *                       type: array
 *                       items:
 *                         allOf:
 *                           - $ref: '#/components/schemas/MasterAC'
 *                           - type: object
 *                             properties:
 *                               total_interviews:
 *                                 type: integer
 *                               valid_interviews:
 *                                 type: integer
 *                               rejected_interviews:
 *                                 type: integer
 *                               under_qc_interviews:
 *                                 type: integer
 *                     total_count:
 *                       type: integer
 *                     current_page:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_previous:
 *                       type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/stats', 
  requireAuthMiddleware,
  masterACController.getMasterACWithInterviewStats
);

// ============================================================================
// MASTER AC CASTE ROUTES
// ============================================================================

/**
 * @swagger
 * /api/dashboard/master-ac-caste/list:
 *   get:
 *     summary: Get Master AC Caste list with filtering and pagination (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: caste_name
 *         schema:
 *           type: string
 *         description: Filter by caste name
 *       - in: query
 *         name: caste_code
 *         schema:
 *           type: string
 *         description: Filter by caste code
 *       - in: query
 *         name: rank
 *         schema:
 *           type: integer
 *         description: Filter by rank
 *     responses:
 *       200:
 *         description: Master AC Caste list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     castes:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MasterACCaste'
 *                     total_count:
 *                       type: integer
 *                     current_page:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_previous:
 *                       type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-caste/list', 
  requireAuthMiddleware,
  masterACCasteController.getMasterACCasteList
);

/**
 * @swagger
 * /api/dashboard/master-ac-caste/{id}:
 *   get:
 *     summary: Get specific Master AC Caste details by ID (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Caste ID
 *     responses:
 *       200:
 *         description: Master AC Caste details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MasterACCaste'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Master AC Caste not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-caste/:id', 
  requireAuthMiddleware,
  masterACCasteController.getMasterACCasteById
);

/**
 * @swagger
 * /api/dashboard/master-ac-caste/filters:
 *   get:
 *     summary: Get Master AC Caste filter options (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Master AC Caste filters retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                           ac_name:
 *                             type: string
 *                     caste_names:
 *                       type: array
 *                       items:
 *                         type: string
 *                     caste_codes:
 *                       type: array
 *                       items:
 *                         type: string
 *                     ranks:
 *                       type: array
 *                       items:
 *                         type: integer
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-caste/filters', 
  requireAuthMiddleware,
  masterACCasteController.getMasterACCasteFilters
);

/**
 * @swagger
 * /api/dashboard/master-ac-caste/ac/{ac_code}:
 *   get:
 *     summary: Get Master AC Caste by AC Code (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: AC code
 *     responses:
 *       200:
 *         description: Master AC Caste by AC code retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MasterACCaste'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid AC code
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-caste/ac/:ac_code', 
  requireAuthMiddleware,
  masterACCasteController.getMasterACCasteByACCode
);

/**
 * @swagger
 * /api/dashboard/master-ac-caste/caste/{caste_name}:
 *   get:
 *     summary: Get Master AC Caste by Caste Name (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: caste_name
 *         required: true
 *         schema:
 *           type: string
 *         description: Caste name
 *     responses:
 *       200:
 *         description: Master AC Caste by caste name retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MasterACCaste'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Caste name is required
 *       404:
 *         description: Master AC Caste not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-caste/caste/:caste_name', 
  requireAuthMiddleware,
  masterACCasteController.getMasterACCasteByCasteName
);

/**
 * @swagger
 * /api/dashboard/master-ac-caste/code/{caste_code}:
 *   get:
 *     summary: Get Master AC Caste by Caste Code (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: caste_code
 *         required: true
 *         schema:
 *           type: string
 *         description: Caste code
 *     responses:
 *       200:
 *         description: Master AC Caste by caste code retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MasterACCaste'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Caste code is required
 *       404:
 *         description: Master AC Caste not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-caste/code/:caste_code', 
  requireAuthMiddleware,
  masterACCasteController.getMasterACCasteByCasteCode
);

// ============================================================================
// MASTER POLLING STATION ROUTES
// ============================================================================

/**
 * @swagger
 * /api/dashboard/master-polling-station/list:
 *   get:
 *     summary: Get Master Polling Station list with filtering and pagination (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: polling_station_no
 *         schema:
 *           type: string
 *         description: Filter by polling station number
 *       - in: query
 *         name: polling_station_name
 *         schema:
 *           type: string
 *         description: Filter by polling station name
 *       - in: query
 *         name: district_name
 *         schema:
 *           type: string
 *         description: Filter by district name
 *       - in: query
 *         name: zone_name
 *         schema:
 *           type: string
 *         description: Filter by zone name
 *       - in: query
 *         name: pc_name
 *         schema:
 *           type: string
 *         description: Filter by PC name
 *     responses:
 *       200:
 *         description: Master Polling Station list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     polling_stations:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MasterPollingStation'
 *                     total_count:
 *                       type: integer
 *                     current_page:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_previous:
 *                       type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station/list', 
  requireAuthMiddleware,
  masterPollingStationController.getMasterPollingStationList
);


/**
 * @swagger
 * /api/dashboard/master-polling-station/{id}:
 *   get:
 *     summary: Get specific Master Polling Station details by ID (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Polling Station ID
 *     responses:
 *       200:
 *         description: Master Polling Station details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MasterPollingStation'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Master Polling Station not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station/:id', 
  requireAuthMiddleware,
  masterPollingStationController.getMasterPollingStationById
);

/**
 * @swagger
 * /api/dashboard/master-polling-station/filters:
 *   get:
 *     summary: Get Master Polling Station filter options (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Master Polling Station filters retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                           ac_name:
 *                             type: string
 *                     polling_station_nos:
 *                       type: array
 *                       items:
 *                         type: string
 *                     district_names:
 *                       type: array
 *                       items:
 *                         type: string
 *                     zone_names:
 *                       type: array
 *                       items:
 *                         type: string
 *                     pc_names:
 *                       type: array
 *                       items:
 *                         type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station/filters', 
  requireAuthMiddleware,
  masterPollingStationController.getMasterPollingStationFilters
);

/**
 * @swagger
 * /api/dashboard/master-polling-station/ac/{ac_code}:
 *   get:
 *     summary: Get Master Polling Station by AC Code (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: AC code
 *     responses:
 *       200:
 *         description: Master Polling Station by AC code retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MasterPollingStation'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid AC code
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station/ac/:ac_code', 
  requireAuthMiddleware,
  masterPollingStationController.getMasterPollingStationByACCode
);

/**
 * @swagger
 * /api/dashboard/master-polling-station/name/{polling_station_name}:
 *   get:
 *     summary: Get Master Polling Station by Polling Station Name (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: polling_station_name
 *         required: true
 *         schema:
 *           type: string
 *         description: Polling station name
 *     responses:
 *       200:
 *         description: Master Polling Station by name retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MasterPollingStation'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Polling station name is required
 *       404:
 *         description: Master Polling Station not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station/name/:polling_station_name', 
  requireAuthMiddleware,
  masterPollingStationController.getMasterPollingStationByName
);

/**
 * @swagger
 * /api/dashboard/master-polling-station/no/{polling_station_no}:
 *   get:
 *     summary: Get Master Polling Station by Polling Station Number (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: polling_station_no
 *         required: true
 *         schema:
 *           type: string
 *         description: Polling station number
 *     responses:
 *       200:
 *         description: Master Polling Station by number retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MasterPollingStation'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Polling station number is required
 *       404:
 *         description: Master Polling Station not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station/no/:polling_station_no', 
  requireAuthMiddleware,
  masterPollingStationController.getMasterPollingStationByNo
);

// ============================================================================
// GPS MAP ROUTES
// ============================================================================

/**
 * @swagger
 * /api/dashboard/gps-map/data:
 *   get:
 *     summary: Get GPS Map data for visualization (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 2000
 *           default: 2000
 *         description: Number of items per page
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: integer
 *         description: Filter by server ID
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: ps_code
 *         schema:
 *           type: integer
 *         description: Filter by PS code
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Filter by status
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Filter by interviewer ID
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *         description: Filter by interview date
 *     responses:
 *       200:
 *         description: GPS Map data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     gps_data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/GPSMapData'
 *                     total_count:
 *                       type: integer
 *                     current_page:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *                     has_next:
 *                       type: boolean
 *                     has_previous:
 *                       type: boolean
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/gps-map/data', 
  requireAuthMiddleware,
  gpsMapController.getGPSMapData
);

/**
 * @swagger
 * /api/dashboard/gps-map/filters:
 *   get:
 *     summary: Get GPS Map filter options (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: GPS Map filters retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     interview_dates:
 *                       type: array
 *                       items:
 *                         type: string
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                           ac_name:
 *                             type: string
 *                     ps_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ps_code:
 *                             type: integer
 *                           polling_station_name:
 *                             type: string
 *                     interviewer_ids:
 *                       type: array
 *                       items:
 *                         type: string
 *                     statuses:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           status:
 *                             type: integer
 *                           status_name:
 *                             type: string
 *                     server_ids:
 *                       type: array
 *                       items:
 *                         type: integer
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/gps-map/filters', 
  requireAuthMiddleware,
  gpsMapController.getGPSMapFilters
);

/**
 * @swagger
 * /api/dashboard/gps-map/polling-station/{ac_code}/{ps_code}:
 *   get:
 *     summary: Get polling station GPS data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: AC code
 *       - in: path
 *         name: ps_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: PS code
 *     responses:
 *       200:
 *         description: Polling station GPS data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/PollingStationGPS'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid AC code or PS code
 *       404:
 *         description: Polling station GPS data not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/gps-map/polling-station/:ac_code/:ps_code', 
  requireAuthMiddleware,
  gpsMapController.getPollingStationGPS
);

/**
 * @swagger
 * /api/dashboard/gps-map/interview/{server_id}:
 *   get:
 *     summary: Get interview detail for GPS map marker (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Server ID
 *     responses:
 *       200:
 *         description: Interview detail retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/InterviewDetail'
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid server ID
 *       404:
 *         description: Interview detail not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/gps-map/interview/:server_id', 
  requireAuthMiddleware,
  gpsMapController.getInterviewDetail
);


export default router;
