import { Request, Response } from 'express';
import { InterviewLogService } from '@/services/interview-log.service';
import { asyncHandler } from '@/utils/error-handler';
import { ResponseHelper } from '@/utils/response';
import { InterviewLogQueryDto, InterviewDetailDto } from '@/dto/interview-log.dto';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

/**
 * Interview Log Controller
 * Handles HTTP requests for interview log data
 * PRIMARY USED IN PMT DASHBOARD - Interview log monitoring and tracking
 */
export class InterviewLogController {
  private service: InterviewLogService;

  constructor() {
    this.service = new InterviewLogService();
  }

  /**
   * Validate query parameters using class-validator
   */
  private async validateQueryParams<T extends object>(req: Request, DtoClass: new () => T): Promise<T> {
    const dto = plainToClass(DtoClass, req.query);
    const errors = await validate(dto as any);
    
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      ).join('; ');
      throw new Error(`Validation failed: ${errorMessages}`);
    }
    
    return dto;
  }

  /**
   * @swagger
   * /api/overview/interview-log:
   *   get:
   *     summary: "Get interview logs with comprehensive filtering"
   *     description: "Retrieve interview records with advanced filtering, search, and QC status tracking capabilities. Supports all parameters from interview_log_api.md specifications."
   *     tags:
   *       - Interview Log
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: agency_id
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Agency/State Team ID for filtering"
   *       - in: query
   *         name: server_id
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Server ID for specific interview search"
   *       - in: query
   *         name: interview_date
   *         schema:
   *           type: string
   *         description: "Interview date filter (YYYY-MM-DD format)"
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Assembly Constituency code"
   *       - in: query
   *         name: ps_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Polling Station code"
   *       - in: query
   *         name: user_id
   *         schema:
   *           type: string
   *           maxLength: 50
   *         description: "Enumerator User ID"
   *       - in: query
   *         name: interviewer_id
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Interviewer ID"
   *       - in: query
   *         name: device_id
   *         schema:
   *           type: string
   *           maxLength: 100
   *         description: "Device ID"
   *       - in: query
   *         name: mobile_no
   *         schema:
   *           type: string
   *           minLength: 10
   *           maxLength: 15
   *         description: "Respondent mobile number"
   *       - in: query
   *         name: audio_qc
   *         schema:
   *           type: integer
   *           enum: [0, 1, 2]
   *         description: "Audio QC status - 0 (NA), 1 (Pending), 2 (Completed)"
   *       - in: query
   *         name: audio_qc_status
   *         schema:
   *           type: integer
   *           enum: [0, 1, 2, 3]
   *         description: "Audio QC result - 0 (NA), 1 (Pass), 2 (Fail), 3 (Pending)"
   *       - in: query
   *         name: audio1_status
   *         schema:
   *           type: integer
   *           enum: [1, 2, 3, 4, 5, 6, 7, 8]
   *         description: "Audio QC fail reason (1-8)"
   *       - in: query
   *         name: qc_recheck_status_audio
   *         schema:
   *           type: integer
   *           enum: [0, 1, 2, 3]
   *         description: "Audio Re-QC status - 0 (NA), 1 (Pass), 2 (Fail), 3 (Pending)"
   *       - in: query
   *         name: status
   *         schema:
   *           type: integer
   *           enum: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90]
   *         description: "Interview status"
   *     responses:
   *       200:
   *         description: "Interview logs retrieved successfully"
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
   *                     interviews:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           server_id:
   *                             type: integer
   *                             example: 12345
   *                           interview_date:
   *                             type: string
   *                             example: "2024-10-01"
   *                           sample_type:
   *                             type: string
   *                             example: "Sample"
   *                           ac_code:
   *                             type: integer
   *                             example: 101
   *                           ac_name:
   *                             type: string
   *                             example: "Delhi Cantonment"
   *                           ps_name:
   *                             type: string
   *                             example: "Government School"
   *                           device_id:
   *                             type: string
   *                             example: "DEVICE001"
   *                           interviewer_id:
   *                             type: string
   *                             example: "1001"
   *                           audio_qc_label:
   *                             type: string
   *                             example: "Pass"
   *                           audio_qc_id:
   *                             type: string
   *                             example: "AQC001"
   *                           audio1_status_label:
   *                             type: string
   *                             example: "Survey Conversation can be heard"
   *                           qc_outcome:
   *                             type: string
   *                             example: "Pass"
   *                           status_label:
   *                             type: string
   *                             example: "Valid"
   *                           gender_label:
   *                             type: string
   *                             example: "Male"
   *                           gps_available:
   *                             type: boolean
   *                             example: true
   *                           ps_image_available:
   *                             type: boolean
   *                             example: true
   *                           selfie_image_available:
   *                             type: boolean
   *                             example: true
   *                           audio_playback_available:
   *                             type: boolean
   *                             example: true
   *                     pagination:
   *                       type: object
   *                       properties:
   *                         current_page:
   *                           type: integer
   *                           example: 1
   *                         per_page:
   *                           type: integer
   *                           example: 50
   *                         total_count:
   *                           type: integer
   *                           example: 1250
   *                         total_pages:
   *                           type: integer
   *                           example: 25
   *                     filters_applied:
   *                       type: object
   *                       example: {}
   *                     sorting:
   *                       type: object
   *                       properties:
   *                         field:
   *                           type: string
   *                           example: "interview_date"
   *                         direction:
   *                           type: string
   *                           example: "DESC"
   *                     message:
   *                       type: string
   *                       example: "Interview logs retrieved successfully"
   *                 message:
   *                   type: string
   *                   example: "Interview logs retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *       400:
   *         description: "Bad request - Invalid parameters"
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
   *                   example: "Invalid parameter value"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *       401:
   *         description: "Unauthorized - Invalid or missing token"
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
   *                   example: "Authentication required"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *       500:
   *         description: "Internal server error"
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
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   */
  getInterviewLogs = asyncHandler(async (req: Request, res: Response) => {
    const validatedQuery = await this.validateQueryParams<InterviewLogQueryDto>(req, InterviewLogQueryDto);
    
    try {
      const normalizedParams = this.service.validateAndNormalizeParams(validatedQuery);
      const result = await this.service.getInterviewLogs(normalizedParams);
      
      return ResponseHelper.success(res, result, 'Interview logs retrieved successfully');
    } catch (error: any) {
      if (error.message.includes('Validation failed')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      throw error;
    }
  });

  /**
   * @swagger
   * /api/overview/interview-log/{server_id}:
   *   get:
   *     summary: "Get single interview detail"
   *     description: "Retrieve detailed information for a specific interview by server ID"
   *     tags:
   *       - Interview Log
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: server_id
   *         required: true
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Server ID of the interview"
   *     responses:
   *       200:
   *         description: "Interview detail retrieved successfully"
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
   *                     interview:
   *                       type: object
   *                       description: "Complete interview record with all fields"
   *                     related_data:
   *                       type: object
   *                       properties:
   *                         ac_details:
   *                           type: object
   *                           properties:
   *                             ac_code:
   *                               type: integer
   *                             ac_name:
   *                               type: string
   *                             district_name:
   *                               type: string
   *                             pc_name:
   *                               type: string
   *                             agency_name:
   *                               type: string
   *                             sample_target:
   *                               type: integer
   *                             achieved_count:
   *                               type: integer
   *                         polling_station:
   *                           type: object
   *                           properties:
   *                             ps_code:
   *                               type: integer
   *                             ps_name:
   *                               type: string
   *                             gps_lat:
   *                               type: number
   *                             gps_lng:
   *                               type: number
   *                         qc_details:
   *                           type: object
   *                           properties:
   *                             audio_qc_user:
   *                               type: string
   *                             audio_qc_date:
   *                               type: string
   *                             audio_qc_complete_date:
   *                               type: string
   *                 message:
   *                   type: string
   *                   example: "Interview detail retrieved successfully"
   *       404:
   *         description: "Interview not found"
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
   *                   example: "Interview with server ID 12345 not found"
   *       500:
   *         description: "Internal server error"
   */
  getInterviewDetail = asyncHandler(async (req: Request, res: Response) => {
    const serverId = parseInt(req.params.server_id);
    
    if (!serverId || serverId < 1) {
      return ResponseHelper.badRequest(res, 'Valid server ID is required');
    }
    
    try {
      const result = await this.service.getInterviewDetail(serverId);
      return ResponseHelper.success(res, result, 'Interview detail retrieved successfully');
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return ResponseHelper.notFound(res, error.message);
      }
      throw error;
    }
  });

  /**
   * @swagger
   * /api/overview/interview-log/filter-options:
   *   get:
   *     summary: "Get available filter options"
   *     description: "Retrieve available filter options for interview log interface"
   *     tags:
   *       - Interview Log
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: "Filter options retrieved successfully"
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
   *                     interview_statuses:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           value:
   *                             type: integer
   *                           label:
   *                             type: string
   *                     qc_statuses:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           value:
   *                             type: integer
   *                           label:
   *                             type: string
   *                     audio_qc_options:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           value:
   *                             type: integer
   *                           label:
   *                             type: string
   */
  getFilterOptions = asyncHandler(async (req: Request, res: Response) => {
    try {
      const result = await this.service.getFilterOptions();
      return ResponseHelper.success(res, result, 'Filter options retrieved successfully');
    } catch (error: any) {
      throw error;
    }
  });
}

// Export controller instance
export const interviewLogController = new InterviewLogController();
