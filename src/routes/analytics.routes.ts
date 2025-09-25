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
 * GET /api/dashboard/qc-fail-report
 * Get QC Fail Report statistics
 * PRIMARY USED IN PMT DASHBOARD - Quality Control failure analysis
 */
router.get('/dashboard/qc-fail-report', requireAuthMiddleware, analyticsController.getQCFailReport);

/**
 * GET /api/dashboard/reqc-fail-report
 * Get Re-QC Fail Report statistics
 * PRIMARY USED IN PMT DASHBOARD - Re-Quality Control failure analysis
 */
router.get('/dashboard/reqc-fail-report', requireAuthMiddleware, analyticsController.getReQCFailReport);

/**
 * GET /api/dashboard/combined-qc-report
 * Get combined QC and Re-QC Fail Report statistics
 * PRIMARY USED IN PMT DASHBOARD - Combined Quality Control analysis
 */
router.get('/dashboard/combined-qc-report', requireAuthMiddleware, analyticsController.getCombinedQCReport);

/**
 * GET /api/dashboard/gps-map
 * Get GPS Map data for visualization
 * PRIMARY USED IN PMT DASHBOARD - GPS coordinates and interview data for map visualization
 */
router.get('/dashboard/gps-map', requireAuthMiddleware, analyticsController.getGPSMapData);

/**
 * GET /api/dashboard/gps-map/interview-detail
 * Get detailed interview information for GPS map
 * PRIMARY USED IN PMT DASHBOARD - Interview details by server ID
 */
router.get('/dashboard/gps-map/interview-detail', requireAuthMiddleware, analyticsController.getInterviewDetail);

/**
 * GET /api/dashboard/gps-map/polling-stations
 * Get polling station data for GPS map
 * PRIMARY USED IN PMT DASHBOARD - Polling station locations and details
 */
router.get('/dashboard/gps-map/polling-stations', requireAuthMiddleware, analyticsController.getPollingStationData);

/**
 * GET /api/dashboard/gps-map/filter-options
 * Get filter options for GPS map interface
 * PRIMARY USED IN PMT DASHBOARD - Available filter options for GPS map
 */
router.get('/dashboard/gps-map/filter-options', requireAuthMiddleware, analyticsController.getFilterOptions);

/**
 * GET /api/dashboard/interview-detail
 * Get interview detail data with filtering
 * PRIMARY USED IN PMT DASHBOARD - Interview data with comprehensive filtering
 */
router.get('/dashboard/interview-detail', requireAuthMiddleware, analyticsController.getInterviewDetailData);

/**
 * GET /api/dashboard/interview-detail/filter-options
 * Get filter options for interview detail interface
 * PRIMARY USED IN PMT DASHBOARD - Available filter options for interview detail
 */
router.get('/dashboard/interview-detail/filter-options', requireAuthMiddleware, analyticsController.getInterviewFilterOptions);

/**
 * GET /api/dashboard/interview-detail/audio-files
 * Get audio files for a specific interview
 * PRIMARY USED IN PMT DASHBOARD - Audio files for interview playback
 */
router.get('/dashboard/interview-detail/audio-files', requireAuthMiddleware, analyticsController.getInterviewAudioFiles);

/**
 * GET /api/dashboard/interview-detail/gps-data
 * Get GPS data for a specific interview
 * PRIMARY USED IN PMT DASHBOARD - GPS data for interview mapping
 */
router.get('/dashboard/interview-detail/gps-data', requireAuthMiddleware, analyticsController.getInterviewGPSData);

/**
 * GET /api/dashboard/master-polling-station
 * Get Master Polling Station data with filtering
 * PRIMARY USED IN PMT DASHBOARD - Master polling station data with GPS coordinates
 */
router.get('/dashboard/master-polling-station', requireAuthMiddleware, analyticsController.getMasterPollingStationData);

export default router;
