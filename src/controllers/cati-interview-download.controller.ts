/**
 * CATI Interview Download Controller
 * Handles HTTP requests for downloading CATI interview table data
 */

import { Request, Response } from 'express';
import { CatiInterviewDownloadService } from '@/services/cati-interview-download.service';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/async-handler';

export class CatiInterviewDownloadController {
  private service: CatiInterviewDownloadService;

  constructor() {
    this.service = new CatiInterviewDownloadService();
  }

  /**
   * @swagger
   * /api/cati/interview/download:
   *   get:
   *     summary: Download CATI interview data as CSV
   *     description: Downloads all CATI interview records from wb_2025_tele database as a CSV file
   *     tags:
   *       - CATI Interview
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: CSV file download initiated
   *         content:
   *           text/csv:
   *             schema:
   *               type: string
   *               format: binary
   *       401:
   *         description: Unauthorized - Invalid or missing token
   *       404:
   *         description: No CATI interview records found
   *       500:
   *         description: Internal server error
   */
  public downloadCatiInterviewTable = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    try {
      logger.info('CatiInterviewDownloadController: Download CATI interview table request received');

      const { csvContent, recordCount } = await this.service.getCatiInterviewTableCSV();

      if (recordCount === 0) {
        return ResponseHelper.error(res, 'No CATI interview records found', 404);
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
                       new Date().toISOString().replace(/[:.]/g, '-').split('T')[1].split('.')[0];
      const fileName = `cati_interview_${timestamp}.csv`;

      // Set response headers for CSV download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Pragma', 'no-cache');

      res.send(csvContent);

      logger.info('CatiInterviewDownloadController: CATI interview table downloaded successfully', {
        recordCount,
        fileName
      });
    } catch (error: any) {
      logger.error('CatiInterviewDownloadController: Error downloading CATI interview table', { error });
      return ResponseHelper.error(res, error.message || 'Failed to download CATI interview table', 500);
    }
  });
}

