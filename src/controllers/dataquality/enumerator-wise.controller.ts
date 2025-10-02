import { Request, Response } from 'express';
import { EnumeratorWiseService } from '@/services/dataquality/enumerator-wise.service';
import { EnumeratorWiseDto } from '@/dto/dataquality/enumerator-wise.dto';
import { IEnumeratorWiseFilters } from '@/interfaces/dataquality/enumerator-wise.interfaces';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';

/**
 * @swagger
 * tags:
 *   name: Enumerator Wise Report
 *   description: Enumerator wise report and statistics APIs
 *
 * /api/report/enumerator-wise:
 *   get:
 *     summary: Get enumerator wise report and statistics
 *     description: Retrieve comprehensive daily progress statistics for field enumerators. This endpoint shows detailed interview statistics including total interviews, valid interviews, rejected interviews, QC assignments, and progress status for each enumerator on specific dates.
 *     tags: [Enumerator Wise Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *         description: Filter by Enumerator ID
 *         example: "123"
 *       - in: query
 *         name: interview_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by Interview Date
 *         example: "2024-01-15"
 *       - in: query
 *         name: device_id
 *         schema:
 *           type: string
 *         description: Filter by Device ID
 *         example: "ABC123"
 *       - in: query
 *         name: progress_phase
 *         schema:
 *           type: integer
 *           enum: [0, 1, 2]
 *         description: Filter by Progress Status (0=GPS Check Pending, 1=Audio/Tele QC Pending, 2=QC Completed)
 *         example: 1
 *       - in: query
 *         name: tele_qc_id
 *         schema:
 *           type: string
 *         description: Filter by QC ID
 *         example: "456"
 *     responses:
 *       200:
 *         description: Enumerator wise report retrieved successfully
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
 *                           id:
 *                             type: integer
 *                             description: Record ID
 *                             example: 1
 *                           user_id:
 *                             type: integer
 *                             description: Enumerator ID
 *                             example: 123
 *                           interview_date:
 *                             type: string
 *                             format: date
 *                             description: Date of interview
 *                             example: "2024-01-15"
 *                           device_id:
 *                             type: string
 *                             description: Device identifier
 *                             example: "ABC123"
 *                           interviewerids:
 *                             type: string
 *                             description: Comma-separated list of interviewer IDs
 *                             example: "101,102,103"
 *                           total_interview:
 *                             type: integer
 *                             description: Total number of interviews conducted
 *                             example: 25
 *                           total_interview_without_phone:
 *                             type: integer
 *                             description: Total interviews without phone numbers
 *                             example: 5
 *                           valid_interview:
 *                             type: integer
 *                             description: Number of valid interviews
 *                             example: 20
 *                           invalid_interview:
 *                             type: integer
 *                             description: Number of invalid interviews
 *                             example: 2
 *                           reject_interview:
 *                             type: integer
 *                             description: Number of rejected interviews
 *                             example: 3
 *                           reject_interview_system:
 *                             type: integer
 *                             description: Number of system-rejected interviews
 *                             example: 1
 *                           underqc_interview:
 *                             type: integer
 *                             description: Number of interviews currently under QC
 *                             example: 2
 *                           progress_phase:
 *                             type: integer
 *                             description: Progress phase code
 *                             example: 1
 *                           progressphase:
 *                             type: string
 *                             description: Progress phase status description
 *                             example: "Audio/Tele QC Pending"
 *                           teleqcstatus:
 *                             type: string
 *                             description: Tele QC status
 *                             example: "Tele QC Pending"
 *                           audioqcstatus:
 *                             type: string
 *                             description: Audio QC status
 *                             example: "Audio QC Pending"
 *                           qcuser:
 *                             type: object
 *                             properties:
 *                               qc_id:
 *                                 type: integer
 *                                 description: QC user ID
 *                                 example: 456
 *                               name:
 *                                 type: string
 *                                 description: QC user name
 *                                 example: "John Doe"
 *                               qcnameandid:
 *                                 type: string
 *                                 description: QC user name and ID combined
 *                                 example: "John Doe (456)"
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         pageSize:
 *                           type: integer
 *                           example: 20
 *                         totalCount:
 *                           type: integer
 *                           example: 150
 *                         pageCount:
 *                           type: integer
 *                           example: 8
 *                 message:
 *                   type: string
 *                   example: "Enumerator wise report retrieved successfully"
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
export const getEnumeratorWiseReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id || 'unknown';
    logger.info('EnumeratorWiseController: Fetching enumerator wise report', { userId, query: req.query });

    // Extract filters from query parameters
    const filters: IEnumeratorWiseFilters = {
      user_id: req.query.user_id as string,
      interview_date: req.query.interview_date as string,
      device_id: req.query.device_id as string,
      progress_phase: req.query.progress_phase !== undefined ? parseInt(req.query.progress_phase as string) : undefined,
      tele_qc_id: req.query.tele_qc_id as string
    };

    const enumeratorWiseService = new EnumeratorWiseService();
    const result = await enumeratorWiseService.getEnumeratorWiseReport(filters);

    logger.info('EnumeratorWiseController: Successfully retrieved enumerator wise report', {
      userId,
      total_records: result.data.length,
      pagination: result.pagination
    });

    ResponseHelper.success(res, result, 'Enumerator wise report retrieved successfully');
  } catch (error) {
    logger.error('EnumeratorWiseController: Error fetching enumerator wise report:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: (req as any).user?.id || 'unknown'
    });
    ResponseHelper.internalError(res, 'Failed to retrieve enumerator wise report');
  }
};
