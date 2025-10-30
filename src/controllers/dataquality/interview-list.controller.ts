/**
 * Interview List Controller
 * PRIMARY USED IN PMT DASHBOARD - REST API controller for Interview List functionality
 */

import { Request, Response } from 'express';
import { InterviewListService } from '@/services/dataquality/interview-list.service';
import { InterviewListDto } from '@/dto/dataquality/interview-list.dto';
import { IInterviewListFilters } from '@/interfaces/dataquality/interview-list.interfaces';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';

/**
 * @swagger
 * /api/progress/interview-list:
 *   get:
 *     summary: Get Interview List with QC Information
 *     description: |
 *       Retrieves detailed information about interviews that have undergone Quality Control (QC) processes.
 *       This endpoint allows filtering and searching through interview records based on various criteria 
 *       including QC status, dates, locations, and QC personnel.
 *       
 *       ## Database Tables Used:
 *       - `interview`: Main interview records table
 *       - `qc_user`: QC personnel information
 *       - `master_ac`: Assembly Constituency master data
 *       - `user`: User information for relationships
 *       
 *       ## Key Relationships:
 *       - `interview.audio_qc_id` → `qc_user.qc_id`
 *       - `interview.tele_qc_id` → `qc_user.qc_id`
 *       - `interview.ac_code` → `master_ac.ac_code`
 *       - `interview.user_id` → `user.id`
 *       
 *       ## Important Notes:
 *       - **QC Filter**: Only shows interviews where `tele_qc IN (1,2) OR audio_qc IN (1,2)`
 *       - **Agency Scope**: Results are automatically scoped to the user's agency QC users
 *       - **Pagination**: Default page size is 50 records
 *       - **Sorting**: Default sort is by `server_id` ASC
 *       - **Date Format**: All dates should be in YYYY-MM-DD format
 *       
 *     tags:
 *       - Interview List
 *     parameters:
 *       - in: query
 *         name: server_id
 *         schema:
 *           type: string
 *         description: Interview server ID to filter by
 *         example: "12345"
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Interview date to filter by (YYYY-MM-DD format)
 *         example: "2024-01-15"
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code to filter by
 *         example: 101
 *       - in: query
 *         name: interviewer_id
 *         schema:
 *           type: string
 *         description: Interviewer identifier to filter by
 *         example: "INT001"
 *       - in: query
 *         name: qc_date
 *         schema:
 *           type: string
 *           format: date
 *         description: QC completion date to filter by (YYYY-MM-DD format)
 *         example: "2024-01-16"
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: QC personnel ID to filter by
 *         example: 123
 *       - in: query
 *         name: audio_qc_status
 *         schema:
 *           type: integer
 *         description: |
 *           Audio QC status to filter by:
 *           - 0: Not Required
 *           - 1: Pass
 *           - 2: Fail
 *           - 3: Pending
 *         example: 1
 *       - in: query
 *         name: audio1_status
 *         schema:
 *           type: integer
 *         description: |
 *           Audio QC failure reason to filter by:
 *           - 1: Survey Conversation can be heard
 *           - 2: Complete Blank Audios
 *           - 3: Irrelevant Audios
 *           - 4: Only the Interviewer voice can be heard
 *           - 5: Interviewer acting as respondent
 *           - 6: Only Background voice
 *           - 7: Inconclusive
 *           - 8: Pre Recorded Audios
 *         example: 2
 *       - in: query
 *         name: qc_scenario_color
 *         schema:
 *           type: string
 *           enum: [blue, red, green, amber]
 *         description: |
 *           QC outcome color to filter by:
 *           - blue: Pending
 *           - red: Fail
 *           - green: Pass
 *           - amber: Amber
 *         example: "green"
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Interview status to filter by
 *         example: 10
 *       - in: query
 *         name: device_id
 *         schema:
 *           type: string
 *         description: Device identifier to filter by
 *         example: "DEV001"
 *       - in: query
 *         name: over_achievement
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: |
 *           Over achievement flag to filter by:
 *           - 0: Normal achievement (default)
 *           - 1: Over achievement
 *         example: 0
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination (1-based)
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 50
 *         description: Number of records per page (max 1000)
 *         example: 50
 *     responses:
 *       200:
 *         description: Interview list retrieved successfully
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
 *                       items:
 *                         type: object
 *                         properties:
 *                           server_id:
 *                             type: string
 *                             description: Unique interview identifier
 *                             example: "12345"
 *                           interview_date:
 *                             type: string
 *                             format: date
 *                             description: Date when interview was conducted
 *                             example: "2024-01-15"
 *                           ac_code:
 *                             type: integer
 *                             description: Assembly Constituency code
 *                             example: 101
 *                           ac_name:
 *                             type: string
 *                             description: Assembly Constituency name and code
 *                             example: "Sample AC (101)"
 *                           interviewer_id:
 *                             type: string
 *                             description: Interviewer identifier
 *                             example: "INT001"
 *                           respondent_name:
 *                             type: string
 *                             description: Name of the respondent
 *                             example: "John Doe"
 *                           gender:
 *                             type: integer
 *                             description: Gender (1=Male, 2=Female, 3=Other)
 *                             example: 1
 *                           audio_qc_complete_date:
 *                             type: string
 *                             format: date
 *                             description: Date when audio QC was completed
 *                             example: "2024-01-16"
 *                           audio_qc_status:
 *                             type: integer
 *                             description: Audio QC status
 *                             example: 1
 *                           audio_qc_id:
 *                             type: integer
 *                             description: QC personnel who performed audio QC
 *                             example: 123
 *                           audio1_status:
 *                             type: integer
 *                             description: Reason for audio QC failure
 *                             example: null
 *                           status:
 *                             type: integer
 *                             description: Interview status
 *                             example: 10
 *                           statusvalue:
 *                             type: string
 *                             description: Human-readable status with detailed rejection reasons
 *                             example: "Rejected (Short Interview - 45 sec)"
 *                           tele_qc_status:
 *                             type: integer
 *                             description: Tele QC status
 *                             example: 1
 *                           gps_qc_status:
 *                             type: integer
 *                             description: GPS QC status
 *                             example: 1
 *                           broadcast_status:
 *                             type: integer
 *                             description: Broadcast status
 *                             example: 0
 *                           over_achievement:
 *                             type: integer
 *                             description: Over achievement flag
 *                             example: 0
 *                           ps_code:
 *                             type: integer
 *                             description: Polling Station code
 *                             example: 1
 *                           ps_name:
 *                             type: string
 *                             description: Polling Station name
 *                             example: "Sample Polling Station"
 *                           device_id:
 *                             type: string
 *                             description: Device identifier
 *                             example: "DEV001"
 *                           collect_device_id:
 *                             type: string
 *                             description: Collection device ID
 *                             example: "COLL001"
 *                           tele_qc_complete_date:
 *                             type: string
 *                             format: date
 *                             description: Date when tele QC was completed
 *                             example: "2024-01-16"
 *                           tele_qc_id:
 *                             type: integer
 *                             description: QC personnel who performed tele QC
 *                             example: 123
 *                           qc_scenario:
 *                             type: integer
 *                             description: QC scenario code
 *                             example: 100
 *                           qc_scenario_color:
 *                             type: string
 *                             description: QC outcome color
 *                             example: "green"
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         current_page:
 *                           type: integer
 *                           description: Current page number
 *                           example: 1
 *                         per_page:
 *                           type: integer
 *                           description: Number of records per page
 *                           example: 50
 *                         total_count:
 *                           type: integer
 *                           description: Total number of records
 *                           example: 150
 *                         total_pages:
 *                           type: integer
 *                           description: Total number of pages
 *                           example: 3
 *                     sort:
 *                       type: object
 *                       properties:
 *                         defaultOrder:
 *                           type: object
 *                           properties:
 *                             server_id:
 *                               type: string
 *                               description: Default sort order
 *                               example: "ASC"
 *                 message:
 *                   type: string
 *                   example: "Interview list retrieved successfully"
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
export const getInterviewList = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id || 'unknown';
    
    logger.info('Fetching interview list data', {
      userId,
      query: req.query
    });

    // Extract query parameters
    const filters: IInterviewListFilters = {
      server_id: req.query.server_id as string,
      interview_date: req.query.interview_date as string,
      ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined,
      interviewer_id: req.query.interviewer_id as string,
      qc_date: req.query.qc_date as string,
      qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string) : undefined,
      audio_qc_status: req.query.audio_qc_status ? parseInt(req.query.audio_qc_status as string) : undefined,
      audio1_status: req.query.audio1_status ? parseInt(req.query.audio1_status as string) : undefined,
      // qc_scenario_color: req.query.qc_scenario_color as string, // Column doesn't exist in MySQL
      status: req.query.status ? parseInt(req.query.status as string) : undefined,
      tele_qc_status: req.query.tele_qc_status ? parseInt(req.query.tele_qc_status as string) : undefined,
      gps_qc_status: req.query.gps_qc_status ? parseInt(req.query.gps_qc_status as string) : undefined,
      broadcast_status: req.query.broadcast_status ? parseInt(req.query.broadcast_status as string) : undefined,
      over_achievement: req.query.over_achievement ? parseInt(req.query.over_achievement as string) : undefined,
      ps_code: req.query.ps_code ? parseInt(req.query.ps_code as string) : undefined,
      device_id: req.query.device_id as string,
      collect_device_id: req.query.collect_device_id as string,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 50,
    };

    // Initialize service and get data
    const interviewListService = new InterviewListService();
    const result = await interviewListService.getInterviewList(filters);

    logger.info('Successfully retrieved interview list data', {
      userId,
      totalCount: result.pagination.total_count,
      returnedCount: result.data.length,
      pagination: result.pagination
    });

    ResponseHelper.success(res, result, 'Interview list retrieved successfully');
  } catch (error) {
    logger.error('Error in getInterviewList controller:', error);
    ResponseHelper.internalError(res, 'Failed to retrieve interview list');
  }
};
