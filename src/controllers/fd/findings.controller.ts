/**
 * Findings Controller
 * Based on finding_api.md documentation
 * Provides comprehensive access to survey findings and analysis data for Bihar Poll 2025
 */

import { Request, Response } from 'express';
import { asyncHandler } from '@/utils/error-handler';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { FindingsService } from '@/services/fd/findings.service';
import { FindingsDto } from '@/dto/fd/findings.dto';

/**
 * @swagger
 * components:
 *   schemas:
 *     FindingsFilters:
 *       type: object
 *       properties:
 *         page_name:
 *           type: string
 *           enum: [vote-share-estimates, gain-and-losses, second-choice, approval-ratings, wisdom-of-crowds]
 *           description: "Findings page type"
 *           example: "vote-share-estimates"
 *         progress_type:
 *           type: string
 *           enum: [ac, pc, district, zone]
 *           description: "Geographic level filtering"
 *           example: "ac"
 *         weight_type:
 *           type: string
 *           enum: [nonweight, weight_demographic, weight_voteshare]
 *           description: "Weight type for calculations"
 *           example: "nonweight"
 *         ac_code:
 *           type: integer
 *           description: "Assembly Constituency code for AC level filtering"
 *           example: 101
 *         pc_code:
 *           type: integer
 *           description: "Parliamentary Constituency code for PC level filtering"
 *           example: 1
 *         district_code:
 *           type: integer
 *           description: "District code for district level filtering"
 *           example: 1
 *         zone_code:
 *           type: integer
 *           description: "Zone code for zone level filtering"
 *           example: 1
 *         question_id:
 *           type: string
 *           description: "Question ID for chart data"
 *           example: "q6"
 *         chart_id:
 *           type: string
 *           description: "Chart ID for specific chart type"
 *           example: "state_level_party"
 *         demographic_filter:
 *           type: string
 *           description: "Demographic filter query"
 *           example: "(gender =1)"
 *         page:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *           description: "Page number for pagination"
 *           example: 1
 *         per_page:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 15
 *           description: "Records per page"
 *           example: 15
 *     
 *     FindingsResponse:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           example: "success"
 *         data:
 *           type: object
 *           properties:
 *             page_info:
 *               type: object
 *               properties:
 *                 page_name:
 *                   type: string
 *                   example: "vote-share-estimates"
 *                 page_title:
 *                   type: string
 *                   example: "Vote Share Estimates"
 *                 total_interviews:
 *                   type: integer
 *                   example: 15420
 *                 progress_type:
 *                   type: string
 *                   example: "ac"
 *             charts:
 *               type: object
 *               additionalProperties:
 *                 type: object
 *                 properties:
 *                   chart_type:
 *                     type: string
 *                     example: "bar"
 *                   chart_id:
 *                     type: string
 *                     example: "state_level_party"
 *                   question_id:
 *                     type: string
 *                     example: "q6"
 *                   total_sample:
 *                     type: integer
 *                     example: 15420
 *                   data:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                           example: "BJP"
 *                         y:
 *                           type: number
 *                           example: 28.5
 *                         count:
 *                           type: string
 *                           example: "4,395"
 *                   colors:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: ["#e97132", "#92d050", "#548235"]
 *             demographic_breakdown:
 *               type: object
 *               additionalProperties:
 *                 type: object
 *                 additionalProperties:
 *                   type: object
 *                   additionalProperties:
 *                     type: number
 *             ac_data:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   ac_code:
 *                     type: integer
 *                     example: 101
 *                   ac_name:
 *                     type: string
 *                     example: "Bikramganj"
 *                   sample:
 *                     type: string
 *                     example: "45/50"
 *                   years:
 *                     type: object
 *                     additionalProperties:
 *                       type: object
 *                       additionalProperties:
 *                         type: number
 *             pagination:
 *               type: object
 *               properties:
 *                 current_page:
 *                   type: integer
 *                   example: 1
 *                 per_page:
 *                   type: integer
 *                   example: 15
 *                 total_count:
 *                   type: integer
 *                   example: 243
 *                 total_pages:
 *                   type: integer
 *                   example: 17
 *         message:
 *           type: string
 *           example: "Findings data retrieved successfully"
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: "2025-01-03T10:30:00.000Z"
 */

export class FindingsController {
  private findingsService: FindingsService;

  constructor() {
    this.findingsService = new FindingsService();
  }

  /**
   * @swagger
   * /api/dashboard/findings:
   *   get:
   *     summary: "Get findings dashboard data"
   *     description: "Retrieve comprehensive survey findings and analysis data for Bihar Poll 2025. Supports vote share estimates, gain/loss analysis, second choice preferences, approval ratings, and wisdom of crowds data with interactive charts and detailed tables."
   *     tags:
   *       - "Findings Dashboard"
   *     parameters:
   *       - in: query
   *         name: page_name
   *         schema:
   *           type: string
   *           enum: [vote-share-estimates, gain-and-losses, second-choice, approval-ratings, wisdom-of-crowds]
   *           default: vote-share-estimates
   *         description: "Findings page type"
   *         example: "vote-share-estimates"
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: string
   *           enum: [ac, pc, district, zone]
   *         description: "Geographic level filtering"
   *         example: "ac"
   *       - in: query
   *         name: weight_type
   *         schema:
   *           type: string
   *           enum: [nonweight, weight_demographic, weight_voteshare]
   *           default: nonweight
   *         description: "Weight type for calculations"
   *         example: "nonweight"
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *         description: "Assembly Constituency code for AC level filtering"
   *         example: 101
   *       - in: query
   *         name: pc_code
   *         schema:
   *           type: integer
   *         description: "Parliamentary Constituency code for PC level filtering"
   *         example: 1
   *       - in: query
   *         name: district_code
   *         schema:
   *           type: integer
   *         description: "District code for district level filtering"
   *         example: 1
   *       - in: query
   *         name: zone_code
   *         schema:
   *           type: integer
   *         description: "Zone code for zone level filtering"
   *         example: 1
   *       - in: query
   *         name: question_id
   *         schema:
   *           type: string
   *         description: "Question ID for chart data"
   *         example: "q6"
   *       - in: query
   *         name: chart_id
   *         schema:
   *           type: string
   *         description: "Chart ID for specific chart type"
   *         example: "state_level_party"
   *       - in: query
   *         name: demographic_filter
   *         schema:
   *           type: string
   *         description: "Demographic filter query"
   *         example: "(gender =1)"
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           default: 1
   *         description: "Page number for pagination"
   *         example: 1
   *       - in: query
   *         name: per_page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 1000
   *           default: 15
   *         description: "Records per page"
   *         example: 15
   *     responses:
   *       200:
   *         description: "Findings data retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/FindingsResponse'
   *             examples:
   *               vote_share_estimates:
   *                 summary: "Vote Share Estimates Response"
   *                 value:
   *                   status: "success"
   *                   data:
   *                     page_info:
   *                       page_name: "vote-share-estimates"
   *                       page_title: "Vote Share Estimates"
   *                       total_interviews: 15420
   *                       progress_type: ""
   *                     charts:
   *                       "2025_preference":
   *                         chart_type: "bar"
   *                         chart_id: "state_level_party"
   *                         question_id: "q6"
   *                         total_sample: 15420
   *                         data:
   *                           - name: "BJP"
   *                             y: 28.5
   *                             count: "4,395"
   *                           - name: "JDU"
   *                             y: 22.3
   *                             count: "3,439"
   *                           - name: "RJD"
   *                             y: 18.7
   *                             count: "2,884"
   *                         colors: ["#e97132", "#92d050", "#548235"]
   *                     demographic_breakdown:
   *                       gender:
   *                         Male:
   *                           BJP: 31.2
   *                           JDU: 20.8
   *                           RJD: 17.5
   *                         Female:
   *                           BJP: 25.8
   *                           JDU: 23.8
   *                           RJD: 19.9
   *                   message: "Findings data retrieved successfully"
   *                   timestamp: "2025-01-03T10:30:00.000Z"
   *               ac_level_data:
   *                 summary: "AC Level Vote Share Response"
   *                 value:
   *                   status: "success"
   *                   data:
   *                     page_info:
   *                       page_name: "vote-share-estimates"
   *                       page_title: "Vote Share Estimate - AC Level (%)"
   *                       progress_type: "ac"
   *                     ac_data:
   *                       - ac_code: 101
   *                         ac_name: "Bikramganj"
   *                         sample: "45/50"
   *                         years:
   *                           "2020_ae":
   *                             BJP: 15.2
   *                             JDU: 45.8
   *                             RJD: 28.3
   *                           "2025_preference":
   *                             BJP: 28.5
   *                             JDU: 32.1
   *                             RJD: 22.7
   *                     pagination:
   *                       current_page: 1
   *                       per_page: 15
   *                       total_count: 243
   *                       total_pages: 17
   *                   message: "Findings data retrieved successfully"
   *                   timestamp: "2025-01-03T10:30:00.000Z"
   *       400:
   *         description: "Bad Request - Invalid parameters"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "error"
   *                 message:
   *                   type: string
   *                   example: "Invalid page_name parameter"
   *       500:
   *         description: "Internal Server Error"
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "error"
   *                 message:
   *                   type: string
   *                   example: "Internal server error"
   */
  getFindings = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Findings API called', { query: req.query });

      const filters = req.query as any;
      const result = await this.findingsService.getFindings(filters);

      return ResponseHelper.success(res, result, 'Findings data retrieved successfully');
    } catch (error) {
      logger.error('Error in getFindings:', error);
      throw error;
    }
  });

  /**
   * @swagger
   * /api/dashboard/findings/vote-share-estimates:
   *   get:
   *     summary: "Get vote share estimates"
   *     description: "Retrieve vote share estimates with state-level charts and demographic breakdowns"
   *     tags:
   *       - "Findings Dashboard"
   *     parameters:
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: string
   *           enum: [ac, pc, district, zone]
   *         description: "Geographic level filtering"
   *         example: "ac"
   *       - in: query
   *         name: weight_type
   *         schema:
   *           type: string
   *           enum: [nonweight, weight_demographic, weight_voteshare]
   *           default: nonweight
   *         description: "Weight type for calculations"
   *         example: "nonweight"
   *     responses:
   *       200:
   *         description: "Vote share estimates retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/FindingsResponse'
   */
  getVoteShareEstimates = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Vote Share Estimates API called', { query: req.query });

      const filters = { ...req.query, page_name: 'vote-share-estimates' } as any;
      const result = await this.findingsService.getFindings(filters);

      return ResponseHelper.success(res, result, 'Vote share estimates retrieved successfully');
    } catch (error) {
      logger.error('Error in getVoteShareEstimates:', error);
      throw error;
    }
  });

  /**
   * @swagger
   * /api/dashboard/findings/gain-and-losses:
   *   get:
   *     summary: "Get gain and losses analysis"
   *     description: "Retrieve gain and losses analysis with cross-tabulation of 2020 votes vs 2025 preferences"
   *     tags:
   *       - "Findings Dashboard"
   *     parameters:
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: string
   *           enum: [ac, pc, district, zone]
   *         description: "Geographic level filtering"
   *         example: "ac"
   *       - in: query
   *         name: weight_type
   *         schema:
   *           type: string
   *           enum: [nonweight, weight_demographic, weight_voteshare]
   *           default: nonweight
   *         description: "Weight type for calculations"
   *         example: "nonweight"
   *     responses:
   *       200:
   *         description: "Gain and losses analysis retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/FindingsResponse'
   */
  getGainAndLosses = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Gain and Losses API called', { query: req.query });

      const filters = { ...req.query, page_name: 'gain-and-losses' } as any;
      const result = await this.findingsService.getFindings(filters);

      return ResponseHelper.success(res, result, 'Gain and losses analysis retrieved successfully');
    } catch (error) {
      logger.error('Error in getGainAndLosses:', error);
      throw error;
    }
  });

  /**
   * @swagger
   * /api/dashboard/findings/second-choice:
   *   get:
   *     summary: "Get second choice preferences"
   *     description: "Retrieve second choice preferences analysis by first choice"
   *     tags:
   *       - "Findings Dashboard"
   *     parameters:
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: string
   *           enum: [ac, pc, district, zone]
   *         description: "Geographic level filtering"
   *         example: "ac"
   *       - in: query
   *         name: weight_type
   *         schema:
   *           type: string
   *           enum: [nonweight, weight_demographic, weight_voteshare]
   *           default: nonweight
   *         description: "Weight type for calculations"
   *         example: "nonweight"
   *     responses:
   *       200:
   *         description: "Second choice preferences retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/FindingsResponse'
   */
  getSecondChoice = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Second Choice API called', { query: req.query });

      const filters = { ...req.query, page_name: 'second-choice' } as any;
      const result = await this.findingsService.getFindings(filters);

      return ResponseHelper.success(res, result, 'Second choice preferences retrieved successfully');
    } catch (error) {
      logger.error('Error in getSecondChoice:', error);
      throw error;
    }
  });

  /**
   * @swagger
   * /api/dashboard/findings/approval-ratings:
   *   get:
   *     summary: "Get approval ratings"
   *     description: "Retrieve approval ratings including satisfaction with state government and preferred CM analysis"
   *     tags:
   *       - "Findings Dashboard"
   *     parameters:
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: string
   *           enum: [ac, pc, district, zone]
   *         description: "Geographic level filtering"
   *         example: "ac"
   *       - in: query
   *         name: weight_type
   *         schema:
   *           type: string
   *           enum: [nonweight, weight_demographic, weight_voteshare]
   *           default: nonweight
   *         description: "Weight type for calculations"
   *         example: "nonweight"
   *     responses:
   *       200:
   *         description: "Approval ratings retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/FindingsResponse'
   */
  getApprovalRatings = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Approval Ratings API called', { query: req.query });

      const filters = { ...req.query, page_name: 'approval-ratings' } as any;
      const result = await this.findingsService.getFindings(filters);

      return ResponseHelper.success(res, result, 'Approval ratings retrieved successfully');
    } catch (error) {
      logger.error('Error in getApprovalRatings:', error);
      throw error;
    }
  });

  /**
   * @swagger
   * /api/dashboard/findings/wisdom-of-crowds:
   *   get:
   *     summary: "Get wisdom of crowds data"
   *     description: "Retrieve wisdom of crowds data including public perception of likely election winners"
   *     tags:
   *       - "Findings Dashboard"
   *     parameters:
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: string
   *           enum: [ac, pc, district, zone]
   *         description: "Geographic level filtering"
   *         example: "ac"
   *       - in: query
   *         name: weight_type
   *         schema:
   *           type: string
   *           enum: [nonweight, weight_demographic, weight_voteshare]
   *           default: nonweight
   *         description: "Weight type for calculations"
   *         example: "nonweight"
   *     responses:
   *       200:
   *         description: "Wisdom of crowds data retrieved successfully"
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/FindingsResponse'
   */
  getWisdomOfCrowds = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Wisdom of Crowds API called', { query: req.query });

      const filters = { ...req.query, page_name: 'wisdom-of-crowds' } as any;
      const result = await this.findingsService.getFindings(filters);

      return ResponseHelper.success(res, result, 'Wisdom of crowds data retrieved successfully');
    } catch (error) {
      logger.error('Error in getWisdomOfCrowds:', error);
      throw error;
    }
  });

  /**
   * @swagger
   * /api/dashboard/findings/chart-data:
   *   get:
   *     summary: "Get chart data for specific question and chart"
   *     description: "Retrieve chart data for specific question ID and chart ID with demographic filtering"
   *     tags:
   *       - "Findings Dashboard"
   *     parameters:
   *       - in: query
   *         name: question_id
   *         required: true
   *         schema:
   *           type: string
   *         description: "Question ID for chart data"
   *         example: "q6"
   *       - in: query
   *         name: chart_id
   *         required: true
   *         schema:
   *           type: string
   *         description: "Chart ID for specific chart type"
   *         example: "state_level_party"
   *       - in: query
   *         name: weight_type
   *         schema:
   *           type: string
   *           enum: [nonweight, weight_demographic, weight_voteshare]
   *           default: nonweight
   *         description: "Weight type for calculations"
   *         example: "nonweight"
   *       - in: query
   *         name: demographic_filter
   *         schema:
   *           type: string
   *         description: "Demographic filter query"
   *         example: "(gender =1)"
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *         description: "Assembly Constituency code for filtering"
   *         example: 101
   *     responses:
   *       200:
   *         description: "Chart data retrieved successfully"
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
   *                   properties:
   *                     chart_type:
   *                       type: string
   *                       example: "bar"
   *                     chart_id:
   *                       type: string
   *                       example: "state_level_party"
   *                     question_id:
   *                       type: string
   *                       example: "q6"
   *                     total_sample:
   *                       type: integer
   *                       example: 15420
   *                     data:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           name:
   *                             type: string
   *                             example: "BJP"
   *                           y:
   *                             type: number
   *                             example: 28.5
   *                           count:
   *                             type: string
   *                             example: "4,395"
   *                     colors:
   *                       type: array
   *                       items:
   *                         type: string
   *                       example: ["#e97132", "#92d050", "#548235"]
   *                 message:
   *                   type: string
   *                   example: "Chart data retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *                   example: "2025-01-03T10:30:00.000Z"
   */
  getChartData = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Chart Data API called', { query: req.query });

      const { question_id, chart_id, weight_type = 'nonweight', demographic_filter, ac_code } = req.query as any;
      
      if (!question_id || !chart_id) {
        return ResponseHelper.error(res, 'question_id and chart_id are required', 400);
      }

      const result = await this.findingsService.getChartData({
        question_id,
        chart_id,
        weight_type,
        demographic_filter,
        ac_code
      });

      return ResponseHelper.success(res, result, 'Chart data retrieved successfully');
    } catch (error) {
      logger.error('Error in getChartData:', error);
      throw error;
    }
  });

  /**
   * @swagger
   * /api/dashboard/findings/filter-options:
   *   get:
   *     summary: "Get available filter options"
   *     description: "Retrieve available filter options for findings dashboard"
   *     tags:
   *       - "Findings Dashboard"
   *     responses:
   *       200:
   *         description: "Filter options retrieved successfully"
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
   *                   properties:
   *                     page_types:
   *                       type: object
   *                       additionalProperties:
   *                         type: string
   *                       example:
   *                         "vote-share-estimates": "Vote Share Estimates"
   *                         "gain-and-losses": "Gain and Losses"
   *                         "second-choice": "Second Choice"
   *                         "approval-ratings": "Approval Ratings"
   *                         "wisdom-of-crowds": "Wisdom of Crowds"
   *                     progress_types:
   *                       type: object
   *                       additionalProperties:
   *                         type: string
   *                       example:
   *                         "ac": "AC Level"
   *                         "pc": "PC Level"
   *                         "district": "District Level"
   *                         "zone": "Zone Level"
   *                     weight_types:
   *                       type: object
   *                       additionalProperties:
   *                         type: string
   *                       example:
   *                         "nonweight": "Unweighted"
   *                         "weight_demographic": "Demographic Weighted"
   *                         "weight_voteshare": "Vote Share Weighted"
   *                     demographic_options:
   *                       type: object
   *                       additionalProperties:
   *                         type: object
   *                         properties:
   *                           label:
   *                             type: string
   *                           options:
   *                             type: array
   *                             items:
   *                               type: object
   *                               properties:
   *                                 label:
   *                                   type: string
   *                                 color:
   *                                   type: string
   *                                 query:
   *                                   type: string
   *                 message:
   *                   type: string
   *                   example: "Filter options retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *                   example: "2025-01-03T10:30:00.000Z"
   */
  getFilterOptions = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('Filter Options API called');

      const result = await this.findingsService.getFilterOptions();

      return ResponseHelper.success(res, result, 'Filter options retrieved successfully');
    } catch (error) {
      logger.error('Error in getFilterOptions:', error);
      throw error;
    }
  });
}

export const findingsController = new FindingsController();
