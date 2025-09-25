import { Router } from 'express';
import * as analyticsController from '@/controllers/analytics.controller';
import { requireAuthMiddleware } from '@/middleware/auth';

const router = Router();

/**
 * Analytics Routes
 * PRIMARY USED IN PMT DASHBOARD - Project Management Team analytics and survey data
 * These routes provide comprehensive survey statistics and progress tracking for all roles
 */

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Dashboard analytics and survey data (PRIMARY USED IN PMT DASHBOARD)
 */

/**
 * GET /api/dashboard/overview
 * Get comprehensive dashboard overview statistics
 * PRIMARY USED IN PMT DASHBOARD - Main dashboard metrics
 */
router.get('/dashboard/overview', requireAuthMiddleware, analyticsController.getDashboardOverview);

/**
 * GET /api/dashboard/status-breakdown
 * Get interview status breakdown and rejection reasons
 * PRIMARY USED IN PMT DASHBOARD - Status tracking and quality control
 */
router.get('/dashboard/status-breakdown', requireAuthMiddleware, analyticsController.getStatusBreakdown);

/**
 * GET /api/dashboard/ac-progress
 * Get Assembly Constituency progress statistics
 * PRIMARY USED IN PMT DASHBOARD - AC-level progress monitoring
 */
router.get('/dashboard/ac-progress', requireAuthMiddleware, analyticsController.getACProgress);

/**
 * GET /api/dashboard/polling-stations
 * Get polling stations progress and completion status
 * PRIMARY USED IN PMT DASHBOARD - Polling station level tracking
 */
router.get('/dashboard/polling-stations', requireAuthMiddleware, analyticsController.getPollingStationsProgress);

/**
 * GET /api/dashboard/survey-dates
 * Get survey start and end dates with total days calculation
 * PRIMARY USED IN PMT DASHBOARD - Survey timeline management
 */
router.get('/dashboard/survey-dates', requireAuthMiddleware, analyticsController.getSurveyDates);

/**
 * GET /api/dashboard/sample-statistics
 * Get sample statistics including targets and achievements
 * PRIMARY USED IN PMT DASHBOARD - Sample size tracking and balance calculation
 */
router.get('/dashboard/sample-statistics', requireAuthMiddleware, analyticsController.getSampleStatistics);

/**
 * GET /api/broadcast/logdetail
 * Get broadcast log details for today
 * PRIMARY USED IN PMT DASHBOARD - Broadcast log detail monitoring and tracking
 */
router.get('/broadcast/logdetail', requireAuthMiddleware, analyticsController.getBroadcastLogDetail);

/**
 * GET /api/broadcast/index
 * Get broadcast logs for today with optional filters
 * PRIMARY USED IN PMT DASHBOARD - Broadcast log monitoring and tracking
 */
router.get('/broadcast/index', requireAuthMiddleware, analyticsController.getBroadcastIndex);

/**
 * GET /api/master-ac
 * Get AC (Assembly Constituency) list with optional filters
 * PRIMARY USED IN PMT DASHBOARD - AC list management and tracking
 */
router.get('/master-ac', requireAuthMiddleware, analyticsController.getACList);

/**
 * GET /api/master-agency
 * Get Agency list with calculated statistics
 * PRIMARY USED IN PMT DASHBOARD - Agency management and tracking
 */
router.get('/master-agency', requireAuthMiddleware, analyticsController.getAgencyList);

/**
 * GET /api/interview-statistics
 * Get interview statistics for dashboard cards
 * PRIMARY USED IN PMT DASHBOARD - Dashboard statistics overview
 */
router.get('/interview-statistics', requireAuthMiddleware, analyticsController.getInterviewStatistics);

/**
 * GET /api/setting
 * Get project settings
 * PRIMARY USED IN PMT DASHBOARD - Project configuration management
 */
router.get('/setting', requireAuthMiddleware, analyticsController.getProjectSetting);

/**
 * GET /api/setting/instance
 * Get instance settings
 * PRIMARY USED IN PMT DASHBOARD - Instance configuration management
 */
router.get('/setting/instance', requireAuthMiddleware, analyticsController.getInstanceSetting);

/**
 * GET /api/setting/sample
 * Get sample size settings
 * PRIMARY USED IN PMT DASHBOARD - Sample size configuration management
 */
router.get('/setting/sample', requireAuthMiddleware, analyticsController.getSampleSizeSetting);

/**
 * GET /api/setting/dates
 * Get survey dates settings
 * PRIMARY USED IN PMT DASHBOARD - Survey dates configuration management
 */
router.get('/setting/dates', analyticsController.getSurveyDatesSetting);

/**
 * GET /api/setting/theme
 * Get project themes settings
 * PRIMARY USED IN PMT DASHBOARD - Project themes configuration management
 */
router.get('/setting/theme', analyticsController.getProjectThemeSetting);

/**
 * GET /api/setting/questiontype
 * Get question type for SPSS file settings
 * PRIMARY USED IN PMT DASHBOARD - Question type configuration management
 */
router.get('/setting/questiontype', analyticsController.getQuestionTypeSetting);

/**
 * GET /api/progress/default/rejectreport
 * Get reject report data
 * PRIMARY USED IN PMT DASHBOARD - Reject report data for quality control
 */
router.get('/progress/default/rejectreport', analyticsController.getRejectReport);

/**
 * GET /api/reportdays
 * Get report days options
 * PRIMARY USED IN PMT DASHBOARD - Report days filter options
 */
router.get('/reportdays', analyticsController.getReportDays);

/**
 * GET /api/reportlevel
 * Get report level options
 * PRIMARY USED IN PMT DASHBOARD - Report level filter options
 */
router.get('/reportlevel', analyticsController.getReportLevel);

/**
 * GET /api/qualityreportstatuslist
 * Get quality report status list options
 * PRIMARY USED IN PMT DASHBOARD - Quality report status filter options
 */
router.get('/qualityreportstatuslist', analyticsController.getQualityReportStatusList);

/**
 * GET /api/interviewerslist
 * Get interviewers list
 * PRIMARY USED IN PMT DASHBOARD - Interviewers filter options
 */
router.get('/interviewerslist', analyticsController.getInterviewersList);


/**
 * GET /api/supervisorlist
 * Get supervisors list
 * PRIMARY USED IN PMT DASHBOARD - Supervisors filter options
 */
router.get('/supervisorlist', analyticsController.getSupervisorList);

export default router;
