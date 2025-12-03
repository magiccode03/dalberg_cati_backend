/**
 * CAPI Interview Download Controller
 * Handles HTTP requests for downloading CAPI interview table data
 */

import { Request, Response } from 'express';
import { CapiInterviewDownloadService } from '@/services/capi-interview-download.service';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/async-handler';

export class CapiInterviewDownloadController {
  private service: CapiInterviewDownloadService;

  constructor() {
    this.service = new CapiInterviewDownloadService();
  }

  /**
   * @swagger
   * /api/capi/interview/download:
   *   get:
   *     summary: Download CAPI interview data as CSV
   *     description: Downloads all CAPI interview records from wb_2025_capi database as a CSV file
   *     tags:
   *       - CAPI Interview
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
   *         description: No CAPI interview records found
   *       500:
   *         description: Internal server error
   */
  public downloadCapiInterviewTable = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    try {
      logger.info('CapiInterviewDownloadController: Download CAPI interview table request received');

      const { csvContent, recordCount } = await this.service.getCapiInterviewTableCSV();

      if (recordCount === 0) {
        return ResponseHelper.error(res, 'No CAPI interview records found', 404);
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
                       new Date().toISOString().replace(/[:.]/g, '-').split('T')[1].split('.')[0];
      const fileName = `capi_interview_${timestamp}.csv`;

      // Set response headers for CSV download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Pragma', 'no-cache');

      res.send(csvContent);

      logger.info('CapiInterviewDownloadController: CAPI interview table downloaded successfully', {
        recordCount,
        fileName
      });
    } catch (error: any) {
      logger.error('CapiInterviewDownloadController: Error downloading CAPI interview table', { error });
      return ResponseHelper.error(res, error.message || 'Failed to download CAPI interview table', 500);
    }
  });
}

