/**
 * AC-wise Pending Data Controller
 * PRIMARY USED IN PMT DASHBOARD - REST API controller for AC-wise Pending Data functionality
 */

import { Request, Response } from 'express';
import { ACWisePendingDataService } from '@/services/dataquality/ac-wise-pending-data.service';
import { ACWisePendingDataDto } from '@/dto/dataquality/ac-wise-pending-data.dto';
import { IACWisePendingDataFilters } from '@/interfaces/dataquality/ac-wise-pending-data.interfaces';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';

/**
 * @swagger
 * /api/ac-wise-pending-data:
 *   get:
 *     summary: Get AC-wise Pending Data
 *     description: |
 *       Provides information about pending interviews organized by Assembly Constituency (AC). 
 *       This endpoint shows how many interviews are pending QC review for each AC, including 
 *       breakdowns by QC type (Audio, Tele, and Re-checking).
 *       
 *       ## Database Tables Used:
 *       - `master_ac`: Assembly Constituency master data
 *       - `interview`: Interview records
 *       
 *       ## Key Relationships:
 *       - `master_ac.ac_code` → `interview.ac_code`
 *       - `interview.status = 40` (Under QC status)
 *       - `interview.status = 70` (Under Re-QC status)
 *       
 *       ## Important Notes:
 *       - **No Parameters**: This endpoint does not accept any URL parameters
 *       - **Global View**: Shows pending data across all ACs (not agency-specific)
 *       - **AC Filtering**: Only shows ACs that have pending interviews
 *       - **AC Exclusion**: Excludes AC codes 0 and 999
 *       - **Real-time Calculation**: Pending counts are calculated dynamically for each request
 *       - **Row Numbering**: Sequential numbering using window function
 *       - **QC Type Breakdown**: Provides separate counts for Audio, Tele, and Re-checking
 *       
 *       ## Pending Interview Types:
 *       - **Total Pending**: Interviews with status = 40 and (audio_qc = 1 OR tele_qc = 1)
 *       - **Audio QC Pending**: Interviews with status = 40 and audio_qc = 1
 *       - **Tele QC Pending**: Interviews with status = 40 and tele_qc = 1
 *       - **Re-checking Pending**: Interviews with status = 70 and (qc_recheck_tele = 1 OR qc_recheck_audio = 1)
 *       
 *     tags:
 *       - AC-wise Pending Data
 *     responses:
 *       200:
 *         description: AC-wise pending data retrieved successfully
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
 *                           sr_no:
 *                             type: integer
 *                             description: Sequential row number
 *                             example: 1
 *                           ac_code:
 *                             type: integer
 *                             description: Assembly Constituency code
 *                             example: 101
 *                           ac_name:
 *                             type: string
 *                             description: Assembly Constituency name
 *                             example: "Sample AC 1"
 *                           pending_interview:
 *                             type: integer
 *                             description: Total pending interviews (Audio OR Tele QC)
 *                             example: 25
 *                           pending_interview_audio:
 *                             type: integer
 *                             description: Audio QC pending interviews
 *                             example: 15
 *                           pending_interview_tele:
 *                             type: integer
 *                             description: Tele QC pending interviews
 *                             example: 10
 *                           pending_interview_rechecking:
 *                             type: integer
 *                             description: Re-checking pending interviews
 *                             example: 5
 *                 message:
 *                   type: string
 *                   example: "AC-wise pending data retrieved successfully"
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
export const getACWisePendingData = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id || 'unknown';
    
    logger.info('Fetching AC-wise pending data', {
      userId,
      query: req.query
    });

    // As per MD file: No parameters needed - endpoint returns all ACs with pending interviews and their QC breakdowns
    const filters: IACWisePendingDataFilters = {};

    // Initialize service and get data
    const acWisePendingDataService = new ACWisePendingDataService();
    const result = await acWisePendingDataService.getACWisePendingData(filters);

    logger.info('Successfully retrieved AC-wise pending data', {
      userId,
      totalCount: result.data.length,
      returnedCount: result.data.length
    });

    ResponseHelper.success(res, result, 'AC-wise pending data retrieved successfully');
  } catch (error) {
    logger.error('Error in getACWisePendingData controller:', error);
    ResponseHelper.internalError(res, 'Failed to retrieve AC-wise pending data');
  }
};
