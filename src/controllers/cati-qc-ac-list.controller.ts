import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { CatiQcAcListService } from '@/services/cati-qc-ac-list.service';
import { ICatiQcAcListItem } from '@/interfaces/cati-qc-ac-list.interfaces';

const catiQcAcListService = new CatiQcAcListService();

/**
 * @swagger
 * /api/cati/qc/ac-list:
 *   get:
 *     summary: Get CATI QC AC list with statistics
 *     description: |
 *       Retrieves a list of Assembly Constituencies (AC) with QC statistics from the CATI survey calling interview data.
 *       
 *       **Database Tables Used:**
 *       - `cati_survey_calling_interview`: Main table for CATI survey interview data
 *       - `call_reports`: Call records table (only surveys with call records are included)
 *       - `survey_master_ac`: Master table for AC information
 *       
 *       **Statistics Included:**
 *       - Total interviews per AC (only those with call records)
 *       - Total assigned interviews (qc_teleform_user_id > 0)
 *       - Total not assigned interviews (qc_teleform_user_id = 0 or NULL)
 *       - Total pass (qc_status = 1)
 *       - Total fail (qc_status = 2)
 *       - Total pending (qc_status = 3)
 *       
 *       **Filter Criteria:**
 *       - Only includes surveys where `callid` exists in `call_reports` table
 *       - Ensures all statistics are based on surveys with actual call records
 *       
 *       **Use Cases:**
 *       - View AC-wise QC assignment statistics
 *       - Monitor QC progress by AC
 *       - Track assignment coverage
 *       - Analyze QC pass/fail rates by AC
 *     tags: [CATI QC Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *         description: Filter by specific AC code
 *         example: 105
 *     responses:
 *       200:
 *         description: AC list retrieved successfully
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
 *                       ac_code:
 *                         type: number
 *                         description: Assembly Constituency code
 *                         example: 105
 *                       ac_name:
 *                         type: string
 *                         description: AC name
 *                         example: "Sample AC"
 *                       total_interviews:
 *                         type: number
 *                         description: Total number of interviews
 *                         example: 500
 *                       total_assigned:
 *                         type: number
 *                         description: Number of assigned interviews (qc_teleform_user_id > 0)
 *                         example: 300
 *                       total_not_assigned:
 *                         type: number
 *                         description: Number of not assigned interviews (qc_teleform_user_id = 0 or NULL)
 *                         example: 200
 *                       total_pass:
 *                         type: number
 *                         description: Number of passed QC (qc_status = 1)
 *                         example: 150
 *                       total_fail:
 *                         type: number
 *                         description: Number of failed QC (qc_status = 2)
 *                         example: 50
 *                       total_pending:
 *                         type: number
 *                         description: Number of pending QC (qc_status = 3)
 *                         example: 100
 *                 message:
 *                   type: string
 *                   example: "AC list retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getCatiQcAcList = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching CATI QC AC list', { userId: req.user?.id });

    // Extract query parameters as filters
    const filters = {
      ac_code: req.query.ac_code ? Number(req.query.ac_code) : undefined,
    };

    const acList: ICatiQcAcListItem[] = await catiQcAcListService.getAcList(filters);

    logger.info('CATI QC AC list retrieved successfully', { 
      userId: req.user?.id,
      totalACs: acList.length,
      filters 
    });

    return ResponseHelper.success(res, acList, 'AC list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching CATI QC AC list:', { error, userId: req.user?.id });
    next(error);
  }
};

