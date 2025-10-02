import { Request, Response } from 'express';
import { AcWiseReportService } from '@/services/dataquality/ac-wise-report.service';
import { AcWiseReportDto } from '@/dto/dataquality/ac-wise-report.dto';
import { IAcWiseReportFilters } from '@/interfaces/dataquality/ac-wise-report.interfaces';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';

/**
 * @swagger
 * tags:
 *   name: AC Wise Report
 *   description: AC wise report and statistics APIs
 *
 * /api/report/acwisereport:
 *   get:
 *     summary: Get AC wise report and statistics
 *     description: Retrieve comprehensive statistics for Assembly Constituencies (ACs) including sample targets, QC assignments, completion status, and interview statistics. This endpoint shows detailed AC-wise progress including total sample, QC allocations, completed interviews, accepted interviews, rejected interviews, and under QC status.
 *     tags: [AC Wise Report]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: _
 *         schema:
 *           type: string
 *         description: Placeholder parameter as this endpoint does not accept any URL parameters.
 *         example: "ignore"
 *     responses:
 *       200:
 *         description: AC wise report retrieved successfully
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
 *                           ac_code:
 *                             type: integer
 *                             description: Assembly Constituency code
 *                             example: 123
 *                           ac_name:
 *                             type: string
 *                             description: Assembly Constituency name
 *                             example: "Sample AC"
 *                           district_code:
 *                             type: integer
 *                             description: District code
 *                             example: 456
 *                           district_name:
 *                             type: string
 *                             description: District name
 *                             example: "Sample District"
 *                           pc_code:
 *                             type: integer
 *                             description: Parliamentary Constituency code
 *                             example: 789
 *                           pc_name:
 *                             type: string
 *                             description: Parliamentary Constituency name
 *                             example: "Sample PC"
 *                           agency_id:
 *                             type: integer
 *                             description: Agency ID
 *                             example: 1
 *                           agency:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: integer
 *                                 description: Agency ID
 *                                 example: 1
 *                               agency_name:
 *                                 type: string
 *                                 description: Agency name
 *                                 example: "Sample Agency"
 *                           acsample:
 *                             type: integer
 *                             description: Target sample size for AC
 *                             example: 190
 *                           QcCount:
 *                             type: integer
 *                             description: Total QC assignments made
 *                             example: 150
 *                           complete:
 *                             type: integer
 *                             description: Completed interviews count (status = 60)
 *                             example: 120
 *                           achieved:
 *                             type: integer
 *                             description: Accepted interviews count (audio_qc_status = 1)
 *                             example: 100
 *                           reject:
 *                             type: integer
 *                             description: Rejected interviews count (audio_qc_status = 2)
 *                             example: 20
 *                           underqc:
 *                             type: integer
 *                             description: Interviews currently under QC (status = 40)
 *                             example: 30
 *                           checker:
 *                             type: string
 *                             description: Comma-separated QC user IDs assigned
 *                             example: "101, 102, 103"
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
 *                           example: 50
 *                         pageCount:
 *                           type: integer
 *                           example: 3
 *                 message:
 *                   type: string
 *                   example: "AC wise report retrieved successfully"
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
export const getAcWiseReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id || 'unknown';
    logger.info('AcWiseReportController: Fetching AC wise report', { userId, query: req.query });

    // No filters needed as per user request
    const filters: IAcWiseReportFilters = {};

    const acWiseReportService = new AcWiseReportService();
    const result = await acWiseReportService.getAcWiseReport(filters);

    logger.info('AcWiseReportController: Successfully retrieved AC wise report', {
      userId,
      total_records: result.data.length,
      pagination: result.pagination
    });

    ResponseHelper.success(res, result, 'AC wise report retrieved successfully');
  } catch (error) {
    logger.error('AcWiseReportController: Error fetching AC wise report:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: (req as any).user?.id || 'unknown'
    });
    ResponseHelper.internalError(res, 'Failed to retrieve AC wise report');
  }
};
