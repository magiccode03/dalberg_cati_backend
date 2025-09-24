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

export default router;
