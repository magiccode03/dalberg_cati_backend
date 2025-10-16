/**
 * Fieldwork Progress Controller
 * Based on fieldwork_progress.md documentation
 */

import { Request, Response } from 'express';
import { FieldworkProgressService } from '@/services/fd/fieldwork-progress.service';
import { FieldworkProgressDto } from '@/dto/fd/fieldwork-progress.dto';
import { IFieldworkProgressFilters } from '@/interfaces/fd/fieldwork-progress.interfaces';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/error-handler';
import { validateQuery } from '@/middleware/validation';
import { requireAuthMiddleware } from '@/middleware/auth';
import { logger } from '@/utils/logger';

export class FieldworkProgressController {
  private service: FieldworkProgressService;

  constructor() {
    this.service = new FieldworkProgressService();
  }

  /**
   * @swagger
   * /api/fd/fieldwork-progress:
   *   get:
   *     summary: Get fieldwork progress data
   *     description: |
   *       Comprehensive progress tracking and visualization for survey fieldwork across multiple organizational levels (AC, PC, District, Zone).
   *       Includes interactive charts, progress tables, and drill-down capabilities for detailed analysis.
   *       
   *       **Progress Types:**
   *       - 1: PC (Parliamentary Constituency)
   *       - 2: District
   *       - 3: Zone/Region
   *       - 4: AC (Assembly Constituency)
   *       
   *       **Progress Sub Types:**
   *       - 1: Completed
   *       - 2: In Progress
   *       - 3: Yet to Begin
   *       - 4: All
   *       
   *       **Usage Examples:**
   *       - Main Dashboard: `GET /api/fd/fieldwork-progress`
   *       - PC Progress: `GET /api/fd/fieldwork-progress?progress_type=1&progress_sub_type=4`
   *       - PC Drill-down: `GET /api/fd/fieldwork-progress?progress_type=1&progress_sub_type=4&progress_sub_type_code=123`
   *       - District Progress: `GET /api/fd/fieldwork-progress?progress_type=2&progress_sub_type=2`
   *       - Zone Progress: `GET /api/fd/fieldwork-progress?progress_type=3&progress_sub_type=1`
   *       - AC Progress: `GET /api/fd/fieldwork-progress?progress_type=4&progress_sub_type=4`
   *       - AC Drill-down: `GET /api/fd/fieldwork-progress?progress_type=4&progress_sub_type=4&progress_sub_type_code=101`
   *     tags:
   *       - Fieldwork Progress
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: progress_type
   *         schema:
   *           type: integer
   *           enum: [1, 2, 3, 4]
   *         description: |
   *           Progress type for filtering data
   *           - 1: PC (Parliamentary Constituency)
   *           - 2: District
   *           - 3: Zone/Region
   *           - 4: AC (Assembly Constituency)
   *         example: 1
   *       - in: query
   *         name: progress_sub_type
   *         schema:
   *           type: integer
   *           enum: [1, 2, 3, 4]
   *         description: |
   *           Progress sub-type for filtering by status
   *           - 1: Completed
   *           - 2: In Progress
   *           - 3: Yet to Begin
   *           - 4: All
   *         example: 4
   *       - in: query
   *         name: progress_sub_type_code
   *         schema:
   *           type: string
   *         description: |
   *           Specific code for drill-down functionality
   *           - For PC drill-down: PC code
   *           - For District drill-down: District code
   *           - For Zone drill-down: Zone code
   *           - For AC drill-down: AC code
   *         example: "123"
   *     responses:
   *       200:
   *         description: Successful response with fieldwork progress data
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/MainDashboardResponse'
   *                 - $ref: '#/components/schemas/PCProgressResponse'
   *                 - $ref: '#/components/schemas/PCDrillDownResponse'
   *                 - $ref: '#/components/schemas/DistrictProgressResponse'
   *                 - $ref: '#/components/schemas/DistrictDrillDownResponse'
   *                 - $ref: '#/components/schemas/ZoneProgressResponse'
   *                 - $ref: '#/components/schemas/ZoneDrillDownResponse'
   *                 - $ref: '#/components/schemas/ACProgressResponse'
   *                 - $ref: '#/components/schemas/ACDrillDownResponse'
   *             examples:
   *               main_dashboard:
   *                 summary: Main Dashboard (No Parameters)
   *                 value:
   *                   success: true
   *                   data:
   *                     view_type: "main_dashboard"
   *                     summary_tiles:
   *                       target_sample: 50000
   *                       interviews_attempted: 45000
   *                       interviews_attempted_percentage: 90
   *                       interviews_achieved: 40000
   *                       interviews_achieved_percentage: 80
   *                     progress_charts:
   *                       ac_progress:
   *                         completed: 25
   *                         in_progress: 15
   *                         yet_to_begin: 10
   *                         total: 50
   *                       pc_progress:
   *                         completed: 8
   *                         in_progress: 5
   *                         yet_to_begin: 2
   *                         total: 15
   *               pc_progress:
   *                 summary: PC Progress (All PCs)
   *                 value:
   *                   success: true
   *                   data:
   *                     view_type: "pc_progress"
   *                     progress_type: 1
   *                     progress_sub_type: 4
   *                     progress_page: "pc"
   *                     progress_label: "PC (All)"
   *                     progress_sub_type_label: "All"
   *                     progress_bg_color_label: "bg-info"
   *                     data_provider:
   *                       - pc_code: 1
   *                         pc_name: "Delhi North"
   *                         sample_target: 5000
   *                         valid_underqc_achived: 4800
   *                         progress_completion_per: 96.0
   *                         progress_status: 1
   *               pc_drilldown:
   *                 summary: PC Drill-down to ACs
   *                 value:
   *                   success: true
   *                   data:
   *                     view_type: "pc_drilldown"
   *                     progress_type: 1
   *                     progress_sub_type: 4
   *                     progress_sub_type_code: "123"
   *                     progress_page: "pc"
   *                     progress_label: "PC (123 - Delhi North)"
   *                     sub_model:
   *                       pc_code: 123
   *                       pc_name: "Delhi North"
   *                       sample_target: 5000
   *                       valid_underqc_achived: 4800
   *                       progress_completion_per: 96.0
   *                     subdata_provider:
   *                       - ac_code: 101
   *                         ac_name: "Delhi North AC"
   *                         pc_name: "Delhi North"
   *                         sample_target: 1000
   *                         valid_underqc_achived: 950
   *                         progress_completion_per: 95.0
   *                         progress_status: 1
   *               district_progress:
   *                 summary: District Progress (In Progress)
   *                 value:
   *                   success: true
   *                   data:
   *                     view_type: "district_progress"
   *                     progress_type: 2
   *                     progress_sub_type: 2
   *                     progress_page: "district"
   *                     progress_label: "District (InProgress)"
   *                     progress_sub_type_label: "InProgress"
   *                     progress_bg_color_label: "bg-inprogress"
   *                     data_provider:
   *                       - district_code: 456
   *                         district: "North Delhi"
   *                         sample_target: 3000
   *                         valid_underqc_achived: 1800
   *                         progress_completion_per: 60.0
   *                         progress_status: 2
   *               ac_drilldown:
   *                 summary: AC Drill-down to Polling Stations
   *                 value:
   *                   success: true
   *                   data:
   *                     view_type: "ac_drilldown"
   *                     progress_type: 4
   *                     progress_sub_type: 4
   *                     progress_sub_type_code: "101"
   *                     progress_page: "ac"
   *                     progress_label: "AC (101 - Delhi North AC)"
   *                     sub_model:
   *                       ac_code: 101
   *                       ac_name: "Delhi North AC"
   *                       sample_target: 1000
   *                       valid_underqc_achived: 950
   *                       progress_completion_per: 95.0
   *                       progress_status: 1
   *                     subdata_provider:
   *                       - polling_station_no: "PS001"
   *                         polling_station_name: "Government School"
   *                         sample_target: 50
   *                         valid_underqc_achived: 48
   *                         percentage_completion: 96
   *       400:
   *         description: Bad request - Invalid parameters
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
   *                   example: "Invalid progress_type. Must be 1, 2, 3, or 4"
   *       401:
   *         description: Unauthorized - Invalid or missing token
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
   *                   example: "Invalid or expired token"
   *       500:
   *         description: Internal server error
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
   *                   example: "Internal server error"
   */
  getFieldworkProgress = asyncHandler(async (req: Request, res: Response) => {
    logger.info('FieldworkProgressController: Processing fieldwork progress request');

    try {
      // Extract query parameters
      const filters: IFieldworkProgressFilters = {
        progress_type: req.query.progress_type ? parseInt(req.query.progress_type as string) : undefined,
        progress_sub_type: req.query.progress_sub_type ? parseInt(req.query.progress_sub_type as string) : undefined,
        progress_sub_type_code: req.query.progress_sub_type_code as string,
        progress_page: req.query.progress_page as string,
        progress_label: req.query.progress_label as string,
        progress_sub_type_label: req.query.progress_sub_type_label as string,
        progress_bg_color_label: req.query.progress_bg_color_label as string
      };

      // Validate progress_type if provided
      if (filters.progress_type && ![1, 2, 3, 4].includes(filters.progress_type)) {
        return ResponseHelper.badRequest(res, 'Invalid progress_type. Must be 1, 2, 3, or 4');
      }

      // Validate progress_sub_type if provided
      if (filters.progress_sub_type && ![1, 2, 3, 4].includes(filters.progress_sub_type)) {
        return ResponseHelper.badRequest(res, 'Invalid progress_sub_type. Must be 1, 2, 3, or 4');
      }

      // Get fieldwork progress data
      const result = await this.service.getFieldworkProgress(filters);

      logger.info('FieldworkProgressController: Fieldwork progress request processed successfully', {
        view_type: result.view_type,
        progress_type: filters.progress_type,
        progress_sub_type: filters.progress_sub_type
      });

      return ResponseHelper.success(res, result, 'Fieldwork progress data retrieved successfully');
    } catch (error) {
      logger.error('FieldworkProgressController: Error processing fieldwork progress request', { error: error.message });
      return ResponseHelper.internalError(res, 'Failed to retrieve fieldwork progress data');
    }
  });

  /**
   * @swagger
   * /api/fd/fieldwork-progress/daily:
   *   get:
   *     summary: Get daily progress data for line chart
   *     description: Get daily interview progress data for visualization in line charts
   *     tags:
   *       - Fieldwork Progress
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Successful response with daily progress data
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
   *                       interview_date:
   *                         type: string
   *                         format: date
   *                         example: "2024-01-01"
   *                       total_interview:
   *                         type: number
   *                         example: 100
   *                       valid_interview:
   *                         type: number
   *                         example: 80
   *                 message:
   *                   type: string
   *                   example: "Daily progress data retrieved successfully"
   *       401:
   *         description: Unauthorized - Invalid or missing token
   *       500:
   *         description: Internal server error
   */
  getDailyProgressData = asyncHandler(async (req: Request, res: Response) => {
    logger.info('FieldworkProgressController: Processing daily progress data request');

    try {
      const result = await this.service.getDailyProgressData();

      logger.info('FieldworkProgressController: Daily progress data request processed successfully', {
        data_points: result.length
      });

      return ResponseHelper.success(res, result, 'Daily progress data retrieved successfully');
    } catch (error) {
      logger.error('FieldworkProgressController: Error processing daily progress data request', { error: error.message });
      return ResponseHelper.internalError(res, 'Failed to retrieve daily progress data');
    }
  });
}
