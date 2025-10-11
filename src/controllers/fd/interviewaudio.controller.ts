import { Request, Response, NextFunction } from 'express';
import { InterviewAudioService } from '@/services/fd/interviewaudio.service';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { validateQuery } from '@/middleware/validation';
import { InterviewAudioSearchDto, InterviewAudioDetailsDto, InterviewAudioDownloadDto, InterviewAudioStatisticsDto, InterviewAudioExportDto } from '@/dto/fd/interviewaudio.dto';
import { asyncHandler } from '@/utils/async-handler';
import fs from 'fs';
import path from 'path';

/**
 * Interview Audio Controller
 * Handles HTTP requests for the Interview Audio module
 */
export class InterviewAudioController {
  private service: InterviewAudioService;

  constructor() {
    this.service = new InterviewAudioService();
  }

  /**
   * Get interview audio records with search and pagination
   */
  getInterviewAudioRecords = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('InterviewAudioController: Starting getInterviewAudioRecords');
      const result = await this.service.getInterviewAudioRecords(req.query as any);

      logger.info('Interview audio records retrieved successfully', {
        recordCount: result.data.length,
        pagination: result.pagination
      });

      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      logger.error('Error retrieving interview audio records:', error);
      return ResponseHelper.error(res, 'Failed to retrieve interview audio records', 500);
    }
  });

  /**
   * Get interview audio details by submission token
   */
  getInterviewAudioDetails = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { submission_token } = req.params;
      
      if (!submission_token) {
        return ResponseHelper.error(res, 'Submission token is required', 400);
      }

      const result = await this.service.getInterviewAudioDetails(submission_token);

      logger.info('Interview audio details retrieved successfully', {
        submissionToken: submission_token
      });

      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      logger.error('Error retrieving interview audio details:', error);
      return ResponseHelper.error(res, 'Failed to retrieve interview audio details', 500);
    }
  });

  /**
   * Get interview audio statistics
   */
  getInterviewAudioStatistics = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getInterviewAudioStatistics(req.query as any);

      logger.info('Interview audio statistics retrieved successfully');

      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      logger.error('Error retrieving interview audio statistics:', error);
      return ResponseHelper.error(res, 'Failed to retrieve interview audio statistics', 500);
    }
  });

  /**
   * Get interview audio filter options
   */
  getInterviewAudioFilterOptions = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getFilterOptions();

      logger.info('Interview audio filter options retrieved successfully');

      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      logger.error('Error retrieving interview audio filter options:', error);
      return ResponseHelper.error(res, 'Failed to retrieve interview audio filter options', 500);
    }
  });

  /**
   * Get interview audio summary
   */
  getInterviewAudioSummary = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getInterviewAudioSummary();

      logger.info('Interview audio summary retrieved successfully');

      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      logger.error('Error retrieving interview audio summary:', error);
      return ResponseHelper.error(res, 'Failed to retrieve interview audio summary', 500);
    }
  });

  /**
   * Download audio file
   */
  downloadAudioFile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { submission_token, audio_column = 'audio1' } = req.query;
      
      if (!submission_token) {
        return ResponseHelper.error(res, 'Submission token is required', 400);
      }

      const result = await this.service.downloadAudioFile(submission_token as string, audio_column as string);

      if (!result.data.filePath) {
        return ResponseHelper.error(res, 'Audio file not found', 404);
      }

      // Check if file exists
      if (!fs.existsSync(result.data.filePath)) {
        return ResponseHelper.error(res, 'Audio file not found on disk', 404);
      }

      // Set headers for file download
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Disposition', `attachment; filename="${result.data.filename}"`);

      // Stream the file
      const fileStream = fs.createReadStream(result.data.filePath);
      fileStream.pipe(res);

      logger.info('Audio file downloaded successfully', {
        submissionToken: submission_token,
        filename: result.data.filename
      });
    } catch (error) {
      logger.error('Error downloading audio file:', error);
      return ResponseHelper.error(res, 'Failed to download audio file', 500);
    }
  });

  /**
   * Export interview audio data
   */
  exportInterviewAudioData = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const exportData = await this.service.exportInterviewAudioData(req.query as any);
      const csvContent = this.service.generateCSVContent(exportData.data.records);

      // Set headers for CSV download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="interview_audio_data.csv"');

      res.send(csvContent);

      logger.info('Interview audio data exported successfully', {
        recordCount: exportData.data.records.length
      });
    } catch (error) {
      logger.error('Error exporting interview audio data:', error);
      return ResponseHelper.error(res, 'Failed to export interview audio data', 500);
    }
  });

  /**
   * Get dashboard data
   */
  getDashboardData = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getDashboardData();

      logger.info('Interview audio dashboard data retrieved successfully');

      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      logger.error('Error retrieving interview audio dashboard data:', error);
      return ResponseHelper.error(res, 'Failed to retrieve interview audio dashboard data', 500);
    }
  });

  /**
   * Get popup data
   */
  getPopupData = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { submission_token } = req.params;
      
      if (!submission_token) {
        return ResponseHelper.error(res, 'Submission token is required', 400);
      }

      const result = await this.service.getPopupData(submission_token);

      logger.info('Interview audio popup data retrieved successfully', {
        submissionToken: submission_token
      });

      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      logger.error('Error retrieving interview audio popup data:', error);
      return ResponseHelper.error(res, 'Failed to retrieve interview audio popup data', 500);
    }
  });

  /**
   * Get filter options (alias for getInterviewAudioFilterOptions)
   */
  getFilterOptions = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    return this.getInterviewAudioFilterOptions(req, res, next);
  });

  /**
   * Get popup view (alias for getPopupData)
   */
  getPopupView = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    return this.getPopupData(req, res, next);
  });

  /**
   * @swagger
   * /api/fd/interviewaudio/search:
   *   get:
   *     summary: Search interview audio records with filters
   *     description: Search interview audio records with AC code, interview date, and server ID filters
   *     tags: [Interview Audio]
   *     parameters:
   *       - in: query
   *         name: ac_code
   *         required: false
   *         schema:
   *           type: integer
   *         description: AC code to filter by
   *         example: 76
   *       - in: query
   *         name: ac_name
   *         required: false
   *         schema:
   *           type: string
   *         description: AC name to filter by (partial match)
   *         example: "Sahebpur Kamal"
   *       - in: query
   *         name: interview_date
   *         required: false
   *         schema:
   *           type: string
   *           format: date
   *         description: Interview date to filter by (YYYY-MM-DD)
   *         example: "2025-04-10"
   *       - in: query
   *         name: server_id
   *         required: false
   *         schema:
   *           type: integer
   *         description: Server ID to filter by
   *         example: 188974
   *       - in: query
   *         name: page
   *         required: false
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: Page number for pagination
   *         example: 1
   *       - in: query
   *         name: limit
   *         required: false
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 100
   *         description: Number of records per page
   *         example: 50
   *     responses:
   *       200:
   *         description: Search results retrieved successfully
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
   *                       server_id:
   *                         type: integer
   *                         description: Server ID
   *                       ac_code:
   *                         type: integer
   *                         description: AC code
   *                       ac_name:
   *                         type: string
   *                         description: AC name
   *                       interview_date:
   *                         type: string
   *                         format: date-time
   *                         description: Interview date
   *                       interview_audio:
   *                         type: string
   *                         description: Audio file name
   *                 pagination:
   *                   type: object
   *                   properties:
   *                     page:
   *                       type: integer
   *                     limit:
   *                       type: integer
   *                     total:
   *                       type: integer
   *                     total_pages:
   *                       type: integer
   *                 message:
   *                   type: string
   *                   example: "Interview audio search results retrieved successfully"
   *       400:
   *         description: Bad request
   *       500:
   *         description: Internal server error
   */
  getInterviewAudioSearch = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('InterviewAudioController: Starting getInterviewAudioSearch');
      const { ac_code, ac_name, interview_date, server_id, page = 1, limit = 50 } = req.query;

      // Build search parameters
      const searchParams: any = {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 50
      };

      if (ac_code) {
        searchParams.ac_code = parseInt(ac_code as string);
      }

      if (ac_name) {
        searchParams.ac_name = ac_name as string;
      }

      if (interview_date) {
        searchParams.interview_date = interview_date as string;
      }

      if (server_id) {
        searchParams.server_id = parseInt(server_id as string);
      }

      const result = await this.service.getInterviewAudioRecords(searchParams);

      logger.info('Interview audio search results retrieved successfully', {
        recordCount: result.data.length,
        pagination: result.pagination,
        filters: { ac_code, ac_name, interview_date, server_id }
      });

      return ResponseHelper.success(res, {
        data: result.data,
        pagination: result.pagination,
        filters: result.filters
      }, 'Interview audio search results retrieved successfully');
    } catch (error) {
      logger.error('Error in interview audio search:', error);
      return ResponseHelper.error(res, 'Failed to retrieve interview audio search results', 500);
    }
  });
}
