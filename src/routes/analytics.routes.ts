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

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Dashboard analytics and survey data (PRIMARY USED IN PMT DASHBOARD)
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
