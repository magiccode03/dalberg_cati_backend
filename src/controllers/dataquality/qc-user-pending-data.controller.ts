/**
 * QC User Pending Data Controller
 * PRIMARY USED IN PMT DASHBOARD - REST API controller for QC User Pending Data functionality
 */

import { Request, Response } from 'express';
import { QCUserPendingDataService } from '@/services/dataquality/qc-user-pending-data.service';
import { QCUserPendingDataDto } from '@/dto/dataquality/qc-user-pending-data.dto';
import { IQCUserPendingDataFilters } from '@/interfaces/dataquality/qc-user-pending-data.interfaces';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';

/**
 * @swagger
 * /api/progress/qc-user-pending-data:
 *   get:
 *     summary: Get QC User Pending Data
 *     description: |
 *       Provides information about pending interviews that are assigned to QC users for quality control processing. 
 *       This endpoint shows how many interviews are pending QC review for each QC user based on their assigned 
 *       AC-Interviewer combinations.
 *       
 *       ## Database Tables Used:
 *       - `qc_user`: QC personnel information
 *       - `interview`: Interview records
 *       - `qc_user_ac_interviewer`: QC user assignments to AC-Interviewer combinations
 *       
 *       ## Key Relationships:
 *       - `qc_user.qc_id` → `qc_user_ac_interviewer.qc_user_id`
 *       - `qc_user_ac_interviewer.ac_code` + `qc_user_ac_interviewer.interviewer_id` → `interview.ac_code` + `interview.interviewer_id`
 *       - `interview.status = 40` (Under QC status)
 *       
 *       ## Important Notes:
 *       - **No Parameters**: This endpoint does not accept any URL parameters
 *       - **Agency Scope**: Results are automatically scoped to the user's agency
 *       - **No Pagination**: All results are loaded for better overview (pageSize = false)
 *       - **Real-time Calculation**: Pending counts are calculated dynamically for each request
 *       - **Status Filtering**: Defaults to active QC users only (status = 1)
 *       - **Pending Definition**: Interviews with status = 40 (Under QC) assigned to the QC user
 *       
 *     tags:
 *       - QC User Pending Data
 *     responses:
 *       200:
 *         description: QC user pending data retrieved successfully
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
 *                             description: QC user identifier
 *                             example: 123
 *                           name:
 *                             type: string
 *                             description: QC user name
 *                             example: "John Doe"
 *                           pending_interview:
 *                             type: integer
 *                             description: Count of pending interviews assigned to this QC user
 *                             example: 15
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           description: Current page number
 *                           example: 1
 *                         pageSize:
 *                           type: boolean
 *                           description: Pagination disabled (always false)
 *                           example: false
 *                         totalCount:
 *                           type: integer
 *                           description: Total number of QC users
 *                           example: 2
 *                         pageCount:
 *                           type: integer
 *                           description: Total number of pages (always 1)
 *                           example: 1
 *                 message:
 *                   type: string
 *                   example: "QC user pending data retrieved successfully"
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
export const getQCUserPendingData = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id || 'unknown';
    
    logger.info('Fetching QC user pending data', {
      userId,
      query: req.query
    });

    // As per MD file: No parameters needed - endpoint returns all active QC users for the agency
    const filters: IQCUserPendingDataFilters = {};

    // Initialize service and get data
    const qcUserPendingDataService = new QCUserPendingDataService();
    const result = await qcUserPendingDataService.getQCUserPendingData(filters);

    logger.info('Successfully retrieved QC user pending data', {
      userId,
      totalCount: result.pagination.totalCount,
      returnedCount: result.data.length,
      pagination: result.pagination
    });

    ResponseHelper.success(res, result, 'QC user pending data retrieved successfully');
  } catch (error) {
    logger.error('Error in getQCUserPendingData controller:', error);
    ResponseHelper.internalError(res, 'Failed to retrieve QC user pending data');
  }
};
