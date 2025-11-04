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
  BroadcastLogDetailDto,
  BroadcastLogDto
} from '@/dto/analytics.dto';

// Import reports DTOs from separate reports.dto.ts file
import {
  PerformanceReportDto
} from '@/dto/reports.dto';

// Import interview log DTOs
import { InterviewLogQueryDto } from '@/dto/interview-log.dto';

// Import rejection report DTOs
import { RejectionReportQueryDto, RejectionReportExportDto } from '@/dto/rejection-report.dto';

// Import the controllers
import { dashboardController } from '@/controllers/analytics/dashboard.controller';
import { getInterviewMastersController } from '@/controllers/analytics/interview-masters.controller';
import {
  getSampleSizeSetting,
  getSurveyDatesSetting,
  getProjectThemeSetting,
  getQuestionTypeSetting,
  getReportDays,
  getReportLevel,
  getQualityReportStatusList,
  getInterviewersList,
  getSupervisorList,
  getBroadcastLogDetail,
  getBroadcastLog
} from '@/controllers/analytics/settings.controller';
import { interviewLogController } from '@/controllers/analytics/interview-log.controller';
import { rejectionReportController } from '@/controllers/analytics/rejection-report.controller';
import { dropdownController } from '@/controllers/dropdown.controller';
import { getAgencies, getCurrentAgency, selectAgency } from '@/controllers/agency-selection.controller';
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
import { QCUserRegistrationQueryDto } from '@/dto/dataquality/qc-user-registration.dto';
import { QCUserProgressQueryDto } from '@/dto/dataquality/qc-user-progress.dto';
import { InterviewListDto } from '@/dto/dataquality/interview-list.dto';
import { QCUserPendingDataDto } from '@/dto/dataquality/qc-user-pending-data.dto';
import { ACWisePendingDataDto } from '@/dto/dataquality/ac-wise-pending-data.dto';
import { InterviewDateWiseDto } from '@/dto/dataquality/interview-date-wise.dto';
import { EnumeratorWiseDto } from '@/dto/dataquality/enumerator-wise.dto';
import { AssignedAcReportDto } from '@/dto/dataquality/assigned-ac-report.dto';
import { DemographicPCDto } from '@/dto/dataquality/demographic-pc.dto';
import { gpsMapController as dataQualityGpsController } from '@/controllers/dataquality/gps-map.controller';
import { GpsMapQueryDto } from '@/dto/dataquality/gps-map.dto';
import {
  getPerformanceReport,
  getACListForDropdown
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
import { getInterviewDetailController, getMasterACIndexController, getTeamRegistrationController, getMasterPollingStationDynamicController } from '@/container/service-container';
import { MasterACController } from '@/controllers/analytics/master-ac.controller';
import { MasterACCasteController } from '@/controllers/analytics/master-ac-caste.controller';
import { MasterPollingStationController } from '@/controllers/analytics/master-polling-station.controller';
import { GPSMapController } from '@/controllers/analytics/gps-map.controller';
import { ProjectSettingController } from '@/controllers/project-setting.controller';
import { ProjectSettingRepository } from '@/repositories/project-setting.repository';
import { ProjectSettingService } from '@/services/project-setting.service';
import { TeamRegistrationNewController } from '@/controllers/analytics/team-registration-new.controller';
import { TeamRegistrationNewRepository } from '@/repositories/team-registration-new.repository';
import { TeamRegistrationNewService } from '@/services/team-registration-new.service';

const router = Router();
const demographicPCController = new DemographicPCController();

// Project Setting Controller Factory
const getProjectSettingController = () => {
  const projectSettingRepository = new ProjectSettingRepository();
  const projectSettingService = new ProjectSettingService(projectSettingRepository);
  return new ProjectSettingController(projectSettingService);
};

// Team Registration New Controller Factory
const getTeamRegistrationNewController = () => {
  const teamRegistrationNewRepository = new TeamRegistrationNewRepository();
  const teamRegistrationNewService = new TeamRegistrationNewService(teamRegistrationNewRepository);
  return new TeamRegistrationNewController(teamRegistrationNewService);
};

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
 * GET /api/performance-report
 * Get performance report with filtering options
 * PRIMARY USED IN PMT DASHBOARD - Performance tracking
 */
router.get('/performance-report', 
  requireAuthMiddleware,
  validateQuery(PerformanceReportDto),
  asyncHandler(getPerformanceReport)
);

/**
 * GET /api/performance-report/aclist
 * Get AC list for dropdown selection
 * PRIMARY USED IN PMT DASHBOARD - AC dropdown for performance reports
 */
router.get('/performance-report/aclist', 
  requireAuthMiddleware,
  asyncHandler(getACListForDropdown)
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
 * GET /api/broadcast/log
 * Get broadcast log for today
 * PRIMARY USED IN PMT DASHBOARD - Broadcast log monitoring and tracking
 */
router.get('/broadcast/log', 
  requireAuthMiddleware,
  asyncHandler(getBroadcastLog)
);


/**
 * GET /api/broadcast/logdetail
 * Get broadcast log details for today
 * PRIMARY USED IN PMT DASHBOARD - Broadcast log detail monitoring and tracking
 */
router.get('/broadcast/logdetail', 
  requireAuthMiddleware,
  asyncHandler(getBroadcastLogDetail)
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
  asyncHandler(getSampleSizeSetting)
);

/**
 * GET /api/setting/dates
 * Get survey dates settings (Legacy route)
 * PRIMARY USED IN PMT DASHBOARD - Survey dates configuration management
 */
router.get('/setting/dates', 
  asyncHandler(getSurveyDatesSetting)
);

/**
 * GET /api/setting/theme
 * Get project themes settings (Legacy route)
 * PRIMARY USED IN PMT DASHBOARD - Project themes configuration management
 */
router.get('/setting/theme', 
  asyncHandler(getProjectThemeSetting)
);

/**
 * GET /api/setting/questiontype
 * Get question type for SPSS file settings
 * PRIMARY USED IN PMT DASHBOARD - Question type configuration management
 */
router.get('/setting/questiontype', 
  asyncHandler(getQuestionTypeSetting)
);


/**
 * GET /api/reportdays
 * Get report days options
 * PRIMARY USED IN PMT DASHBOARD - Report days filter options
 */
router.get('/reportdays', 
  asyncHandler(getReportDays)
);

/**
 * GET /api/reportlevel
 * Get report level options
 * PRIMARY USED IN PMT DASHBOARD - Report level filter options
 */
router.get('/reportlevel', 
  asyncHandler(getReportLevel)
);

/**
 * GET /api/qualityreportstatuslist
 * Get quality report status list options
 * PRIMARY USED IN PMT DASHBOARD - Quality report status filter options
 */
router.get('/qualityreportstatuslist', 
  asyncHandler(getQualityReportStatusList)
);

/**
 * GET /api/interviewerslist
 * Get interviewers list
 * PRIMARY USED IN PMT DASHBOARD - Interviewers filter options
 */
router.get('/interviewerslist', 
  asyncHandler(getInterviewersList)
);

/**
 * GET /api/supervisorlist
 * Get supervisors list
 * PRIMARY USED IN PMT DASHBOARD - Supervisors filter options
 */
router.get('/supervisorlist', 
  asyncHandler(getSupervisorList)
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
<<<<<<< ours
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
 *           maximum: 300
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
 *           maximum: 300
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
 * /api/dashboard/master-ac/update/{ac_code}:
 *   get:
 *     summary: Get Master AC data for update form
 *     description: Retrieve Master AC demographic data for populating the update form
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code to retrieve for update
 *     responses:
 *       200:
 *         description: Master AC data retrieved successfully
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
 *                     ac_code:
 *                       type: integer
 *                       example: 1
 *                     ac_name:
 *                       type: string
 *                       example: "Sample AC"
 *                     male:
 *                       type: number
 *                       example: 52.5
 *                     female:
 *                       type: number
 *                       example: 47.5
 *                     rural:
 *                       type: number
 *                       example: 60.0
 *                     urban:
 *                       type: number
 *                       example: 40.0
 *                     sc:
 *                       type: number
 *                       example: 15.0
 *                     st:
 *                       type: number
 *                       example: 8.0
 *                     obc:
 *                       type: number
 *                       example: 35.0
 *                     general:
 *                       type: number
 *                       example: 42.0
 *                     hindu:
 *                       type: number
 *                       example: 80.0
 *                     muslim:
 *                       type: number
 *                       example: 15.0
 *                     christian:
 *                       type: number
 *                       example: 2.0
 *                     sikh:
 *                       type: number
 *                       example: 1.5
 *                     buddhist:
 *                       type: number
 *                       example: 0.5
 *                     jain:
 *                       type: number
 *                       example: 0.5
 *                     other_religion:
 *                       type: number
 *                       example: 0.5
 *                     age_18_25:
 *                       type: number
 *                       example: 20.0
 *                     age_26_35:
 *                       type: number
 *                       example: 25.0
 *                     age_36_45:
 *                       type: number
 *                       example: 22.0
 *                     age_46_55:
 *                       type: number
 *                       example: 18.0
 *                     age_56_65:
 *                       type: number
 *                       example: 10.0
 *                     age_66_plus:
 *                       type: number
 *                       example: 5.0
 *                 message:
 *                   type: string
 *                   example: "Master AC data retrieved for update form"
 *       400:
 *         description: Bad request - Invalid AC code
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Master AC not found
 *       500:
 *         description: Internal server error
 *   put:
 *     summary: Update Master AC demographic data
 *     description: Updates demographic data for a specific Assembly Constituency including gender, locality, social category, religion, and age group percentages
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code to update
 *         example: 123
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ac_name:
 *                 type: string
 *                 maxLength: 30
 *                 description: AC name
 *                 example: "Sample AC Name"
 *               total_electorate:
 *                 type: integer
 *                 description: Total electorate count
 *                 example: 150000
 *               male:
 *                 type: number
 *                 description: Male percentage
 *                 example: 52.5
 *               female:
 *                 type: number
 *                 description: Female percentage
 *                 example: 47.5
 *               rural:
 *                 type: number
 *                 description: Rural percentage
 *                 example: 65.0
 *               urban:
 *                 type: number
 *                 description: Urban percentage
 *                 example: 35.0
 *               sc:
 *                 type: number
 *                 description: Scheduled Caste percentage
 *                 example: 15.0
 *               st:
 *                 type: number
 *                 description: Scheduled Tribe percentage
 *                 example: 8.0
 *               general_obc:
 *                 type: number
 *                 description: General/OBC percentage
 *                 example: 77.0
 *               hindu:
 *                 type: number
 *                 description: Hindu percentage
 *                 example: 80.0
 *               muslim:
 *                 type: number
 *                 description: Muslim percentage
 *                 example: 15.0
 *               christian:
 *                 type: number
 *                 description: Christian percentage
 *                 example: 2.0
 *               sikh:
 *                 type: number
 *                 description: Sikh percentage
 *                 example: 1.0
 *               buddhist:
 *                 type: number
 *                 description: Buddhist percentage
 *                 example: 0.5
 *               jain:
 *                 type: number
 *                 description: Jain percentage
 *                 example: 0.5
 *               religion_others:
 *                 type: number
 *                 description: Other religions percentage
 *                 example: 0.5
 *               religion_not_stated:
 *                 type: number
 *                 description: Religion not stated percentage
 *                 example: 0.5
 *               age_18_24:
 *                 type: number
 *                 description: Age 18-24 percentage
 *                 example: 20.0
 *               age_25_34:
 *                 type: number
 *                 description: Age 25-34 percentage
 *                 example: 25.0
 *               age_35_50:
 *                 type: number
 *                 description: Age 35-50 percentage
 *                 example: 30.0
 *               age_50_above:
 *                 type: number
 *                 description: Age 50+ percentage
 *                 example: 25.0
 *     responses:
 *       200:
 *         description: Master AC updated successfully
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
 *                     ac_code:
 *                       type: integer
 *                       example: 123
 *                     updated:
 *                       type: boolean
 *                       example: true
 *                 message:
 *                   type: string
 *                   example: "Master AC updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *                   example: "req-123"
 *       400:
 *         description: Validation error or invalid AC code
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       property:
 *                         type: string
 *                         example: "male"
 *                       constraints:
 *                         type: object
 *                         example: {"isNumber": "male must be a number"}
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Master AC not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Master AC with code 123 not found"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac/update/:ac_code', 
  requireAuthMiddleware,
  masterACController.getMasterACForUpdate
);

router.put('/dashboard/master-ac/update/:ac_code', 
  requireAuthMiddleware,
  masterACController.updateMasterAC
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
 *           maximum: 300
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
 *           maximum: 300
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
 * /api/dashboard/master-ac-caste/search:
 *   get:
 *     summary: Get Master AC Caste with unified search filters (ac_code, caste_name, caste_code) (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: caste_name
 *         schema:
 *           type: string
 *         description: Filter by caste name (partial match)
 *       - in: query
 *         name: caste_code
 *         schema:
 *           type: string
 *         description: Filter by caste code (partial match)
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
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Master AC Caste search results retrieved successfully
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
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-caste/search', 
  requireAuthMiddleware,
  masterACCasteController.getMasterACCasteSearch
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

/**
 * @swagger
 * /api/dashboard/master-ac-caste/update/{id}:
 *   get:
 *     summary: Get Master AC Caste data for update form
 *     description: Retrieve Master AC Caste data for populating the update form
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Master AC Caste record ID to retrieve for update
 *     responses:
 *       200:
 *         description: Master AC Caste data retrieved successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     caste_name:
 *                       type: string
 *                       example: "General"
 *                     absoulte_caste:
 *                       type: number
 *                       example: 100
 *                     caste:
 *                       type: number
 *                       example: 25.5
 *                     caste_code:
 *                       type: number
 *                       example: 1
 *                     castecode:
 *                       type: string
 *                       example: "GEN"
 *                     minsample:
 *                       type: number
 *                       example: 50
 *                 message:
 *                   type: string
 *                   example: "Master AC Caste data retrieved for update form"
 *       400:
 *         description: Bad request - Invalid ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Master AC Caste not found
 *       500:
 *         description: Internal server error
 *   put:
 *     summary: Update Master AC Caste data
 *     description: Updates caste-specific demographic data for a specific Master AC Caste record including caste names, absolute caste values, caste percentages, caste codes, and minimum sample requirements
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Master AC Caste record ID to update
 *         example: 123
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               caste_name:
 *                 type: string
 *                 maxLength: 255
 *                 description: Caste name
 *                 example: "Scheduled Caste"
 *               absoulte_caste:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 999
 *                 description: Absolute caste value (0-999)
 *                 example: 150
 *               caste:
 *                 type: number
 *                 description: Caste percentage
 *                 example: 25.5
 *               caste_code:
 *                 type: integer
 *                 description: Caste code
 *                 example: 101
 *               castecode:
 *                 type: string
 *                 maxLength: 30
 *                 description: Caste code string
 *                 example: "SC001"
 *               minsample:
 *                 type: integer
 *                 minimum: 0
 *                 description: Minimum sample requirement
 *                 example: 50
 *     responses:
 *       200:
 *         description: Master AC Caste updated successfully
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
 *                     id:
 *                       type: integer
 *                       example: 123
 *                     updated:
 *                       type: boolean
 *                       example: true
 *                 message:
 *                   type: string
 *                   example: "Master AC Caste updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *                   example: "req-123"
 *       400:
 *         description: Validation error or invalid ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       property:
 *                         type: string
 *                         example: "absoulte_caste"
 *                       constraints:
 *                         type: object
 *                         example: {"max": "absoulte_caste must not be greater than 999"}
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Master AC Caste not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Master AC Caste with ID 123 not found"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-caste/update/:id', 
  requireAuthMiddleware,
  masterACCasteController.getMasterACCasteForUpdate
);

router.put('/dashboard/master-ac-caste/update/:id', 
  requireAuthMiddleware,
  masterACCasteController.updateMasterACCaste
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
 *           maximum: 15000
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
 * /api/dashboard/master-polling-station/search:
 *   get:
 *     summary: Get Master Polling Station with unified search filters (ac_code, polling_station_no, polling_station_name) (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: polling_station_no
 *         schema:
 *           type: string
 *         description: Filter by polling station number (partial match)
 *       - in: query
 *         name: polling_station_name
 *         schema:
 *           type: string
 *         description: Filter by polling station name (partial match)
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
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Master Polling Station search results retrieved successfully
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
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station/search', 
  requireAuthMiddleware,
  masterPollingStationController.getMasterPollingStationSearch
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

/**
 * @swagger
 * /api/dashboard/master-polling-station/search:
 *   get:
 *     summary: Get Master Polling Station with unified search filters (ac_code, polling_station_no, polling_station_name) (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: polling_station_no
 *         schema:
 *           type: string
 *         description: Filter by polling station number (partial match)
 *       - in: query
 *         name: polling_station_name
 *         schema:
 *           type: string
 *         description: Filter by polling station name (partial match)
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
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Master Polling Station search results retrieved successfully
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
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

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
 *                             example: 10
 *                           status_name:
 *                             type: string
 *                             example: "Valid"
 *                       description: Available interview statuses with proper names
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

// ==================== MASTER AC INDEX ROUTES (SIMPLIFIED VERSION) ====================

/**
 * @swagger
 * /api/dashboard/master-ac-index/list:
 *   get:
 *     summary: Get Master AC Index list with interview statistics (6 fields only) (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name (partial match)
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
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
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Master AC Index list retrieved successfully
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
 *                     master_acs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                             example: 101
 *                           ac_name:
 *                             type: string
 *                             example: "AC One"
 *                           agency_id:
 *                             type: integer
 *                             example: 1
 *                           agency_name:
 *                             type: string
 *                             example: "XYZ Agency"
 *                           total_interview:
 *                             type: integer
 *                             example: 120
 *                           valid_interview:
 *                             type: integer
 *                             example: 100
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
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-index/list', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterACIndexController();
    await controller.getMasterACIndexList(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/master-ac-index/filters:
 *   get:
 *     summary: Get Master AC Index filter options (agencies and ACs for dropdowns) (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Master AC Index filters retrieved successfully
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
 *                     agencies:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 1
 *                           agency_name:
 *                             type: string
 *                             example: "XYZ Agency"
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                             example: 101
 *                           ac_name:
 *                             type: string
 *                             example: "AC One"
 *                           display_name:
 *                             type: string
 *                             example: "AC One (101)"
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
router.get('/dashboard/master-ac-index/filters', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterACIndexController();
    await controller.getMasterACIndexFilters(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/master-ac-index/search:
 *   get:
 *     summary: Get Master AC Index search results with specific filters (agency and AC only) (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID (from agency table)
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code (from master_ac table)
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
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Master AC Index search results retrieved successfully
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
 *                     master_acs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                             example: 101
 *                           ac_name:
 *                             type: string
 *                             example: "AC One"
 *                           agency_id:
 *                             type: integer
 *                             example: 1
 *                           agency_name:
 *                             type: string
 *                             example: "XYZ Agency"
 *                           total_interview:
 *                             type: integer
 *                             example: 120
 *                           valid_interview:
 *                             type: integer
 *                             example: 100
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
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-index/search', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterACIndexController();
    await controller.getMasterACIndexSearch(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/master-ac-index/update:
 *   post:
 *     summary: Update agency assignment for Master AC Index (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ac_code
 *               - agency_id
 *             properties:
 *               ac_code:
 *                 type: integer
 *                 description: AC code to update
 *                 example: 145
 *               agency_id:
 *                 type: integer
 *                 description: Agency ID to assign
 *                 example: 1
 *     responses:
 *       200:
 *         description: Agency assignment updated successfully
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
 *                     ac_code:
 *                       type: integer
 *                       example: 145
 *                     agency_id:
 *                       type: integer
 *                       example: 1
 *                     message:
 *                       type: string
 *                       example: "Agency assignment updated successfully"
 *                 message:
 *                   type: string
 *                   example: "Master AC Index agency updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                       errors:
 *                         type: array
 *                         items:
 *                           type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/dashboard/master-ac-index/update', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterACIndexController();
    await controller.updateMasterACIndexAgency(req, res, next);
  }
);


// ==================== TEAM REGISTRATION ROUTES ====================
/**
 * @swagger
 * /api/dashboard/master-ac-index/acupdate:
 *   get:
 *     summary: Get Master AC data for update form (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve Master AC data for populating the agency assignment update form
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code to retrieve for update
 *         example: 1
 *     responses:
 *       200:
 *         description: Master AC data retrieved successfully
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
 *                     ac_code:
 *                       type: integer
 *                       example: 1
 *                     ac_name:
 *                       type: string
 *                       example: "Sample AC"
 *                     agency_id:
 *                       type: integer
 *                       example: 1
 *                     agency_name:
 *                       type: string
 *                       example: "XYZ Agency"
 *                     total_interview:
 *                       type: integer
 *                       example: 120
 *                     valid_interview:
 *                       type: integer
 *                       example: 100
 *                 message:
 *                   type: string
 *                   example: "Master AC data retrieved for update form"
 *       400:
 *         description: Bad request - Invalid AC code
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Master AC not found
 *       500:
 *         description: Internal server error
 *   put:
 *     summary: Update Master AC agency assignment (PRIMARY USED IN PMT DASHBOARD)
 *     description: Updates the agency assignment for a specific Assembly Constituency
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code to update
 *         example: 123
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - agency_id
 *             properties:
 *               agency_id:
 *                 type: integer
 *                 description: Agency ID to assign to the AC
 *                 example: 5
 *           examples:
 *             example1:
 *               summary: Update AC agency assignment
 *               value:
 *                 agency_id: 5
 *     responses:
 *       200:
 *         description: Master AC agency updated successfully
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
 *                     ac_code:
 *                       type: integer
 *                       example: 123
 *                     agency_id:
 *                       type: integer
 *                       example: 5
 *                     updated:
 *                       type: boolean
 *                       example: true
 *                 message:
 *                   type: string
 *                   example: "Master AC agency updated successfully"
 *       400:
 *         description: Bad request - Invalid AC code or validation failed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       property:
 *                         type: string
 *                         example: "agency_id"
 *                       constraints:
 *                         type: object
 *                         example: {"isInt": "Agency ID must be an integer"}
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Master AC not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Master AC not found"
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-ac-index/acupdate', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterACIndexController();
    await controller.getMasterACForUpdate(req, res, next);
  }
);

router.put('/dashboard/master-ac-index/acupdate', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterACIndexController();
    await controller.updateMasterAC(req, res, next);
  }
);


// ==================== TEAM REGISTRATION ROUTES ====================

/**
 * @swagger
 * /api/dashboard/team-registration:
 *   get:
 *     summary: Get Team Registration list with agency-wise summary and interview statistics (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *       - in: query
 *         name: agency_name
 *         schema:
 *           type: string
 *         description: Filter by agency name (partial match)
 *       - in: query
 *         name: username
 *         schema:
 *           type: string
 *         description: Filter by username (partial match)
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Filter by status (0=Inactive, 1=Active)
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
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Team Registration list retrieved successfully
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
 *                     team_registrations:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           agency_id:
 *                             type: integer
 *                             example: 1
 *                           agency_name:
 *                             type: string
 *                             example: "Kadence"
 *                           username:
 *                             type: string
 *                             example: "bhr2kadence"
 *                           qc_agency:
 *                             type: string
 *                             example: "Internal (bhr2internalqc)"
 *                           total_ac:
 *                             type: integer
 *                             example: 47
 *                           total_interviews_conducted:
 *                             type: integer
 *                             example: 19916
 *                           valid:
 *                             type: integer
 *                             example: 9141
 *                           rejected:
 *                             type: integer
 *                             example: 10775
 *                           under_qc:
 *                             type: integer
 *                             example: 0
 *                           show_second_level_column:
 *                             type: boolean
 *                             example: false
 *                           status:
 *                             type: string
 *                             enum: ["Active", "Inactive"]
 *                             example: "Active"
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
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/team-registration', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getTeamRegistrationController();
    await controller.getTeamRegistrationList(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/team-registration/newregistration:
 *   post:
 *     summary: Create new team registration (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - agency_name
 *               - qc_agency_id
 *               - show_second_level_column
 *               - status
 *               - qa_id
 *               - unique_id
 *               - first_name
 *               - last_name
 *               - email
 *               - password
 *             properties:
 *               agency_name:
 *                 type: string
 *                 description: Agency name
 *                 example: "New Agency"
 *               qc_agency_id:
 *                 type: integer
 *                 description: QC Agency ID
 *                 example: 1
 *               show_second_level_column:
 *                 type: integer
 *                 description: Show second level column (1=Yes, 2=No)
 *                 example: 1
 *               status:
 *                 type: integer
 *                 description: Status (1=Active, 0=Inactive)
 *                 example: 1
 *               qa_id:
 *                 type: integer
 *                 description: QA ID
 *                 example: 1
 *               unique_id:
 *                 type: string
 *                 description: Unique ID for user
 *                 example: "AGENCY001"
 *               first_name:
 *                 type: string
 *                 description: First name
 *                 example: "John"
 *               last_name:
 *                 type: string
 *                 description: Last name
 *                 example: "Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address
 *                 example: "john.doe@example.com"
 *               password:
 *                 type: string
 *                 description: Password
 *                 example: "password123"
 *     responses:
 *       201:
 *         description: Team registration created successfully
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
 *                     agencyId:
 *                       type: integer
 *                       example: 1
 *                     userId:
 *                       type: integer
 *                       example: 1
 *                     agency_name:
 *                       type: string
 *                       example: "New Agency"
 *                     unique_id:
 *                       type: string
 *                       example: "AGENCY001"
 *                     message:
 *                       type: string
 *                       example: "Team registration created successfully"
 *                 message:
 *                   type: string
 *                   example: "Team registration created successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/dashboard/team-registration/newregistration',
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getTeamRegistrationNewController();
    await controller.createNewRegistration(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/team-registration/qc-agencies:
 *   get:
 *     summary: Get QC agencies for dropdown (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: QC agencies retrieved successfully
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
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       agency_name:
 *                         type: string
 *                         example: "Internal QC"
 *                       username:
 *                         type: string
 *                         example: "internalqc"
 *                 message:
 *                   type: string
 *                   example: "QC agencies retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/team-registration/qc-agencies',
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getTeamRegistrationNewController();
    await controller.getQCAgencies(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/team-registration/newregistration/dropdown-options:
 *   get:
 *     summary: Get dropdown options for team registration form (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dropdown options retrieved successfully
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
 *                     show_second_level_column:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: integer
 *                             example: 1
 *                           label:
 *                             type: string
 *                             example: "Yes"
 *                     status:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: integer
 *                             example: 1
 *                           label:
 *                             type: string
 *                             example: "Active"
 *                 message:
 *                   type: string
 *                   example: "Dropdown options retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/team-registration/newregistration/dropdown-options',
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getTeamRegistrationNewController();
    await controller.getDropdownOptions(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/team-registration/newregistration/{agencyId}:
 *   get:
 *     summary: Get team registration by agency ID (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: agencyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Agency ID
 *     responses:
 *       200:
 *         description: Team registration retrieved successfully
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
 *                     agency_name:
 *                       type: string
 *                       example: "Kadence"
 *                     qc_agency_id:
 *                       type: integer
 *                       example: 10
 *                     show_second_level_column:
 *                       type: integer
 *                       example: 1
 *                     status:
 *                       type: integer
 *                       example: 1
 *                     qa_id:
 *                       type: integer
 *                       example: 11
 *                     unique_id:
 *                       type: string
 *                       example: "kadence_user"
 *                     first_name:
 *                       type: string
 *                       example: "John"
 *                     last_name:
 *                       type: string
 *                       example: "Doe"
 *                     email:
 *                       type: string
 *                       example: "john.doe@example.com"
 *                 message:
 *                   type: string
 *                   example: "Team registration retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       404:
 *         description: Team registration not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/team-registration/newregistration/:agencyId',
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getTeamRegistrationNewController();
    await controller.getTeamRegistrationById(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/team-registration/newregistration/update/{agencyId}:
 *   put:
 *     summary: Update team registration by agency ID (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: agencyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Agency ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - agency_name
 *               - qc_agency_id
 *               - show_second_level_column
 *               - status
 *               - qa_id
 *               - unique_id
 *               - first_name
 *               - last_name
 *               - email
 *             properties:
 *               agency_name:
 *                 type: string
 *                 example: "Updated Agency"
 *               qc_agency_id:
 *                 type: integer
 *                 example: 10
 *               show_second_level_column:
 *                 type: integer
 *                 example: 1
 *                 description: "1 = Yes, 2 = No"
 *               status:
 *                 type: integer
 *                 example: 1
 *                 description: "1 = Active, 0 = Inactive"
 *               qa_id:
 *                 type: integer
 *                 example: 11
 *               unique_id:
 *                 type: string
 *                 example: "updated_user"
 *               first_name:
 *                 type: string
 *                 example: "Jane"
 *               last_name:
 *                 type: string
 *                 example: "Smith"
 *               email:
 *                 type: string
 *                 example: "jane.smith@example.com"
 *               password:
 *                 type: string
 *                 example: "newpassword123"
 *                 description: "Optional - only include if updating password"
 *     responses:
 *       200:
 *         description: Team registration updated successfully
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
 *                     agencyId:
 *                       type: integer
 *                       example: 10
 *                     userId:
 *                       type: integer
 *                       example: 6
 *                     agency_name:
 *                       type: string
 *                       example: "Updated Agency"
 *                     unique_id:
 *                       type: string
 *                       example: "updated_user"
 *                     message:
 *                       type: string
 *                       example: "Team registration updated successfully"
 *                 message:
 *                   type: string
 *                   example: "Team registration updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error or invalid agency ID
 *       404:
 *         description: Team registration not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.put('/dashboard/team-registration/newregistration/update/:agencyId',
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getTeamRegistrationNewController();
    await controller.updateTeamRegistration(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/team-registration/newregistration/toggle-reqc:
 *   post:
 *     summary: Toggle Re-QC status for agency (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - agency_id
 *               - data_send_for_reqc
 *             properties:
 *               agency_id:
 *                 type: integer
 *                 example: 10
 *                 description: Agency ID
 *               data_send_for_reqc:
 *                 type: integer
 *                 example: 1
 *                 description: "1 = Enable Re-QC, 0 = Disable Re-QC"
 *                 enum: [0, 1]
 *     responses:
 *       200:
 *         description: Re-QC status updated successfully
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
 *                     agencyId:
 *                       type: integer
 *                       example: 10
 *                     data_send_for_reqc:
 *                       type: integer
 *                       example: 1
 *                     message:
 *                       type: string
 *                       example: "Re-QC status enabled for agency: Test Agency"
 *                 message:
 *                   type: string
 *                   example: "Re-QC status updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error or invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                       errors:
 *                         type: array
 *                         items:
 *                           type: string
 *       404:
 *         description: Agency not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/dashboard/team-registration/newregistration/toggle-reqc',
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getTeamRegistrationNewController();
    await controller.toggleReQCStatus(req, res, next);
  }
);


/**
 * @swagger
 * /api/dashboard/team-registration/filters:
 *   get:
 *     summary: Get Team Registration filter options for dropdowns (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Team Registration filters retrieved successfully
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
 *                     agencies:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 1
 *                           agency_name:
 *                             type: string
 *                             example: "Kadence"
 *                     qc_agencies:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 1
 *                           agency_name:
 *                             type: string
 *                             example: "Internal"
 *                           username:
 *                             type: string
 *                             example: "bhr2internalqc"
 *                     statuses:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: integer
 *                             example: 1
 *                           label:
 *                             type: string
 *                             example: "Active"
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
router.get('/dashboard/team-registration/filters', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getTeamRegistrationController();
    await controller.getTeamRegistrationFilters(req, res, next);
  }
);


// ==================== MASTER POLLING STATION DYNAMIC ROUTES ====================

/**
 * @swagger
 * /api/dashboard/master-polling-station-dynamic:
 *   get:
 *     summary: Get Master Polling Station Dynamic list with search and filtering (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: polling_station_name
 *         schema:
 *           type: string
 *         description: Search by polling station name (LIKE search)
 *       - in: query
 *         name: polling_station_no
 *         schema:
 *           type: string
 *         description: Search by polling station number (LIKE search)
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code (exact match)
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
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Master Polling Station Dynamic list retrieved successfully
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
 *                       ac_code:
 *                         type: integer
 *                         example: 999
 *                       lot_no:
 *                         type: integer
 *                         example: 1
 *                       ac_lot:
 *                         type: string
 *                         example: "999_1"
 *                       polling_station_no:
 *                         type: string
 *                         example: "999_1"
 *                       polling_station_name:
 *                         type: string
 *                         example: "1. dummy ps name1"
 *                       polling_station_name_l2:
 *                         type: string
 *                         nullable: true
 *                         example: null
 *                       polling_station_location:
 *                         type: string
 *                         nullable: true
 *                         example: null
 *                       valid_interview:
 *                         type: integer
 *                         example: 0
 *                       valid_interview_limit:
 *                         type: integer
 *                         example: 20
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station-dynamic', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterPollingStationDynamicController();
    await controller.getMasterPollingStationDynamicList(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/master-polling-station-dynamic/filters:
 *   get:
 *     summary: Get Master Polling Station Dynamic filter options (AC codes) (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Master Polling Station Dynamic filters retrieved successfully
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
 *                             example: 999
 *                           count:
 *                             type: integer
 *                             example: 10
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
router.get('/dashboard/master-polling-station-dynamic/filters', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterPollingStationDynamicController();
    await controller.getMasterPollingStationDynamicFilters(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/master-polling-station-dynamic/download:
 *   get:
 *     summary: Download all Master Polling Station Dynamic records as CSV (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: CSV file download of all master polling station dynamic records
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *             example: |
 *               ID,AC Code,Lot No,AC Lot,Polling Station No,Polling Station Name,GPS,GPS Lat,GPS Lng,Booster,Valid Interview Limit
 *               "1","999","1","999_1","999_1","1. dummy ps name1","","","","0","20"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Failed to download master polling station dynamic records"
 *                 message:
 *                   type: string
 *                   example: "Database connection error"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 */
router.get('/dashboard/master-polling-station-dynamic/download', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterPollingStationDynamicController();
    await controller.downloadMasterPollingStationDynamicRecords(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/master-polling-station-dynamic/search:
 *   get:
 *     summary: Get Master Polling Station Dynamic search results with specific filters (polling_station_no, polling_station_name, ac_code) (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: polling_station_no
 *         schema:
 *           type: string
 *         description: Search by polling station number (LIKE search)
 *       - in: query
 *         name: polling_station_name
 *         schema:
 *           type: string
 *         description: Search by polling station name (LIKE search)
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by AC code (exact match)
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
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Master Polling Station Dynamic search results retrieved successfully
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
 *                       ac_code:
 *                         type: integer
 *                         example: 999
 *                       lot_no:
 *                         type: integer
 *                         example: 1
 *                       ac_lot:
 *                         type: string
 *                         example: "999_1"
 *                       polling_station_no:
 *                         type: string
 *                         example: "999_1"
 *                       polling_station_name:
 *                         type: string
 *                         example: "1. dummy ps name1"
 *                       polling_station_name_l2:
 *                         type: string
 *                         nullable: true
 *                         example: null
 *                       polling_station_location:
 *                         type: string
 *                         nullable: true
 *                         example: null
 *                       valid_interview:
 *                         type: integer
 *                         example: 0
 *                       valid_interview_limit:
 *                         type: integer
 *                         example: 20
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station-dynamic/search', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterPollingStationDynamicController();
    await controller.getMasterPollingStationDynamicSearch(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/master-polling-station-dynamic/update:
 *   get:
 *     summary: Get Master Polling Station Dynamic data for update form (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve Master Polling Station Dynamic data for populating the update form
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Polling station dynamic record ID to retrieve for update
 *         example: 1
 *     responses:
 *       200:
 *         description: Master Polling Station Dynamic data retrieved successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     ac_code:
 *                       type: integer
 *                       example: 999
 *                     lot_no:
 *                       type: integer
 *                       example: 1
 *                     ac_lot:
 *                       type: string
 *                       example: "999_1"
 *                     polling_station_no:
 *                       type: string
 *                       example: "999_1"
 *                     polling_station_name:
 *                       type: string
 *                       example: "1. dummy ps name1"
 *                     polling_station_name_l2:
 *                       type: string
 *                       nullable: true
 *                       example: null
 *                     polling_station_location:
 *                       type: string
 *                       nullable: true
 *                       example: null
 *                     valid_interview:
 *                       type: integer
 *                       example: 0
 *                     valid_interview_limit:
 *                       type: integer
 *                       example: 20
 *                 message:
 *                   type: string
 *                   example: "Master Polling Station Dynamic data retrieved for update form"
 *       400:
 *         description: Bad request - Invalid ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Master Polling Station Dynamic not found
 *       500:
 *         description: Internal server error
 *   put:
 *     summary: Update Master Polling Station Dynamic data (PRIMARY USED IN PMT DASHBOARD)
 *     description: Updates polling station data for a specific Master Polling Station Dynamic record
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Polling station dynamic record ID to update
 *         example: 123
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               polling_station_name:
 *                 type: string
 *                 maxLength: 255
 *                 description: Primary polling station name
 *                 example: "Updated Polling Station Name"
 *               polling_station_name_l2:
 *                 type: string
 *                 maxLength: 255
 *                 description: Secondary polling station name
 *                 example: "Updated PS L2"
 *               polling_station_location:
 *                 type: string
 *                 maxLength: 255
 *                 description: Polling station location
 *                 example: "Updated Location"
 *               valid_interview_limit:
 *                 type: integer
 *                 minimum: 0
 *                 description: Maximum valid interviews allowed
 *                 example: 150
 *           examples:
 *             example1:
 *               summary: Update polling station data
 *               value:
 *                 polling_station_name: "Updated Polling Station Name"
 *                 polling_station_name_l2: "Updated PS L2"
 *                 polling_station_location: "Updated Location"
 *                 valid_interview_limit: 150
 *     responses:
 *       200:
 *         description: Master Polling Station Dynamic updated successfully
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
 *                     id:
 *                       type: integer
 *                       example: 123
 *                     updated:
 *                       type: boolean
 *                       example: true
 *                 message:
 *                   type: string
 *                   example: "Master Polling Station Dynamic updated successfully"
 *       400:
 *         description: Bad request - Invalid ID or validation failed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       property:
 *                         type: string
 *                         example: "polling_station_name"
 *                       constraints:
 *                         type: object
 *                         example: {"maxLength": "Polling station name must not exceed 255 characters"}
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Master Polling Station Dynamic not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Master Polling Station Dynamic not found"
 *       500:
 *         description: Server error
 */
router.get('/dashboard/master-polling-station-dynamic/update', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterPollingStationDynamicController();
    await controller.getMasterPollingStationDynamicForUpdate(req, res, next);
  }
);

router.put('/dashboard/master-polling-station-dynamic/update', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterPollingStationDynamicController();
    await controller.updateMasterPollingStationDynamic(req, res, next);
  }
);

/**
 * @swagger
 * /api/dashboard/master-polling-station-dynamic/Calculatevalidinterview:
 *   post:
 *     summary: Calculate valid interviews for all polling stations (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Calculates and updates the valid_interview count for all polling stations based on the interview table.
 *       Updates valid_interview = COUNT of interviews where:
 *       - interview.ps_code = master_polling_station_dynamic.polling_station_no
 *       - interview.ac_code = master_polling_station_dynamic.ac_code
 *       - interview.status IN (10, 30, 40, 50, 60, 70)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Valid interviews calculated successfully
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
 *                     affected_rows:
 *                       type: integer
 *                       description: Number of polling station records updated
 *                       example: 150
 *                     message:
 *                       type: string
 *                       example: "Polling Station wise Interview Calculated Successfully!"
 *                 message:
 *                   type: string
 *                   example: "Polling Station wise Interview Calculated Successfully!"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Failed to calculate valid interviews"
 *                 message:
 *                   type: string
 *                   example: "Database connection error"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 */
router.post('/dashboard/master-polling-station-dynamic/Calculatevalidinterview', 
  requireAuthMiddleware,
  async (req, res, next) => {
    const controller = getMasterPollingStationDynamicController();
    await controller.calculateValidInterview(req, res, next);
  }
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
router.use('/fd/fieldwork-progress', fieldworkProgressRoutes);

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
 * GET /api/overview/interview-log/audio-data
 * Get audio data for specific interview by server_id
 */
router.get('/overview/interview-log/audio-data', 
  requireAuthMiddleware,
  asyncHandler(interviewLogController.getAudioData)
);

/**
 * @swagger
 * /api/dashboard/master-polling-station/update/{id}:
 *   get:
 *     summary: Get Master Polling Station data for update form
 *     description: Retrieve polling station data for populating the update form
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Master Polling Station record ID to retrieve for update
 *     responses:
 *       200:
 *         description: Master Polling Station data retrieved successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     polling_station_name:
 *                       type: string
 *                       example: "Government School No. 1"
 *                     polling_station_name_l2:
 *                       type: string
 *                       example: "Government School No. 1 L2"
 *                     gps:
 *                       type: string
 *                       example: "28.6139 77.2090"
 *                     gps_lat:
 *                       type: number
 *                       example: 28.6139
 *                     gps_lng:
 *                       type: number
 *                       example: 77.2090
 *                 message:
 *                   type: string
 *                   example: "Master Polling Station data retrieved for update form"
 *       400:
 *         description: Bad request - Invalid ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Master Polling Station not found
 *       500:
 *         description: Internal server error
 *   put:
 *     summary: Update Master Polling Station by ID
 *     description: Update polling station information including station names, GPS coordinates, and location details
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Master Polling Station record ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               polling_station_name:
 *                 type: string
 *                 maxLength: 255
 *                 description: Primary polling station name
 *                 example: "Government School No. 1"
 *               polling_station_name_l2:
 *                 type: string
 *                 maxLength: 255
 *                 description: Secondary polling station name (can be empty)
 *                 example: "Government School No. 1 L2"
 *               gps:
 *                 type: string
 *                 maxLength: 65
 *                 description: GPS coordinates string
 *                 example: "28.6139 77.2090"
 *               gps_lat:
 *                 type: number
 *                 description: GPS latitude coordinate
 *                 example: 28.6139
 *               gps_lng:
 *                 type: number
 *                 description: GPS longitude coordinate
 *                 example: 77.2090
 *     responses:
 *       200:
 *         description: Master Polling Station updated successfully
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
 *                   example: "Master Polling Station updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid input or validation errors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["Polling station name must be between 1 and 255 characters"]
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Master Polling Station not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Master Polling Station not found"
 *       500:
 *         description: Internal server error
 */
router.get('/dashboard/master-polling-station/update/:id', 
  requireAuthMiddleware,
  asyncHandler(masterPollingStationController.getMasterPollingStationForUpdate)
);

router.put('/dashboard/master-polling-station/update/:id', 
  requireAuthMiddleware,
  asyncHandler(masterPollingStationController.updateMasterPollingStation)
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
 * @swagger
 * /api/dropdown/qc-agency:
 *   get:
 *     summary: Get all QC agencies for QC agency filter dropdown
 *     description: Retrieve all active QC agencies for the QC agency filter dropdown with formatted display text
 *     tags:
 *       - Dropdown APIs
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: QC agencies retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: string
 *                   example:
 *                     "1": "QC Agency A (supervisor1)"
 *                     "2": "QC Agency B (supervisor2)"
 *                     "3": "QC Agency C"
 *                     "4": "Field QC Agency (field_supervisor)"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/dropdown/qc-agency', 
  requireAuthMiddleware,
  asyncHandler(dropdownController.getQCAgencies)
);

/**
 * GET /api/dropdown/qc-users
 * Get all QC users for QC user filter dropdown
 * PRIMARY USED IN PMT DASHBOARD - Interview log filter dropdowns
 */
router.get('/dropdown/qc-users', 
  requireAuthMiddleware,
  asyncHandler(dropdownController.getQCUsers)
);

// ==================== INTERVIEW MASTERS ROUTES ====================

/**
 * @swagger
 * /api/interview-masters:
 *   get:
 *     summary: Get all interview masters with pagination and filters
 *     description: Retrieve all interview masters from the interviewer_user table with pagination, search, and filtering capabilities
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 300
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by fullname or login_id
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: login_id
 *         schema:
 *           type: string
 *         description: Filter by specific login ID
 *     responses:
 *       200:
 *         description: Interview masters retrieved successfully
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
 *                     total:
 *                       type: integer
 *                       example: 150
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 20
 *                     total_pages:
 *                       type: integer
 *                       example: 8
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 1
 *                           fullname:
 *                             type: string
 *                             example: "Manindra Mistry"
 *                           login_id:
 *                             type: string
 *                             example: "9153508491"
 *                           total_data_submitted:
 *                             type: integer
 *                             example: 0
 *                           is_active:
 *                             type: boolean
 *                             example: true
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                           updated_at:
 *                             type: string
 *                             format: date-time
 *                 message:
 *                   type: string
 *                   example: "Interview masters retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Bad request - Invalid query parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview-masters', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.getInterviewMasters(req, res, next);
  })
);

/**
 * @swagger
 * /api/interview-masters/{id}:
 *   get:
 *     summary: Get interview master by ID
 *     description: Retrieve a specific interview master by their ID
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Interview master ID
 *     responses:
 *       200:
 *         description: Interview master retrieved successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     fullname:
 *                       type: string
 *                       example: "Manindra Mistry"
 *                     login_id:
 *                       type: string
 *                       example: "9153508491"
 *                     total_data_submitted:
 *                       type: integer
 *                       example: 0
 *                     is_active:
 *                       type: boolean
 *                       example: true
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                 message:
 *                   type: string
 *                   example: "Interview master retrieved successfully"
 *       404:
 *         description: Interview master not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /api/interview-masters/update:
 *   get:
 *     summary: Get interview master data for update form
 *     description: Retrieve interview master data including AC assignments for the update form
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID of the interview master
 *     responses:
 *       200:
 *         description: Interview master data retrieved successfully for update form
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
 *                     user_id:
 *                       type: integer
 *                       example: 1
 *                     fullname:
 *                       type: string
 *                       example: "Manindra Mistry"
 *                     login_id:
 *                       type: string
 *                       example: "9153508491"
 *                     total_data_submitted:
 *                       type: integer
 *                       example: 0
 *                     is_active:
 *                       type: boolean
 *                       example: true
 *                     assigned_ac:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       example: [101, 102, 103]
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                 message:
 *                   type: string
 *                   example: "Interview master data retrieved for update form"
 *       404:
 *         description: Interview master not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview-masters/update', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.getInterviewMasterForUpdate(req, res, next);
  })
);

/**
 * @swagger
 * /api/interview-masters/assigned-ac:
 *   get:
 *     summary: Get AC assignments for a specific interview master
 *     description: Retrieve AC assignments for a specific interview master using user_id parameter. Uses enumerator_user table from bh202504 database.
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID of the interview master
 *         example: 1
 *     responses:
 *       200:
 *         description: AC assignments retrieved successfully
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
 *                     user_id:
 *                       type: integer
 *                       example: 1
 *                     fullname:
 *                       type: string
 *                       example: "Manindra Mistry"
 *                     assigned_ac:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       example: [101, 102, 103]
 *                 message:
 *                   type: string
 *                   example: "AC assignments retrieved successfully"
 *       400:
 *         description: Bad request - Invalid user_id parameter
 *       404:
 *         description: Interview master not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview-masters/assigned-ac', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.getAssignedACs(req, res, next);
  })
);

/**
 * @swagger
 * /api/interview-masters/assigned-ac:
 *   post:
 *     summary: Assign ACs to a specific interview master
 *     description: Assign AC codes to a specific interview master using user_id parameter. Uses enumerator_user table from bh202504 database for AC assignments.
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID of the interview master
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assigned_ac
 *             properties:
 *               assigned_ac:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Array of assigned AC codes
 *                 example: [101, 102, 103]
 *     responses:
 *       200:
 *         description: AC assignments updated successfully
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
 *                     user_id:
 *                       type: integer
 *                       example: 1
 *                     fullname:
 *                       type: string
 *                       example: "Manindra Mistry"
 *                     login_id:
 *                       type: string
 *                       example: "9153508491"
 *                     total_data_submitted:
 *                       type: integer
 *                       example: 0
 *                     is_active:
 *                       type: boolean
 *                       example: true
 *                     assigned_ac:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       example: [101, 102, 103]
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                 message:
 *                   type: string
 *                   example: "AC assignments updated successfully"
 *       400:
 *         description: Bad request - Invalid input data
 *       404:
 *         description: Interview master not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/interview-masters/assigned-ac', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.assignACs(req, res, next);
  })
);

/**
 * @swagger
 * /api/interview-assigned/list:
 *   get:
 *     summary: Get interview assigned list with AC assignments
 *     description: Retrieve list of all active interviewers with their assigned AC codes. Uses interviewer_user table from convergentview_portal database and enumerator_user table from bh202504 database.
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview assigned list retrieved successfully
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
 *                     total:
 *                       type: integer
 *                       example: 150
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           user_id:
 *                             type: integer
 *                             example: 1
 *                           fullname:
 *                             type: string
 *                             example: "Manindra Mistry"
 *                           login_id:
 *                             type: string
 *                             example: "9153508491"
 *                           assigned_ac:
 *                             type: array
 *                             items:
 *                               type: integer
 *                             example: [101, 102, 103]
 *                 message:
 *                   type: string
 *                   example: "Interview assigned list retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview-assigned/list', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.getInterviewAssignedList(req, res, next);
  })
);

/**
 * @swagger
 * /api/interview-masters/{id}:
 *   get:
 *     summary: Get interview master by ID
 *     tags: [Interview Masters]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Interview master ID
 *     responses:
 *       200:
 *         description: Interview master retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/InterviewMaster'
 *                 message:
 *                   type: string
 *                   example: "Interview master retrieved successfully"
 *       404:
 *         description: Interview master not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview-masters/:id', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.getInterviewMasterById(req, res, next);
  })
);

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

// ==================== PROJECT SETTING ROUTES ====================

/**
 * @swagger
 * /api/project-setting:
 *   get:
 *     summary: Get current project settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Project Setting]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Project settings retrieved successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     form_id:
 *                       type: integer
 *                       example: 22
 *                     project_name:
 *                       type: string
 *                       example: "Survey Project 2024"
 *                     pm_ids:
 *                       type: string
 *                       example: "1390,1392,1393"
 *                     audio_qc_form_id:
 *                       type: integer
 *                       example: 1
 *                     audio_re_qc_form_id:
 *                       type: integer
 *                       example: 2
 *                     voice_broadcast_announcement_id:
 *                       type: integer
 *                       example: 1
 *                     instance_loi:
 *                       type: string
 *                       example: "LOI_001"
 *                     instance_audio1:
 *                       type: string
 *                       example: "AUDIO1_001"
 *                     instance_audio2:
 *                       type: string
 *                       example: "AUDIO2_001"
 *                     instance_audio3:
 *                       type: string
 *                       example: "AUDIO3_001"
 *                     quality_check_type:
 *                       type: string
 *                       example: "QC_TYPE_001"
 *                     total_sample:
 *                       type: integer
 *                       example: 1000
 *                     ac_sample:
 *                       type: integer
 *                       example: 50
 *                     pollingstation_sample:
 *                       type: integer
 *                       example: 20
 *                     enumerator_sample:
 *                       type: integer
 *                       example: 10
 *                     female_quota:
 *                       type: integer
 *                       example: 500
 *                     ps_cricle_radius:
 *                       type: integer
 *                       example: 5
 *                     survey_start_date:
 *                       type: string
 *                       format: date
 *                       example: "2024-01-01"
 *                       description: "Survey start date (YYYY-MM-DD format)"
 *                     survey_end_date:
 *                       type: string
 *                       format: date
 *                       example: "2024-12-31"
 *                       description: "Survey end date (YYYY-MM-DD format)"
 *                     qc_theme:
 *                       type: integer
 *                       description: "1 => 'Light', 2 => 'Dark'"
 *                       enum: [1, 2]
 *                       example: 1
 *                     client_theme:
 *                       type: integer
 *                       description: "1 => 'Light', 2 => 'Dark'"
 *                       enum: [1, 2]
 *                       example: 1
 *                     pmt_theme:
 *                       type: integer
 *                       description: "1 => 'Light', 2 => 'Dark'"
 *                       enum: [1, 2]
 *                       example: 1
 *                     quality_theme:
 *                       type: integer
 *                       description: "1 => 'Light', 2 => 'Dark'"
 *                       enum: [1, 2]
 *                       example: 1
 *                 message:
 *                   type: string
 *                   example: "Project settings retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/project-setting', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getProjectSettingController();
    await controller.getProjectSetting(req, res, next);
  })
);

/**
 * @swagger
 * /api/project-setting/update:
 *   put:
 *     summary: Update project settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Project Setting]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - form_id
 *               - project_name
 *               - pm_ids
 *               - audio_qc_form_id
 *               - audio_re_qc_form_id
 *               - voice_broadcast_announcement_id
 *             properties:
 *               form_id:
 *                 type: integer
 *                 description: Form ID
 *                 example: 22
 *               project_name:
 *                 type: string
 *                 description: Project name
 *                 example: "Survey Project 2024"
 *               pm_ids:
 *                 type: string
 *                 description: Comma-separated PM IDs
 *                 example: "1390,1392,1393"
 *               audio_qc_form_id:
 *                 type: integer
 *                 description: Audio QC form ID
 *                 example: 1
 *               audio_re_qc_form_id:
 *                 type: integer
 *                 description: Audio Re-QC form ID
 *                 example: 2
 *               voice_broadcast_announcement_id:
 *                 type: integer
 *                 description: Voice broadcast announcement ID
 *                 example: 1
 *     responses:
 *       200:
 *         description: Project settings updated successfully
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
 *                     form_id:
 *                       type: integer
 *                       example: 22
 *                     project_name:
 *                       type: string
 *                       example: "Survey Project 2024"
 *                     pm_ids:
 *                       type: string
 *                       example: "1390,1392,1393"
 *                     audio_qc_form_id:
 *                       type: integer
 *                       example: 1
 *                     audio_re_qc_form_id:
 *                       type: integer
 *                       example: 2
 *                     voice_broadcast_announcement_id:
 *                       type: integer
 *                       example: 1
 *                     message:
 *                       type: string
 *                       example: "Project settings updated successfully"
 *                 message:
 *                   type: string
 *                   example: "Project settings updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                       errors:
 *                         type: array
 *                         items:
 *                           type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.put('/project-setting/update', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getProjectSettingController();
    await controller.updateProjectSetting(req, res, next);
  })
);

/**
 * @swagger
 * /api/project-setting/update/instance:
 *   put:
 *     summary: Update project setting instance fields (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Project Setting]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - instance_loi
 *               - instance_audio1
 *               - instance_audio2
 *               - instance_audio3
 *               - quality_check_type
 *             properties:
 *               instance_loi:
 *                 type: string
 *                 description: Instance LOI
 *                 example: "LOI_001"
 *               instance_audio1:
 *                 type: string
 *                 description: Instance Audio 1
 *                 example: "AUDIO1_001"
 *               instance_audio2:
 *                 type: string
 *                 description: Instance Audio 2
 *                 example: "AUDIO2_001"
 *               instance_audio3:
 *                 type: string
 *                 description: Instance Audio 3
 *                 example: "AUDIO3_001"
 *               quality_check_type:
 *                 type: string
 *                 description: Quality Check Type
 *                 example: "QC_TYPE_001"
 *     responses:
 *       200:
 *         description: Project setting instance updated successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     form_id:
 *                       type: integer
 *                       example: 22
 *                     project_name:
 *                       type: string
 *                       example: "Survey Project 2024"
 *                     pm_ids:
 *                       type: string
 *                       example: "1390,1392,1393"
 *                     audio_qc_form_id:
 *                       type: integer
 *                       example: 1
 *                     audio_re_qc_form_id:
 *                       type: integer
 *                       example: 2
 *                     voice_broadcast_announcement_id:
 *                       type: integer
 *                       example: 1
 *                     instance_loi:
 *                       type: string
 *                       example: "LOI_001"
 *                     instance_audio1:
 *                       type: string
 *                       example: "AUDIO1_001"
 *                     instance_audio2:
 *                       type: string
 *                       example: "AUDIO2_001"
 *                     instance_audio3:
 *                       type: string
 *                       example: "AUDIO3_001"
 *                     quality_check_type:
 *                       type: string
 *                       example: "QC_TYPE_001"
 *                 message:
 *                   type: string
 *                   example: "Project setting instance updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.put('/project-setting/update/instance', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getProjectSettingController();
    await controller.updateProjectSettingInstance(req, res, next);
  })
);

/**
 * @swagger
 * /api/project-setting/update/sample:
 *   put:
 *     summary: Update project setting sample fields (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Project Setting]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - total_sample
 *               - ac_sample
 *               - pollingstation_sample
 *               - enumerator_sample
 *               - female_quota
 *               - ps_cricle_radius
 *             properties:
 *               total_sample:
 *                 type: integer
 *                 description: Total sample size
 *                 example: 1000
 *               ac_sample:
 *                 type: integer
 *                 description: AC sample size
 *                 example: 50
 *               pollingstation_sample:
 *                 type: integer
 *                 description: Polling station sample size
 *                 example: 20
 *               enumerator_sample:
 *                 type: integer
 *                 description: Enumerator sample size
 *                 example: 10
 *               female_quota:
 *                 type: integer
 *                 description: Female quota
 *                 example: 500
 *               ps_cricle_radius:
 *                 type: integer
 *                 description: Polling station circle radius
 *                 example: 5
 *     responses:
 *       200:
 *         description: Project setting sample updated successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     form_id:
 *                       type: integer
 *                       example: 22
 *                     project_name:
 *                       type: string
 *                       example: "Survey Project 2024"
 *                     pm_ids:
 *                       type: string
 *                       example: "1390,1392,1393"
 *                     audio_qc_form_id:
 *                       type: integer
 *                       example: 1
 *                     audio_re_qc_form_id:
 *                       type: integer
 *                       example: 2
 *                     voice_broadcast_announcement_id:
 *                       type: integer
 *                       example: 1
 *                     instance_loi:
 *                       type: string
 *                       example: "LOI_001"
 *                     instance_audio1:
 *                       type: string
 *                       example: "AUDIO1_001"
 *                     instance_audio2:
 *                       type: string
 *                       example: "AUDIO2_001"
 *                     instance_audio3:
 *                       type: string
 *                       example: "AUDIO3_001"
 *                     quality_check_type:
 *                       type: string
 *                       example: "QC_TYPE_001"
 *                     total_sample:
 *                       type: integer
 *                       example: 1000
 *                     ac_sample:
 *                       type: integer
 *                       example: 50
 *                     pollingstation_sample:
 *                       type: integer
 *                       example: 20
 *                     enumerator_sample:
 *                       type: integer
 *                       example: 10
 *                     female_quota:
 *                       type: integer
 *                       example: 500
 *                     ps_cricle_radius:
 *                       type: integer
 *                       example: 5
 *                 message:
 *                   type: string
 *                   example: "Project setting sample updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.put('/project-setting/update/sample',
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getProjectSettingController();
    await controller.updateProjectSettingSample(req, res, next);
  })
);

/**
 * @swagger
 * /api/project-setting/update/dates:
 *   put:
 *     summary: Update project setting dates fields (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Project Setting]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               survey_start_date:
 *                 type: string
 *                 format: date
 *                 description: Survey start date (DD/MM/YYYY or YYYY-MM-DD format, optional)
 *                 example: "01/10/2025"
 *               survey_end_date:
 *                 type: string
 *                 format: date
 *                 description: Survey end date (DD/MM/YYYY or YYYY-MM-DD format, optional)
 *                 example: "31/12/2025"
 *     responses:
 *       200:
 *         description: Project setting dates updated successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     form_id:
 *                       type: integer
 *                       example: 22
 *                     project_name:
 *                       type: string
 *                       example: "Survey Project 2024"
 *                     pm_ids:
 *                       type: string
 *                       example: "1390,1392,1393"
 *                     audio_qc_form_id:
 *                       type: integer
 *                       example: 1
 *                     audio_re_qc_form_id:
 *                       type: integer
 *                       example: 2
 *                     voice_broadcast_announcement_id:
 *                       type: integer
 *                       example: 1
 *                     instance_loi:
 *                       type: string
 *                       example: "LOI_001"
 *                     instance_audio1:
 *                       type: string
 *                       example: "AUDIO1_001"
 *                     instance_audio2:
 *                       type: string
 *                       example: "AUDIO2_001"
 *                     instance_audio3:
 *                       type: string
 *                       example: "AUDIO3_001"
 *                     quality_check_type:
 *                       type: string
 *                       example: "QC_TYPE_001"
 *                     total_sample:
 *                       type: integer
 *                       example: 1000
 *                     ac_sample:
 *                       type: integer
 *                       example: 50
 *                     pollingstation_sample:
 *                       type: integer
 *                       example: 20
 *                     enumerator_sample:
 *                       type: integer
 *                       example: 10
 *                     female_quota:
 *                       type: integer
 *                       example: 500
 *                     ps_cricle_radius:
 *                       type: integer
 *                       example: 5
 *                     survey_start_date:
 *                       type: string
 *                       format: date
 *                       example: "2024-01-01"
 *                     survey_end_date:
 *                       type: string
 *                       format: date
 *                       example: "2024-12-31"
 *                     qc_theme:
 *                       type: integer
 *                       example: 1
 *                     client_theme:
 *                       type: integer
 *                       example: 1
 *                     pmt_theme:
 *                       type: integer
 *                       example: 1
 *                     quality_theme:
 *                       type: integer
 *                       example: 1
 *                 message:
 *                   type: string
 *                   example: "Project setting dates updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 requestId:
 *                   type: string
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.put('/project-setting/update/dates',
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getProjectSettingController();
    await controller.updateProjectSettingDates(req, res, next);
  })
);

// ==================== DROPDOWN ROUTES ====================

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
 * @swagger
 * /api/interview-masters/login/{login_id}:
 *   get:
 *     summary: Get interview master by login ID
 *     description: Retrieve a specific interview master by their login ID
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: login_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Interview master login ID
 *     responses:
 *       200:
 *         description: Interview master retrieved successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     fullname:
 *                       type: string
 *                       example: "Manindra Mistry"
 *                     login_id:
 *                       type: string
 *                       example: "9153508491"
 *                     total_data_submitted:
 *                       type: integer
 *                       example: 0
 *                     is_active:
 *                       type: boolean
 *                       example: true
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                 message:
 *                   type: string
 *                   example: "Interview master retrieved successfully"
 *       404:
 *         description: Interview master not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview-masters/login/:login_id', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.getInterviewMasterByLoginId(req, res, next);
  })
);

/**
 * @swagger
 * /api/interview-masters/stats:
 *   get:
 *     summary: Get interview masters statistics
 *     description: Retrieve comprehensive statistics about interview masters including totals, active/inactive counts, and data submission metrics
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview masters statistics retrieved successfully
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
 *                     total_interviewers:
 *                       type: integer
 *                       example: 150
 *                     active_interviewers:
 *                       type: integer
 *                       example: 145
 *                     inactive_interviewers:
 *                       type: integer
 *                       example: 5
 *                     total_data_submitted:
 *                       type: integer
 *                       example: 2500
 *                     average_data_per_interviewer:
 *                       type: number
 *                       example: 16.67
 *                 message:
 *                   type: string
 *                   example: "Interview masters statistics retrieved successfully"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview-masters/stats', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.getInterviewMasterStats(req, res, next);
  })
);

/**
 * @swagger
 * /api/interview-masters/search:
 *   get:
 *     summary: Search interview masters by name or login ID
 *     description: Search interview masters by fullname or login_id with a limit on results
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search term (name or login ID)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Maximum number of results
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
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
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       fullname:
 *                         type: string
 *                         example: "Manindra Mistry"
 *                       login_id:
 *                         type: string
 *                         example: "9153508491"
 *                       total_data_submitted:
 *                         type: integer
 *                         example: 0
 *                       is_active:
 *                         type: boolean
 *                         example: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *                 message:
 *                   type: string
 *                   example: "Search results retrieved successfully"
 *       400:
 *         description: Bad request - Missing search term
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interview-masters/search', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.searchInterviewMasters(req, res, next);
  })
);


/**
 * @swagger
 * /api/interview-masters/update:
 *   put:
 *     summary: Update interview master AC assignments
 *     description: Update AC assignments for interview master with multiple selection capability. Uses enumerator_user table from bh202504 database for AC assignments.
 *     tags:
 *       - Interview Masters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID of the interview master to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assigned_ac
 *             properties:
 *               assigned_ac:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Array of assigned AC codes (multiple selection)
 *                 example: [101, 102, 103, 104]
 *     responses:
 *       200:
 *         description: Interview master AC assignments updated successfully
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
 *                     user_id:
 *                       type: integer
 *                       example: 1
 *                     fullname:
 *                       type: string
 *                       example: "Manindra Mistry"
 *                     login_id:
 *                       type: string
 *                       example: "9153508491"
 *                     total_data_submitted:
 *                       type: integer
 *                       example: 0
 *                     is_active:
 *                       type: boolean
 *                       example: true
 *                     assigned_ac:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       example: [101, 102, 103, 104]
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                 message:
 *                   type: string
 *                   example: "Interview master updated successfully"
 *       400:
 *         description: Bad request - Invalid input data
 *       404:
 *         description: Interview master not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.put('/interview-masters/update', 
  requireAuthMiddleware,
  asyncHandler(async (req, res, next) => {
    const controller = getInterviewMastersController();
    await controller.updateInterviewMaster(req, res, next);
  })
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
 * GET /api/progress/rejectreport/download
 * Download all rejection report records without pagination
 * PRIMARY USED IN PMT DASHBOARD - Complete rejection report download
 */
router.get('/progress/rejectreport/download',
  requireAuthMiddleware,
  validateQuery(RejectionReportQueryDto),
  asyncHandler(rejectionReportController.downloadRejectionReportRecords)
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

/**
 * GET /api/progress/gpsmap
 * Get GPS map data with interview markers
 * PRIMARY USED IN PMT DASHBOARD - GPS mapping functionality
 */
router.get('/progress/gpsmap', 
  requireAuthMiddleware,
  validateQuery(GpsMapQueryDto),
  asyncHandler(dataQualityGpsController.getGpsMapData)
);

/**
 * GET /api/progress/gpsmap/interviewdetail
 * Get detailed interview information for map info window
 * PRIMARY USED IN PMT DASHBOARD - GPS mapping functionality
 */
router.get('/progress/gpsmap/interviewdetail', 
  requireAuthMiddleware,
  asyncHandler(dataQualityGpsController.getInterviewDetail)
);

/**
 * @swagger
 * /api/agencies:
 *   get:
 *     summary: Get all agencies for agency selection
 *     description: Retrieve all agencies for the agency selection dropdown with "All State Teams" option
 *     tags:
 *       - Agency Selection
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Agencies retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/agencies', 
  requireAuthMiddleware,
  asyncHandler(getAgencies)
);

/**
 * @swagger
 * /api/agencies/current:
 *   get:
 *     summary: Get currently selected agency
 *     description: Get the currently selected agency for the user
 *     tags:
 *       - Agency Selection
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current agency retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/agencies/current', 
  requireAuthMiddleware,
  asyncHandler(getCurrentAgency)
);

/**
 * @swagger
 * /api/agencies/select:
 *   post:
 *     summary: Select an agency for filtering
 *     description: Select an agency to filter data for role_id = 5 users
 *     tags:
 *       - Agency Selection
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               agencyId:
 *                 type: number
 *                 description: Agency ID to select (0 for "All State Teams")
 *                 example: 1
 *             required:
 *               - agencyId
 *     responses:
 *       200:
 *         description: Agency selected successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/agencies/select', 
  requireAuthMiddleware,
  asyncHandler(selectAgency)
);

export default router;
