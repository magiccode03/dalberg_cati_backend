/**
 * CATI File Download Service
 * Service layer for CATI interview file download operations
 */

import * as fs from 'fs';
import * as path from 'path';
import { logger } from '@/utils/logger';
import { ICatiFileInfo } from '@/interfaces/cati-file-download.interfaces';

export class CatiFileDownloadService {
  private readonly DOWNLOAD_DIR = path.join(process.cwd(), 'downloads', 'cati');

  constructor() {
    this.ensureDownloadDirectory();
  }

  /**
   * Ensure download directory exists
   */
  private ensureDownloadDirectory(): void {
    if (!fs.existsSync(this.DOWNLOAD_DIR)) {
      fs.mkdirSync(this.DOWNLOAD_DIR, { recursive: true });
      logger.info('Created CATI download directory', { path: this.DOWNLOAD_DIR });
    }
  }

  /**
   * Get a specific file by filename
   */
  async getFileByName(filename: string): Promise<ICatiFileInfo> {
    try {
      logger.info('CatiFileDownloadService: Fetching file by name', { filename });

      const filePath = path.join(this.DOWNLOAD_DIR, filename);

      // Validate filename to prevent directory traversal attacks
      if (!filePath.startsWith(this.DOWNLOAD_DIR)) {
        throw new Error('Invalid file path');
      }

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        logger.warn('CatiFileDownloadService: File not found', { filename, filePath });
        throw new Error(`File not found: ${filename}`);
      }

      // Check if it's a file (not a directory)
      const stats = fs.statSync(filePath);
      if (stats.isDirectory()) {
        throw new Error('Path is a directory, not a file');
      }

      const sizeInBytes = stats.size;
      const sizeInMB = parseFloat((sizeInBytes / (1024 * 1024)).toFixed(2));

      const fileInfo: ICatiFileInfo = {
        filename,
        filepath: filePath,
        size: sizeInBytes,
        sizeInMB,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
        isDirectory: false
      };

      logger.info('CatiFileDownloadService: Successfully retrieved file info', {
        filename,
        size: sizeInBytes
      });

      return fileInfo;
    } catch (error: any) {
      logger.error('CatiFileDownloadService: Error fetching file', { filename, error });
      throw error;
    }
  }

  /**
   * Download file - returns file stream for response
   */
  async downloadFile(filename: string): Promise<{ filepath: string; filename: string; size: number }> {
    try {
      logger.info('CatiFileDownloadService: Preparing file for download', { filename });

      const fileInfo = await this.getFileByName(filename);

      logger.info('CatiFileDownloadService: File ready for download', {
        filename,
        size: fileInfo.size
      });

      return {
        filepath: fileInfo.filepath,
        filename: fileInfo.filename,
        size: fileInfo.size
      };
    } catch (error: any) {
      logger.error('CatiFileDownloadService: Error preparing file for download', {
        filename,
        error
      });
      throw error;
    }
  }

  /**
   * Get file stream for download
   */
  getFileStream(filepath: string): fs.ReadStream {
    try {
      if (!filepath.startsWith(this.DOWNLOAD_DIR)) {
        throw new Error('Invalid file path');
      }

      if (!fs.existsSync(filepath)) {
        throw new Error('File not found');
      }

      return fs.createReadStream(filepath);
    } catch (error: any) {
      logger.error('CatiFileDownloadService: Error creating file stream', { filepath, error });
      throw error;
    }
  }
}
