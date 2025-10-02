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
  SampleSizeSettingDto,
  SurveyDatesSettingDto,
  ProjectThemeSettingDto,
  QuestionTypeSettingDto,
  ReportDaysDto,
  ReportLevelDto,
  QualityReportStatusListDto,
  InterviewersListDto,
  SupervisorListDto,
  BroadcastLogDetailDto
} from '@/dto/analytics.dto';

// Import reports DTOs from separate reports.dto.ts file
import {
  ProgressReportDto
} from '@/dto/reports.dto';

// Import interview log DTOs
import { InterviewLogQueryDto } from '@/dto/interview-log.dto';

// Import rejection report DTOs
import { RejectionReportQueryDto, RejectionReportExportDto } from '@/dto/rejection-report.dto';

// Import the controllers
import { dashboardController } from '@/controllers/analytics/dashboard.controller';
import { interviewLogController } from '@/controllers/analytics/interview-log.controller';
import { rejectionReportController } from '@/controllers/analytics/rejection-report.controller';
import { dropdownController } from '@/controllers/dropdown.controller';
import fieldworkProgressRoutes from '@/routes/fd/fieldwork-progress.routes';
import basicDemographicsRoutes from '@/routes/fd/basic-demographics.routes';
import demographicsCasteRoutes from '@/routes/fd/demographics-caste.routes';
import { 
  getGenderWiseDemographic,
  getAgeWiseDemographic,
  getReligionWiseDemographic,
  getSocialCategoryWiseDemographic,
  getCasteWiseDemographic,
  testDemographicQueries
} from '@/controllers/analytics/demographic.controller';

// Import data quality controllers
import { getDataQuality } from '@/controllers/dataquality/dataquality.controller';
import { getQCTeamRegistration } from '@/controllers/dataquality/qc-team-registration.controller';
import { getQCUserRegistration } from '@/controllers/dataquality/qc-user-registration.controller';
import { getQCUserProgress } from '@/controllers/dataquality/qc-user-progress.controller';
import { getInterviewList } from '@/controllers/dataquality/interview-list.controller';
import { getQCUserPendingData } from '@/controllers/dataquality/qc-user-pending-data.controller';
import { getACWisePendingData } from '@/controllers/dataquality/ac-wise-pending-data.controller';
import { getInterviewDateWiseReport } from '@/controllers/dataquality/interview-date-wise.controller';
import { getEnumeratorWiseReport } from '@/controllers/dataquality/enumerator-wise.controller';
import { getAcWiseReport } from '@/controllers/dataquality/ac-wise-report.controller';
import { getAssignedAcReport } from '@/controllers/dataquality/assigned-ac-report.controller';
import { DemographicPCController } from '@/controllers/dataquality/demographic-pc.controller';
import { DataQualityDto } from '@/dto/dataquality/dataquality.dto';
import { QCTeamRegistrationDto } from '@/dto/dataquality/qc-team-registration.dto';
import { QCUserRegistrationQueryDto } from '@/dto/dataquality/qc-user-registration.dto';
import { QCUserProgressQueryDto } from '@/dto/dataquality/qc-user-progress.dto';
import { InterviewListDto } from '@/dto/dataquality/interview-list.dto';
import { QCUserPendingDataDto } from '@/dto/dataquality/qc-user-pending-data.dto';
import { ACWisePendingDataDto } from '@/dto/dataquality/ac-wise-pending-data.dto';
import { InterviewDateWiseDto } from '@/dto/dataquality/interview-date-wise.dto';
import { EnumeratorWiseDto } from '@/dto/dataquality/enumerator-wise.dto';
import { AssignedAcReportDto } from '@/dto/dataquality/assigned-ac-report.dto';
import { DemographicPCDto } from '@/dto/dataquality/demographic-pc.dto';
import {
  getProgressReport
} from '@/controllers/analytics/reports.controller';

const router = Router();
const demographicPCController = new DemographicPCController();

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
 * /api/progress-report:
 *   get:
 *     summary: Get progress report (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve comprehensive progress reports with detailed analytics for AC, PC, polling stations, and interviewer levels
 *     tags: [Progress Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: report_days
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, day before yesterday, last 3 days, last 7 days, last 15 days, currentmonth, custom]
 *         description: Report period for data filtering
 *         example: "all"
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [progress, quality]
 *         description: Type of report - progress shows completion metrics, quality shows pass/fail analysis
 *         example: "progress"
 *       - in: query
 *         name: level
 *         required: true
 *         schema:
 *           type: string
 *           enum: [ac, pc, polingstation, interviewer]
 *         description: Report level - AC (Assembly Constituency), PC (Parliamentary Constituency), polling station, or interviewer
 *         example: "ac"
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: AC code (required for polingstation and interviewer levels)
 *         example: 1
 *     responses:
 *       200:
 *         description: Progress report retrieved successfully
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
 *                     report_level:
 *                       type: string
 *                       example: "ac"
 *                     filters:
 *                       type: object
 *                       properties:
 *                         report_days:
 *                           type: string
 *                         type:
 *                           type: string
 *                         level:
 *                           type: string
 *                         ac_code:
 *                           type: integer
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           sr_no:
 *                             type: number
 *                           ac_code:
 *                             type: string
 *                           ac_name:
 *                             type: string
 *                           district_name:
 *                             type: string
 *                           pc_name:
 *                             type: string
 *                           target_sample:
 *                             type: number
 *                           interviewer:
 *                             type: number
 *                           pscovered:
 *                             type: number
 *                           total_interview:
 *                             type: number
 *                           invalid:
 *                             type: number
 *                           reject_auto:
 *                             type: number
 *                           count_after_termination_and_rejection:
 *                             type: number
 *                           interview_gps_pending:
 *                             type: number
 *                           interview_gps_reject:
 *                             type: number
 *                           valid:
 *                             type: number
 *                           failed:
 *                             type: number
 *                           under_qc:
 *                             type: number
 *                           female_per:
 *                             type: number
 *                           without_phone_per:
 *                             type: number
 *                           sc:
 *                             type: number
 *                           sc_category_per:
 *                             type: number
 *                           muslim:
 *                             type: number
 *                           muslim_category_per:
 *                             type: number
 *                           age_18_24_per:
 *                             type: number
 *                           age_50_above_per:
 *                             type: number
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_target_sample:
 *                           type: number
 *                         total_interviews:
 *                           type: number
 *                         total_valid:
 *                           type: number
 *                         total_invalid:
 *                           type: number
 *                     total_records:
 *                       type: number
 *                       example: 243
 *                 message:
 *                   type: string
 *                   example: "Progress report retrieved successfully"
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
 * @swagger
 * /api/demographic/genderwise:
 *   get:
 *     summary: Get gender-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve demographic statistics broken down by gender for all Assembly Constituencies
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Gender-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GenderWiseDemographic'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/demographic/genderwise', 
  requireAuthMiddleware,
  asyncHandler(getGenderWiseDemographic)
);

/**
 * @swagger
 * /api/demographic/agewise:
 *   get:
 *     summary: Get age-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve demographic statistics broken down by age groups for all Assembly Constituencies
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Age-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AgeWiseDemographic'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/demographic/agewise', 
  requireAuthMiddleware,
  asyncHandler(getAgeWiseDemographic)
);

/**
 * @swagger
 * /api/demographic/religionwise:
 *   get:
 *     summary: Get religion-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve demographic statistics broken down by religion for all Assembly Constituencies
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Religion-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReligionWiseDemographic'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/demographic/religionwise', 
  requireAuthMiddleware,
  asyncHandler(getReligionWiseDemographic)
);

/**
 * @swagger
 * /api/demographic/socialcategorywise:
 *   get:
 *     summary: Get social category-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve demographic statistics broken down by social category (SC/ST/General) for all Assembly Constituencies
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Social category-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SocialCategoryWiseDemographic'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/demographic/socialcategorywise', 
  requireAuthMiddleware,
  asyncHandler(getSocialCategoryWiseDemographic)
);

/**
 * @swagger
 * /api/demographic/castewise:
 *   get:
 *     summary: Get caste-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve demographic statistics broken down by caste for all Assembly Constituencies
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Caste-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CasteWiseDemographic'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/demographic/castewise', 
  requireAuthMiddleware,
  asyncHandler(getCasteWiseDemographic)
);

/**
 * ========================================
 * REPORTS ROUTES
 * ========================================
 */

/**
 * GET /api/progress-report
 * Get progress report with filtering options
 * PRIMARY USED IN PMT DASHBOARD - Progress tracking
 */
router.get('/progress-report', 
  requireAuthMiddleware,
  validateQuery(ProgressReportDto),
  asyncHandler(getProgressReport)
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
  asyncHandler(async (req, res, next) => {
    // TODO: Implement Demographic controller with new architecture
    res.status(501).json({ message: 'Demographic routes not yet refactored' });
  })
);



/**
 * @swagger
 * /api/test/demographic:
 *   get:
 *     summary: Test demographic queries (PRIMARY USED IN PMT DASHBOARD)
 *     description: Test endpoint to verify demographic queries and database connection without authentication
 *     tags: [Test]
 *     responses:
 *       200:
 *         description: Demographic test queries executed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Demographic test queries executed successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_interviews:
 *                       type: object
 *                     gender_distribution:
 *                       type: object
 *                     age_distribution:
 *                       type: object
 *                     religion_distribution:
 *                       type: object
 *                     social_category_distribution:
 *                       type: object
 *                     caste_distribution:
 *                       type: object
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
 * GET /api/dataquality
 * Get data quality and fieldwork progress summary
 * PRIMARY USED IN PMT DASHBOARD - Data quality analytics and progress tracking
 */
router.get('/dataquality', 
  requireAuthMiddleware,
  asyncHandler(getDataQuality)
);

/**
 * GET /api/qc-team-registration
 * Get QC team registration and agency information
 * PRIMARY USED IN PMT DASHBOARD - QC team registration and agency management
 */
router.get('/qc-team-registration', 
  requireAuthMiddleware,
  asyncHandler(getQCTeamRegistration)
);

/**
 * GET /api/qc-user-registration
 * Get QC user registration and management information
 * PRIMARY USED IN PMT DASHBOARD - QC user registration and management
 */
router.get('/qc-user-registration', 
  requireAuthMiddleware,
  validateQuery(QCUserRegistrationQueryDto),
  asyncHandler(getQCUserRegistration)
);

/**
 * GET /api/progress/qc-user-progress
 * Get QC user progress and performance tracking data
 * PRIMARY USED IN PMT DASHBOARD - QC user progress and performance tracking
 */
router.get('/progress/qc-user-progress', 
  requireAuthMiddleware,
  validateQuery(QCUserProgressQueryDto),
  asyncHandler(getQCUserProgress)
);

/**
 * GET /api/progress/interview-list
 * Get interview list with QC information
 * PRIMARY USED IN PMT DASHBOARD - Interview list with QC information
 */
router.get('/progress/interview-list', 
  requireAuthMiddleware,
  validateQuery(InterviewListDto),
  asyncHandler(getInterviewList)
);

/**
 * GET /api/progress/qc-user-pending-data
 * Get QC user pending data and assignments
 * PRIMARY USED IN PMT DASHBOARD - QC user pending data and assignments
 */
router.get('/progress/qc-user-pending-data', 
  requireAuthMiddleware,
  validateQuery(QCUserPendingDataDto),
  asyncHandler(getQCUserPendingData)
);

/**
 * GET /api/ac-wise-pending-data
 * Get AC-wise pending data and QC breakdowns
 * PRIMARY USED IN PMT DASHBOARD - AC-wise pending data and QC breakdowns
 */
router.get('/ac-wise-pending-data', 
  requireAuthMiddleware,
  validateQuery(ACWisePendingDataDto),
  asyncHandler(getACWisePendingData)
);

/**
 * GET /api/report/interview-date-wise
 * Get interview date wise report and statistics
 * PRIMARY USED IN PMT DASHBOARD - Interview date wise report and statistics
 */
router.get('/report/interview-date-wise', 
  requireAuthMiddleware,
  validateQuery(InterviewDateWiseDto),
  asyncHandler(getInterviewDateWiseReport)
);

/**
 * GET /api/report/enumerator-wise
 * Get enumerator wise report and statistics
 * PRIMARY USED IN PMT DASHBOARD - Enumerator wise report and statistics
 */
router.get('/report/enumerator-wise', 
  requireAuthMiddleware,
  validateQuery(EnumeratorWiseDto),
  asyncHandler(getEnumeratorWiseReport)
);

/**
 * GET /api/report/acwisereport
 * Get AC wise report and statistics
 * PRIMARY USED IN PMT DASHBOARD - AC wise report and statistics
 */
router.get('/report/acwisereport', 
  requireAuthMiddleware,
  asyncHandler(getAcWiseReport)
);

router.get('/report/assigned-ac',
  requireAuthMiddleware,
  validateQuery(AssignedAcReportDto),
  asyncHandler(getAssignedAcReport)
);

/**
 * GET /api/demographicpc/genderwise
 * Get gender-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/genderwise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getGenderWise
);

/**
 * GET /api/demographicpc/agewise
 * Get age-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/agewise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getAgeWise
);

/**
 * GET /api/demographicpc/localitywise
 * Get locality-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/localitywise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getLocalityWise
);

/**
 * GET /api/demographicpc/religionwise
 * Get religion-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/religionwise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getReligionWise
);

/**
 * GET /api/demographicpc/socialcategorywise
 * Get social category-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/socialcategorywise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getSocialCategoryWise
);

/**
 * GET /api/demographicpc/castewise
 * Get caste-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/castewise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getCasteWise
);

// Fieldwork Progress Routes
router.use('/fieldwork-progress', fieldworkProgressRoutes);

// Basic Demographics Routes
router.use('/demographics', basicDemographicsRoutes);

// Demographics Caste Routes
router.use('/demographics/caste', demographicsCasteRoutes);

/**
 * ========================================
 * INTERVIEW LOG ROUTES
 * ========================================
 */

/**
 * @swagger
 * /api/overview/interview-log:
 *   get:
 *     summary: "Get interview logs with comprehensive filtering"
 *     description: "PRIMARY USED IN PMT DASHBOARD - Interview log monitoring and tracking with advanced filtering capabilities"
 *     tags: [Interview Log]
 *     security:
 *       - bearerAuth: []
 */

/**
 * GET /api/overview/interview-log
 * Get interview logs with filtering and pagination
 * PRIMARY USED IN PMT DASHBOARD - Interview log monitoring and tracking
 */
router.get('/overview/interview-log', 
  requireAuthMiddleware,
  validateQuery(InterviewLogQueryDto),
  asyncHandler(interviewLogController.getInterviewLogs)
);

/**
 * ========================================
 * DROPDOWN ROUTES
 * ========================================
 */

/**
 * GET /api/dropdown/agencies
 * Get all agencies for agency filter dropdown
 * PRIMARY USED IN PMT DASHBOARD - Interview log filter dropdowns
 */
router.get('/dropdown/agencies', 
  requireAuthMiddleware,
  asyncHandler(dropdownController.getAgencies)
);

/**
 * GET /api/dropdown/ac-list
 * Get all Assembly Constituencies
 * PRIMARY USED IN PMT DASHBOARD - Interview log filter dropdowns
 */
router.get('/dropdown/ac-list', 
  requireAuthMiddleware,
  asyncHandler(dropdownController.getACList)
);

/**
 * GET /api/dropdown/polling-stations
 * Get polling stations for selected AC
 * PRIMARY USED IN PMT DASHBOARD - Interview log filter dropdowns
 */
router.get('/dropdown/polling-stations', 
  requireAuthMiddleware,
  asyncHandler(dropdownController.getPollingStations)
);

/**
 * GET /api/dropdown/users
 * Get users filtered by agency and AC
 * PRIMARY USED IN PMT DASHBOARD - Interview log filter dropdowns
 */
router.get('/dropdown/users', 
  requireAuthMiddleware,
  asyncHandler(dropdownController.getUsers)
);

/**
 * GET /api/dropdown/interviewers
 * Get interviewers filtered by agency and AC
 * PRIMARY USED IN PMT DASHBOARD - Interview log filter dropdowns
 */
router.get('/dropdown/interviewers', 
  requireAuthMiddleware,
  asyncHandler(dropdownController.getInterviewers)
);

/**
 * ========================================
 * REJECTION REPORT ROUTES
 * ========================================
 */

/**
 * @swagger
 * /api/progress/rejectreport:
 *   get:
 *     summary: "Get rejection report with comprehensive filtering"
 *     description: "PRIMARY USED IN PMT DASHBOARD - Rejection report monitoring and analysis with advanced filtering capabilities"
 *     tags: [Rejection Report]
 *     security:
 *       - bearerAuth: []
 */

/**
 * GET /api/progress/rejectreport
 * Get rejection report with filtering and pagination
 * PRIMARY USED IN PMT DASHBOARD - Rejection report monitoring and analysis
 */
router.get('/progress/rejectreport', 
  requireAuthMiddleware,
  validateQuery(RejectionReportQueryDto),
  asyncHandler(rejectionReportController.getRejectionReport)
);

/**
 * GET /api/progress/rejectreport/export
 * Export rejection report data to CSV/Excel
 * PRIMARY USED IN PMT DASHBOARD - Rejection report data export
 */
router.get('/progress/rejectreport/export', 
  requireAuthMiddleware,
  validateQuery(RejectionReportExportDto),
  asyncHandler(rejectionReportController.exportRejectionReport)
);

/**
 * GET /api/progress/rejectreport/filter-options
 * Get filter options for rejection report interface
 * PRIMARY USED IN PMT DASHBOARD - Rejection report filter options
 */
router.get('/progress/rejectreport/filter-options', 
  requireAuthMiddleware,
  asyncHandler(rejectionReportController.getFilterOptions)
);

export default router;
