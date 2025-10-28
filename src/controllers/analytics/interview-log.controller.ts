import { Request, Response } from 'express';
import { InterviewLogService } from '@/services/interview-log.service';
import { asyncHandler } from '@/utils/error-handler';
import { ResponseHelper } from '@/utils/response';
import { InterviewLogQueryDto } from '@/dto/interview-log.dto';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { AgencyFilterService } from '@/services/agency-filter.service';
import { AuthenticatedRequest } from '@/types';
import { logger } from '@/utils/logger';

/**
 * Interview Log Controller
 * Handles HTTP requests for interview log data
 * PRIMARY USED IN PMT DASHBOARD - Interview log monitoring and tracking
 */
export class InterviewLogController {
  private service: InterviewLogService;
  private agencyFilterService: AgencyFilterService;

  constructor() {
    this.service = new InterviewLogService();
    this.agencyFilterService = new AgencyFilterService();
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
   *           enum: ['all', 'today', 'yesterday', 'dby', 'custom', 'l3', 'l7', 'l15', 'currentmonth']
   *           default: 'all'
   *         description: "Date range filter - all (no filter), today, yesterday, dby (day before yesterday), custom (requires custom_date and custom_date_end), l3 (last 3 days), l7 (last 7 days), l15 (last 15 days), currentmonth"
   *       - in: query
   *         name: custom_date
   *         schema:
   *           type: string
   *           format: date
   *         description: "Start date for custom range (YYYY-MM-DD format) - Required when interview_date = 'custom'"
   *       - in: query
   *         name: custom_date_end
   *         schema:
   *           type: string
   *           format: date
   *         description: "End date for custom range (YYYY-MM-DD format) - Required when interview_date = 'custom'"
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Assembly Constituency code"
   *       - in: query
   *         name: ps_code
   *         schema:
   *           type: string
   *           pattern: '^[0-9]+(_[0-9]+)?$'
   *         description: "Polling Station code - can be integer string or compound format (AC_CODE_PS_CODE like '1_109')"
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
   *           type: array
   *           items:
   *             type: integer
   *             enum: [0, 1, 2]
   *         style: form
   *         explode: false
   *         description: "Audio QC status - 0 (NA), 1 (Pending), 2 (Completed). Supports multiple values as comma-separated or array"
   *       - in: query
   *         name: audio_qc_status
   *         schema:
   *           type: array
   *           items:
   *             type: integer
   *             enum: [0, 1, 2, 3]
   *         style: form
   *         explode: false
   *         description: "Audio QC result - 0 (NA), 1 (Pass), 2 (Fail), 3 (Pending). Supports multiple values as comma-separated or array"
   *       - in: query
   *         name: audio1_status
   *         schema:
   *           type: array
   *           items:
   *             type: integer
   *             enum: [1, 2, 3, 4, 5, 6, 7, 8]
   *         style: form
   *         explode: false
   *         description: "Audio QC fail reason (1-8). Supports multiple values as comma-separated or array"
   *       - in: query
   *         name: qc_recheck_status_audio
   *         schema:
   *           type: array
   *           items:
   *             type: integer
   *             enum: [0, 1, 2, 3]
   *         style: form
   *         explode: false
   *         description: "Audio Re-QC status - 0 (NA), 1 (Pass), 2 (Fail), 3 (Pending). Supports multiple values as comma-separated or array"
   *       - in: query
   *         name: status
   *         schema:
   *           type: array
   *           items:
   *             type: integer
   *             enum: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90]
   *         style: form
   *         explode: false
   *         description: "Interview status. Supports multiple values as comma-separated or array"
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           default: 1
   *         description: "Page number for pagination (default: 1)"
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 100
   *           default: 50
   *         description: "Records per page (default: 50, max: 100)"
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
   *                           audio1:
   *                             type: string
   *                             example: "audio_file_12345.wav"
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
  getInterviewLogs = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const validatedQuery = await this.validateQueryParams<InterviewLogQueryDto>(req, InterviewLogQueryDto);
    
    try {
      logger.info('Fetching interview logs', { userId: req.user?.id });

      // Get agency_id from query parameter or user's agency
      const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
      let userAgencyId = req.user?.agency || null;
      
      // If agency is not available in JWT, fetch it from database
      if (!userAgencyId && req.user?.id) {
        try {
          const { executeQueryOne } = await import('@/database/mysql');
          const userData = await executeQueryOne(
            'SELECT agency FROM user WHERE id = ? AND is_active = 1',
            [req.user.id]
          );
          userAgencyId = userData?.agency || null;
        } catch (error) {
          logger.error('Error fetching user agency from database', { error, userId: req.user?.id });
        }
      }
      
      const selectedAgencyId = queryAgencyId || userAgencyId;


      // Check if user is PPM (role_id=3 and role name='ppm')
      const isPpmUser = req.user?.role_id === 3 && req.user?.role_name === 'ppm';

      const normalizedParams = this.service.validateAndNormalizeParams(validatedQuery);
      const result = await this.service.getInterviewLogs(normalizedParams, selectedAgencyId, isPpmUser);
      
      logger.info('Interview logs retrieved successfully', { 
        userId: req.user?.id,
        totalInterviews: result.interviews.length,
        selectedAgencyId,
        isPpmUser
      });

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
   * /api/overview/interview-log/audio-data:
   *   get:
   *     summary: "Get audio data for specific interview"
   *     description: "Retrieve audio data information for a specific interview by server_id. Returns AC name, PS code, server ID, interview date, device ID, interviewer ID, and status label."
   *     tags:
   *       - Interview Log
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: server_id
   *         required: true
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Server ID of the interview"
   *       - in: query
   *         name: image
   *         schema:
   *           type: string
   *         description: "Audio parameter (optional)"
   *     responses:
   *       200:
   *         description: "Audio data retrieved successfully"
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
   *                     ac_name:
   *                       type: string
   *                       example: "Delhi Cantonment"
   *                     ps_code:
   *                       type: integer
   *                       example: 101
   *                     server_id:
   *                       type: integer
   *                       example: 12345
   *                     interview_date:
   *                       type: string
   *                       example: "2024-10-01"
   *                     device_id:
   *                       type: string
   *                       example: "DEVICE001"
   *                     interviewer_id:
   *                       type: string
   *                       example: "1001"
   *                     status_label:
   *                       type: string
   *                       example: "Rejected (N+W+RTA)"
   *                     audio1:
   *                       type: string
   *                       example: "audio_file_12345.wav"
   *                 message:
   *                   type: string
   *                   example: "Audio data retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *       400:
   *         description: "Bad request - Invalid server_id"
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
   *                   example: "Invalid server_id provided"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *       404:
   *         description: "Not found - Interview not found"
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
   *                   example: "Interview not found"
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
  getAudioData = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { server_id, image } = req.query;
    
    try {
      // Validate server_id parameter
      if (!server_id) {
        return ResponseHelper.badRequest(res, 'server_id parameter is required');
      }

      const serverId = parseInt(server_id as string);
      if (isNaN(serverId) || serverId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid server_id provided');
      }

      logger.info('Fetching audio data', { 
        userId: req.user?.id, 
        serverId, 
        audioParam: image 
      });

      const result = await this.service.getAudioData(serverId, image as string);
      
      if (!result) {
        return ResponseHelper.notFound(res, 'Interview not found');
      }

      logger.info('Audio data retrieved successfully', { 
        userId: req.user?.id,
        serverId,
        acName: result.ac_name
      });

      return ResponseHelper.success(res, result, 'Audio data retrieved successfully');
    } catch (error: any) {
      logger.error('Error fetching audio data', { 
        userId: req.user?.id, 
        error: error.message,
        serverId: req.query.server_id 
      });
      throw error;
    }
  });
}

// Export controller instance
export const interviewLogController = new InterviewLogController();
