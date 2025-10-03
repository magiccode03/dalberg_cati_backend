import { Request, Response } from 'express';
import { AssignedAcReportService } from '@/services/dataquality/assigned-ac-report.service';
import { IAssignedAcReportFilters } from '@/interfaces/dataquality/assigned-ac-report.interfaces';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';

/**
 * @swagger
 * tags:
 *   name: Assigned AC Report
 *   description: Assigned AC report and QC user assignment APIs
 *
 * /api/report/assigned-ac:
 *   get:
 *     summary: Get assigned AC report for QC users
 *     description: Retrieve detailed information about QC users (telecallers) and their assigned Assembly Constituencies (ACs) and Interviewers. This endpoint shows the mapping between QC users, AC codes, AC names, and specific interviewer IDs, providing a comprehensive view of the assignment structure for quality control operations.
 *     tags: [Assigned AC Report]
 *     security:
 *       - bearerAuth: []
 *     parameters: []
 *     responses:
 *       200:
 *         description: Assigned AC report retrieved successfully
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
 *                           qc_id:
 *                             type: integer
 *                             description: Unique identifier for QC user
 *                             example: 123
 *                           qc_user_name:
 *                             type: string
 *                             description: Name of the QC user
 *                             example: "John Doe"
 *                           mobile_number:
 *                             type: string
 *                             description: Mobile number of QC user
 *                             example: "9876543210"
 *                           audio:
 *                             type: integer
 *                             description: Audio QC capability (1=Yes, 0=No)
 *                             example: 1
 *                           tele:
 *                             type: integer
 *                             description: Tele QC capability (1=Yes, 0=No)
 *                             example: 1
 *                           gps:
 *                             type: integer
 *                             description: GPS QC capability (1=Yes, 0=No)
 *                             example: 0
 *                           clientaudiocheck:
 *                             type: integer
 *                             description: Re-checking capability (1=Yes, 0=No)
 *                             example: 1
 *                           status:
 *                             type: integer
 *                             description: User status (1=Active, 0=Inactive)
 *                             example: 1
 *                           agency_id:
 *                             type: integer
 *                             description: Agency ID
 *                             example: 1
 *                           assignments:
 *                             type: array
 *                             description: AC and interviewer assignments for this QC user
 *                             items:
 *                               type: object
 *                               properties:
 *                                 ac_code:
 *                                   type: integer
 *                                   description: Assembly Constituency code
 *                                   example: 456
 *                                 ac_name:
 *                                   type: string
 *                                   description: Assembly Constituency name
 *                                   example: "Sample Assembly Constituency"
 *                                 interviewer_id:
 *                                   type: integer
 *                                   description: Specific interviewer ID assigned
 *                                   example: 789
 *                 message:
 *                   type: string
 *                   example: "Assigned AC report retrieved successfully"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getAssignedAcReport = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).user?.id || 'unknown';
  
  try {
    logger.info('AssignedAcReportController: Fetching assigned AC report', { userId, query: req.query });

    // No filters needed as per MD file - only active QC users from agency
    const filters: IAssignedAcReportFilters = {};

    const assignedAcReportService = new AssignedAcReportService();
    const result = await assignedAcReportService.getAssignedAcReport(filters);

    logger.info('AssignedAcReportController: Successfully retrieved assigned AC report', {
      userId,
      total_records: result.data.length
    });

    ResponseHelper.success(res, result, 'Assigned AC report retrieved successfully');
  } catch (error) {
    logger.error('AssignedAcReportController: Error fetching assigned AC report:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId
    });
    ResponseHelper.internalError(res, 'Failed to retrieve assigned AC report');
  }
};
