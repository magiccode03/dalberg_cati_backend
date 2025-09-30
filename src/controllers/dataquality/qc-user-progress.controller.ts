/**
 * QC User Progress Controller
 * PRIMARY USED IN PMT DASHBOARD - API controller for QC User Progress functionality
 */

import { Request, Response } from 'express';
import { QCUserProgressService } from '@/services/dataquality/qc-user-progress.service';
import { QCUserProgressQueryDto } from '@/dto/dataquality/qc-user-progress.dto';
import { IQCUserProgressFilters } from '@/interfaces/dataquality/qc-user-progress.interfaces';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';

/**
 * @swagger
 * /api/progress/qc-user-progress:
 *   get:
 *     summary: Get QC User Progress Report
 *     description: |
 *       Retrieves Quality Control (QC) user performance and progress data for survey data collection projects.
 *       Supports multiple report types (Summary, Detail) with comprehensive filtering and search capabilities.
 *       
 *       ## Report Types:
 *       - **Summary Report**: High-level overview of QC user performance with date range filtering
 *       - **Detail Report**: Date-wise detailed progress tracking with single date filtering
 *       
 *       ## Key Features:
 *       - Audio QC completion, pass, and fail rates
 *       - Tele QC completion and status tracking
 *       - Date-wise progress monitoring
 *       - Agency-specific filtering
 *       - Comprehensive search and filter options
 *       
 *       ## Database Tables Used:
 *       - `qc_user`: QC user information and permissions
 *       - `interview`: Interview data and QC assignments
 *       - `qc_agency`: Agency information for context filtering
 *       
 *       ## Important Notes:
 *       - **Summary Reports**: Use `custom_date` and `custom_date_end` for date range filtering
 *       - **Detail Reports**: Use `qc_complete_date` for single date filtering
 *       - **Detail Reports**: Return ALL QC users, with additional filtering when `qc_id` is provided
 *       - Default values: `telecaller_status=1` (Active), `report_type=summary`
 *       
 *     tags:
 *       - QC User Progress
 *     parameters:
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: |
 *           Specific QC user ID to filter by. 
 *           - For Summary Reports: Filters to specific QC user
 *           - For Detail Reports: Acts as additional filter but still includes ALL QC users
 *         example: 123
 *       - in: query
 *         name: telecaller_status
 *         schema:
 *           type: integer
 *           enum: [1, 2]
 *           default: 1
 *         description: |
 *           QC user status filter.
 *           - 1 = Active users
 *           - 2 = Inactive users
 *         example: 1
 *       - in: query
 *         name: report_type
 *         schema:
 *           type: string
 *           enum: [summary, detail]
 *           default: summary
 *         description: |
 *           Type of report to generate.
 *           - **summary**: High-level overview with date range filtering
 *           - **detail**: Date-wise detailed progress with single date filtering
 *         example: summary
 *       - in: query
 *         name: custom_date
 *         schema:
 *           type: string
 *           format: date
 *         description: |
 *           **Summary Reports Only**: Start date for date range filtering.
 *           Must be used with `custom_date_end`.
 *           Format: YYYY-MM-DD
 *         example: "2024-01-01"
 *       - in: query
 *         name: custom_date_end
 *         schema:
 *           type: string
 *           format: date
 *         description: |
 *           **Summary Reports Only**: End date for date range filtering.
 *           Must be used with `custom_date`.
 *           Format: YYYY-MM-DD
 *         example: "2024-01-31"
 *       - in: query
 *         name: qc_complete_date
 *         schema:
 *           type: string
 *           format: date
 *         description: |
 *           **Detail Reports Only**: Single date for QC completion filtering.
 *           Format: YYYY-MM-DD
 *         example: "2024-01-15"
 *     responses:
 *       200:
 *         description: QC User Progress data retrieved successfully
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
 *                     data:
 *                       type: array
 *                       description: Array of QC user progress records
 *                       items:
 *                         oneOf:
 *                           - $ref: '#/components/schemas/QCUserProgressSummaryRow'
 *                           - $ref: '#/components/schemas/QCUserProgressDetailRow'
 *                     pagination:
 *                       $ref: '#/components/schemas/QCUserProgressPagination'
 *                     summary:
 *                       type: string
 *                       description: Summary text showing result count
 *                       example: "Showing 1-10 of 10 results"
 *                     report_type:
 *                       type: string
 *                       enum: [summary, detail]
 *                       description: Type of report generated
 *                       example: "summary"
 *                     filters_applied:
 *                       $ref: '#/components/schemas/QCUserProgressFilters'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing authentication
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * components:
 *   schemas:
 *     QCUserProgressSummaryRow:
 *       type: object
 *       description: QC User Progress Summary Report Row
 *       properties:
 *         qc_id:
 *           type: integer
 *           description: Unique QC user identifier
 *           example: 123
 *         name:
 *           type: string
 *           description: QC user name
 *           example: "John Doe"
 *         mobile_number:
 *           type: string
 *           description: QC user mobile number
 *           example: "+1234567890"
 *         audio:
 *           type: integer
 *           description: Audio QC permission flag
 *           example: 1
 *         gps:
 *           type: integer
 *           description: GPS QC permission flag
 *           example: 1
 *         tele:
 *           type: integer
 *           description: Tele QC permission flag
 *           example: 1
 *         agency_id:
 *           type: integer
 *           description: Associated agency ID
 *           example: 1
 *         status:
 *           type: string
 *           description: QC user status
 *           enum: [Active, Inactive]
 *           example: "Active"
 *         statistics:
 *           $ref: '#/components/schemas/QCUserProgressStatistics'
 *     
 *     QCUserProgressDetailRow:
 *       type: object
 *       description: QC User Progress Detail Report Row
 *       properties:
 *         qc_id:
 *           type: integer
 *           description: Unique QC user identifier
 *           example: 123
 *         caller_name:
 *           type: string
 *           description: QC user name (from relationship)
 *           example: "John Doe"
 *         interview_date:
 *           type: string
 *           format: date
 *           description: Interview date
 *           example: "2024-01-15"
 *         statistics:
 *           $ref: '#/components/schemas/QCUserProgressStatistics'
 *     
 *     QCUserProgressStatistics:
 *       type: object
 *       description: QC User Performance Statistics
 *       properties:
 *         audio_qc_completed:
 *           type: integer
 *           description: Total audio QC completed count
 *           example: 150
 *         audio_qc_pass:
 *           type: integer
 *           description: Audio QC pass count
 *           example: 120
 *         audio_qc_fail:
 *           type: integer
 *           description: Audio QC fail count
 *           example: 30
 *         audio_qc_fail_blank_audio:
 *           type: integer
 *           description: Audio QC fail due to blank audio (Summary reports only)
 *           example: 15
 *         audio_qc_fail_irrelevant:
 *           type: integer
 *           description: Audio QC fail due to irrelevant content (Summary reports only)
 *           example: 15
 *     
 *     QCUserProgressPagination:
 *       type: object
 *       description: Pagination information
 *       properties:
 *         totalCount:
 *           type: integer
 *           description: Total number of records
 *           example: 10
 *         pageCount:
 *           type: integer
 *           description: Total number of pages
 *           example: 1
 *         currentPage:
 *           type: integer
 *           description: Current page number
 *           example: 1
 *         perPage:
 *           type: integer
 *           description: Number of records per page (false for no pagination)
 *           example: false
 *     
 *     QCUserProgressFilters:
 *       type: object
 *       description: Applied filters information
 *       properties:
 *         qc_id:
 *           type: integer
 *           description: Filtered QC user ID
 *           example: 123
 *         telecaller_status:
 *           type: integer
 *           description: QC user status filter
 *           example: 1
 *         report_type:
 *           type: string
 *           description: Report type
 *           example: "summary"
 *         custom_date:
 *           type: string
 *           format: date
 *           description: Start date for summary reports
 *           example: "2024-01-01"
 *         custom_date_end:
 *           type: string
 *           format: date
 *           description: End date for summary reports
 *           example: "2024-01-31"
 *         qc_complete_date:
 *           type: string
 *           format: date
 *           description: Single date for detail reports
 *           example: "2024-01-15"
 */
export const getQCUserProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id || 'unknown';
    
    logger.info('Fetching QC user progress data', {
      userId,
      query: req.query
    });

    // Extract query parameters
    const filters: IQCUserProgressFilters = {
      qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string) : undefined,
      telecaller_status: req.query.telecaller_status ? parseInt(req.query.telecaller_status as string) : 1,
      report_type: (req.query.report_type as 'summary' | 'detail') || 'summary',
      custom_date: req.query.custom_date as string,
      custom_date_end: req.query.custom_date_end as string,
      qc_complete_date: req.query.qc_complete_date as string
    };

    // Initialize service and get data
    const qcUserProgressService = new QCUserProgressService();
    const result = await qcUserProgressService.getQCUserProgress(filters);

    logger.info('Successfully retrieved QC user progress data', {
      userId,
      report_type: result.report_type,
      total_records: result.data.length,
      pagination: result.pagination
    });

    ResponseHelper.success(res, result, 'QC user progress data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching QC user progress data:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: (req as any).user?.id || 'unknown'
    });

    ResponseHelper.error(res, error instanceof Error ? error.message : 'Failed to fetch QC user progress data');
  }
};
