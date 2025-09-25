/**
 * Dashboard Controller - Refactored with Enterprise Architecture
 * PRIMARY USED IN PMT DASHBOARD - Dashboard overview and statistics with proper layering
 */

import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { AnalyticsService } from '@/services/analytics.service';
import { getAnalyticsService } from '@/container/service-container';
import { 
  DashboardOverviewDto,
  StatusBreakdownDto,
  ACProgressDto,
  PollingStationsProgressDto,
  SurveyDatesDto,
  SampleStatisticsDto
} from '@/dto/analytics.dto';
import { validateQuery } from '@/middleware/validation';

/**
 * Dashboard Controller with proper enterprise architecture
 */
export class DashboardController {
  private analyticsService: AnalyticsService;

  constructor(analyticsService?: AnalyticsService) {
    this.analyticsService = analyticsService || getAnalyticsService();
  }

  /**
   * @swagger
   * /api/dashboard/overview:
   *   get:
   *     summary: Get Dashboard overview statistics (PRIMARY USED IN PMT DASHBOARD)
   *     tags: [Analytics]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Dashboard overview retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/DashboardOverview'
   *       500:
   *         description: Server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public getDashboardOverview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Request is already validated by middleware
      const result = await this.analyticsService.getDashboardOverview();
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/dashboard/status-breakdown:
   *   get:
   *     summary: Get interview status breakdown (PRIMARY USED IN PMT DASHBOARD)
   *     tags: [Analytics]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Status breakdown retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/StatusBreakdown'
   *       500:
   *         description: Server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public getStatusBreakdown = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = await this.analyticsService.getStatusBreakdown();
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/dashboard/ac-progress:
   *   get:
   *     summary: Get Assembly Constituency progress (PRIMARY USED IN PMT DASHBOARD)
   *     tags: [Analytics]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: min_sample_per_ac
   *         schema:
   *           type: integer
   *           default: 10
   *         description: Minimum sample per AC to consider as started
   *       - in: query
   *         name: ac_sample
   *         schema:
   *           type: integer
   *           default: 150
   *         description: Target sample per AC to consider as completed
   *     responses:
   *       200:
   *         description: AC progress retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ACProgress'
   *       500:
   *         description: Server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public getACProgress = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { min_sample_per_ac = 10, ac_sample = 150 } = req.query as any;
      
      const result = await this.analyticsService.getACProgress(min_sample_per_ac, ac_sample);
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/dashboard/polling-stations:
   *   get:
   *     summary: Get polling stations progress (PRIMARY USED IN PMT DASHBOARD)
   *     tags: [Analytics]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: ps_sample
   *         schema:
   *           type: integer
   *           default: 15
   *         description: Target sample per polling station
   *     responses:
   *       200:
   *         description: Polling stations progress retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/PollingStations'
   *       500:
   *         description: Server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public getPollingStationsProgress = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { ps_sample = 15 } = req.query as any;
      
      const result = await this.analyticsService.getPollingStationsProgress(ps_sample);
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/dashboard/survey-dates:
   *   get:
   *     summary: Get survey start and end dates (PRIMARY USED IN PMT DASHBOARD)
   *     tags: [Analytics]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Survey dates retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/SurveyDates'
   *       500:
   *         description: Server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public getSurveyDates = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = await this.analyticsService.getSurveyDates();
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/dashboard/sample-statistics:
   *   get:
   *     summary: Get sample statistics (PRIMARY USED IN PMT DASHBOARD)
   *     tags: [Analytics]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Sample statistics retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/SampleStatistics'
   *       500:
   *         description: Server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public getSampleStatistics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = await this.analyticsService.getSampleStatistics();
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('SYSTEM', 'HEALTHY'));
    } catch (error) {
      next(error);
    }
  };
}

// Export singleton instance
export const dashboardController = new DashboardController();

// Export individual methods for backward compatibility
export const getDashboardOverview = dashboardController.getDashboardOverview;
export const getStatusBreakdown = dashboardController.getStatusBreakdown;
export const getACProgress = dashboardController.getACProgress;
export const getPollingStationsProgress = dashboardController.getPollingStationsProgress;
export const getSurveyDates = dashboardController.getSurveyDates;
export const getSampleStatistics = dashboardController.getSampleStatistics;
