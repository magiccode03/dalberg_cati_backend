/**
 * CATI File Download Controller
 * Handles HTTP requests for CATI interview file downloads
 */

import { Request, Response, NextFunction } from 'express';
import { CatiFileDownloadService } from '@/services/cati-file-download.service';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';

export class CatiFileDownloadController {
  private service: CatiFileDownloadService;

  constructor() {
    this.service = new CatiFileDownloadService();
  }

  /**
   * Download a specific file
   * GET /api/cati/interview/:filename
   */
  public downloadFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { filename } = req.params;

      logger.info('CatiFileDownloadController: Download file request received', { filename });

      const fileInfo = await this.service.downloadFile(filename);

      // Get file stream
      const fileStream = this.service.getFileStream(fileInfo.filepath);

      // Set response headers
      const contentType = filename.endsWith('.zip')
        ? 'application/zip'
        : 'text/csv';

      res.setHeader('Content-Type', contentType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${fileInfo.filename}"`
      );
      res.setHeader('Content-Length', fileInfo.size);
      res.setHeader('Cache-Control', 'no-cache');

      // Handle stream errors
      fileStream.on('error', (error: any) => {
        logger.error('CatiFileDownloadController: File stream error', { filename, error });
        if (!res.headersSent) {
          return ResponseHelper.error(res, 'Failed to download file', 500);
        }
      });

      // Pipe file to response
      fileStream.pipe(res);

      logger.info('CatiFileDownloadController: File download started', {
        filename,
        size: fileInfo.size
      });
    } catch (error: any) {
      logger.error('CatiFileDownloadController: Error downloading file', { error });
      return ResponseHelper.error(
        res,
        error.message || 'Failed to download file',
        error.message?.includes('not found') ? 404 : 500
      );
    }
  };
}
