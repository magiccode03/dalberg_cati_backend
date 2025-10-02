/**
 * Interview Date Wise Report Controller
 * PRIMARY USED IN PMT DASHBOARD - REST API controller for Interview Date Wise Report functionality
 */

import { Request, Response } from 'express';
import { InterviewDateWiseService } from '@/services/dataquality/interview-date-wise.service';
import { InterviewDateWiseDto } from '@/dto/dataquality/interview-date-wise.dto';
import { IInterviewDateWiseFilters } from '@/interfaces/dataquality/interview-date-wise.interfaces';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';

/**
 * @swagger
 * /api/report/interview-date-wise:
 *   get:
 *     summary: Get Interview Date Wise Report
 *     description: |
 *       Provides a comprehensive summary of interview statistics organized by interview date. 
 *       This endpoint shows daily interview counts including total interviews, valid interviews, 
 *       rejected interviews, QC assignments, QC pending, and QC completed interviews for each date.
 *       
 *       ## Database Tables Used:
 *       - `interview`: Main interview records table
 *       
 *       ## Key Relationships:
 *       - All data is derived from the `interview` table
 *       - Date-based grouping and filtering
 *       - Status-based categorization
 *       
 *       ## Important Notes:
 *       - **No Parameters**: This endpoint does not accept any URL parameters
 *       - **Global View**: Shows statistics across all interview dates (not agency-specific)
 *       - **Pagination**: Results are paginated with 20 records per page
 *       - **Sorting**: Results are sorted by interview date (newest first)
 *       - **Real-time Calculation**: All statistics are calculated dynamically for each request
 *       - **Comprehensive Statistics**: Provides detailed breakdown of interview statuses and QC progress
 *       
 *       ## Statistics Provided:
 *       - **Total Interview**: Count of all interviews conducted on each date
 *       - **Valid Interview**: Count of valid interviews (status = 10)
 *       - **Reject Interview**: Count of rejected interviews (status = 20)
 *       - **QC Assigned**: Count of interviews assigned for QC (tele_qc IN (1,2) OR audio_qc IN (1,2))
 *       - **QC Pending**: Count of interviews pending QC (status = 40)
 *       - **QC Completed**: Count of interviews with completed QC (tele_qc = 2 OR audio_qc = 2)
 *       
 *     tags:
 *       - Interview Date Wise Report
 *     responses:
 *       200:
 *         description: Interview date wise report retrieved successfully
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
 *                           interview_date:
 *                             type: string
 *                             format: date
 *                             description: Date of interview
 *                             example: "2024-01-15"
 *                           total_interview:
 *                             type: integer
 *                             description: Total number of interviews conducted
 *                             example: 150
 *                           valid_interview:
 *                             type: integer
 *                             description: Number of valid interviews (status = 10)
 *                             example: 120
 *                           reject_interview:
 *                             type: integer
 *                             description: Number of rejected interviews (status = 20)
 *                             example: 20
 *                           qc_assigned:
 *                             type: integer
 *                             description: Number of interviews assigned for QC
 *                             example: 140
 *                           qc_pending:
 *                             type: integer
 *                             description: Number of interviews pending QC (status = 40)
 *                             example: 15
 *                           qc_completed:
 *                             type: integer
 *                             description: Number of interviews with completed QC
 *                             example: 125
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           description: Current page number
 *                           example: 1
 *                         pageSize:
 *                           type: integer
 *                           description: Number of records per page
 *                           example: 20
 *                         totalCount:
 *                           type: integer
 *                           description: Total number of interview dates
 *                           example: 45
 *                         pageCount:
 *                           type: integer
 *                           description: Total number of pages
 *                           example: 3
 *                 message:
 *                   type: string
 *                   example: "Interview date wise report retrieved successfully"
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
export const getInterviewDateWiseReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id || 'unknown';
    
    logger.info('Fetching interview date wise report', {
      userId,
      query: req.query
    });

    // As per MD file: No parameters needed - endpoint returns all interview dates with their comprehensive statistics
    const filters: IInterviewDateWiseFilters = {};

    // Initialize service and get data
    const interviewDateWiseService = new InterviewDateWiseService();
    const result = await interviewDateWiseService.getInterviewDateWiseReport(filters);

    logger.info('Successfully retrieved interview date wise report', {
      userId,
      totalCount: result.pagination.totalCount,
      returnedCount: result.data.length,
      pagination: result.pagination
    });

    ResponseHelper.success(res, result, 'Interview date wise report retrieved successfully');
  } catch (error) {
    logger.error('Error in getInterviewDateWiseReport controller:', error);
    ResponseHelper.internalError(res, 'Failed to retrieve interview date wise report');
  }
};
