import { Router } from 'express';
import * as pmtAnalyticsController from '@/controllers/pmt-analytics.controller';
import { requireAuthMiddleware } from '@/middleware/auth';

const router = Router();

/**
 * PMT Analytics Routes
 * PRIMARY USED IN PMT DASHBOARD - Project Management Team analytics and survey data
 * These routes provide comprehensive survey statistics and progress tracking for PMT role
 */

/**
 * @swagger
 * tags:
 *   name: PMT Analytics
 *   description: PMT Dashboard analytics and survey data (PRIMARY USED IN PMT DASHBOARD)
 */

/**
 * GET /api/pmt/dashboard/overview
 * Get comprehensive PMT dashboard overview statistics
 * PRIMARY USED IN PMT DASHBOARD - Main dashboard metrics
 */
router.get('/dashboard/overview', requireAuthMiddleware, pmtAnalyticsController.getDashboardOverview);

/**
 * GET /api/pmt/dashboard/status-breakdown
 * Get interview status breakdown and rejection reasons
 * PRIMARY USED IN PMT DASHBOARD - Status tracking and quality control
 */
router.get('/dashboard/status-breakdown', requireAuthMiddleware, pmtAnalyticsController.getStatusBreakdown);

/**
 * GET /api/pmt/dashboard/ac-progress
 * Get Assembly Constituency progress statistics
 * PRIMARY USED IN PMT DASHBOARD - AC-level progress monitoring
 */
router.get('/dashboard/ac-progress', requireAuthMiddleware, pmtAnalyticsController.getACProgress);

/**
 * GET /api/pmt/dashboard/polling-stations
 * Get polling stations progress and completion status
 * PRIMARY USED IN PMT DASHBOARD - Polling station level tracking
 */
router.get('/dashboard/polling-stations', requireAuthMiddleware, pmtAnalyticsController.getPollingStationsProgress);

/**
 * GET /api/pmt/dashboard/survey-dates
 * Get survey start and end dates with total days calculation
 * PRIMARY USED IN PMT DASHBOARD - Survey timeline management
 */
router.get('/dashboard/survey-dates', requireAuthMiddleware, pmtAnalyticsController.getSurveyDates);

/**
 * GET /api/pmt/dashboard/sample-statistics
 * Get sample statistics including targets and achievements
 * PRIMARY USED IN PMT DASHBOARD - Sample size tracking and balance calculation
 */
router.get('/dashboard/sample-statistics', requireAuthMiddleware, pmtAnalyticsController.getSampleStatistics);

export default router;
