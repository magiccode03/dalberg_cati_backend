import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { CatiQcUserStatisticsService } from '@/services/cati-qc-user-statistics.service';
import { ICatiQcUserStatistics } from '@/interfaces/cati-qc-user-statistics.interfaces';

const catiQcUserStatisticsService = new CatiQcUserStatisticsService();

/**
 * @swagger
 * /api/cati/qc/teleform-user/{teleformUserId}/statistics:
 *   get:
 *     summary: Get QC user statistics
 *     description: |
 *       Retrieves comprehensive statistics for a specific QC user, including overall metrics and AC-wise breakdown.
 *       
 *       **Database Tables Used:**
 *       - `cati_survey_calling_interview`: Main table for CATI survey interview data
 *       - `survey_master_ac`: Master table for AC information
 *       
 *       **Statistics Included:**
 *       - Overall statistics (total assigned, pass, fail, pending)
 *       - AC-wise breakdown with same metrics
 *       
 *       **QC Status Definitions:**
 *       - Pass: `qc_status = 1` AND `consent = 1` AND `thanks_future > 0` AND `status = 2`
 *       - Fail: `qc_status = 2`
 *       - Pending: `qc_status = 3`
 *       
 *       **Use Cases:**
 *       - View QC user performance metrics
 *       - Track QC progress by AC
 *       - Monitor pass/fail rates
 *       - Analyze workload distribution
 *     tags: [CATI QC Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teleformUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID (teleform_user_id)
 *         example: 1024
 *     responses:
 *       200:
 *         description: QC user statistics retrieved successfully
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
 *                     teleform_user_id:
 *                       type: number
 *                       description: QC user ID
 *                       example: 1024
 *                     total_assigned:
 *                       type: number
 *                       description: Total number of assigned interviews
 *                       example: 150
 *                     total_pass:
 *                       type: number
 *                       description: Total number of passed interviews
 *                       example: 75
 *                     total_fail:
 *                       type: number
 *                       description: Total number of failed interviews
 *                       example: 25
 *                     total_pending:
 *                       type: number
 *                       description: Total number of pending interviews
 *                       example: 50
 *                     ac_wise_statistics:
 *                       type: array
 *                       description: AC-wise breakdown of statistics
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: number
 *                             example: 12
 *                           ac_name:
 *                             type: string
 *                             example: "Alipurduars"
 *                           total_assigned:
 *                             type: number
 *                             example: 50
 *                           total_pass:
 *                             type: number
 *                             example: 25
 *                           total_fail:
 *                             type: number
 *                             example: 10
 *                           total_pending:
 *                             type: number
 *                             example: 15
 *                 message:
 *                   type: string
 *                   example: "QC user statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid teleform user ID
 *       404:
 *         description: QC user not found or no data
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQcUserStatistics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const teleformUserId = parseInt(req.params.teleformUserId, 10);
    
    // Validate teleform user ID
    if (!teleformUserId || teleformUserId <= 0) {
      return ResponseHelper.badRequest(res, 'Invalid teleform user ID');
    }

    logger.info('Fetching CATI QC user statistics', { teleformUserId, userId: req.user?.id });

    const statistics: ICatiQcUserStatistics = await catiQcUserStatisticsService.getQcUserStatistics(teleformUserId);

    logger.info('CATI QC user statistics retrieved successfully', { 
      teleformUserId,
      userId: req.user?.id,
      total_assigned: statistics.total_assigned,
      ac_count: statistics.ac_wise_statistics.length
    });

    return ResponseHelper.success(res, statistics, 'QC user statistics retrieved successfully');
  } catch (error) {
    logger.error('Error fetching CATI QC user statistics:', { error, userId: req.user?.id });
    next(error);
  }
};

