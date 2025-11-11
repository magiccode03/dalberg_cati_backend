/**
 * Interview Download Service
 * Service layer for downloading interview table data
 */

import { InterviewDownloadRepository } from '@/repositories/interview-download.repository';
import { logger } from '@/utils/logger';
import * as fs from 'fs';
import * as path from 'path';
import { createObjectCsvStringifier } from 'csv-writer';

export class InterviewDownloadService {
  private repository: InterviewDownloadRepository;
  private readonly DOWNLOADS_DIR = path.join(process.cwd(), 'downloads');

  constructor() {
    this.repository = new InterviewDownloadRepository();
    this.ensureDownloadsDirectory();
  }

  /**
   * Ensure downloads directory exists
   */
  private ensureDownloadsDirectory(): void {
    if (!fs.existsSync(this.DOWNLOADS_DIR)) {
      fs.mkdirSync(this.DOWNLOADS_DIR, { recursive: true });
      logger.info('Created downloads directory', { path: this.DOWNLOADS_DIR });
    }
  }

  /**
   * Generate CSV content from interview data
   */
  private generateCSVContent(interviews: any[]): string {
    if (interviews.length === 0) {
      return '';
    }

    // Get all unique keys from all records
    const allKeys = new Set<string>();
    interviews.forEach(interview => {
      Object.keys(interview).forEach(key => allKeys.add(key));
    });

    const headers = Array.from(allKeys);

    // Create CSV stringifier
    const csvStringifier = createObjectCsvStringifier({
      header: headers.map(key => ({ id: key, title: key }))
    });

    // Generate CSV content
    const header = csvStringifier.getHeaderString();
    const records = csvStringifier.stringifyRecords(interviews);

    return `${header}${records}`;
  }

  /**
   * Download interview table as CSV file
   * Returns file path and record count
   */
  async downloadInterviewTable(): Promise<{ filePath: string; recordCount: number; fileName: string }> {
    try {
      logger.info('InterviewDownloadService: Starting interview table download');

      // Fetch all interview records
      const interviews = await this.repository.getAllInterviewsForDownload();

      if (interviews.length === 0) {
        logger.warn('InterviewDownloadService: No interview records found');
        throw new Error('No interview records found');
      }

      // Generate CSV content
      const csvContent = this.generateCSVContent(interviews);

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
                       new Date().toISOString().replace(/[:.]/g, '-').split('T')[1].split('.')[0];
      const fileName = `interview_table_${timestamp}.csv`;
      const filePath = path.join(this.DOWNLOADS_DIR, fileName);

      // Write CSV file
      fs.writeFileSync(filePath, csvContent, 'utf8');

      logger.info('InterviewDownloadService: Successfully downloaded interview table', {
        filePath,
        fileName,
        recordCount: interviews.length
      });

      return {
        filePath,
        fileName,
        recordCount: interviews.length
      };
    } catch (error) {
      logger.error('InterviewDownloadService: Error downloading interview table', { error });
      throw error;
    }
  }

  /**
   * Get CSV content as string (for direct download via API)
   */
  async getInterviewTableCSV(): Promise<{ csvContent: string; recordCount: number }> {
    try {
      logger.info('InterviewDownloadService: Generating interview table CSV content');

      // Fetch all interview records
      const interviews = await this.repository.getAllInterviewsForDownload();

      if (interviews.length === 0) {
        logger.warn('InterviewDownloadService: No interview records found');
        return { csvContent: '', recordCount: 0 };
      }

      // Generate CSV content
      const csvContent = this.generateCSVContent(interviews);

      logger.info('InterviewDownloadService: Successfully generated CSV content', {
        recordCount: interviews.length
      });

      return {
        csvContent,
        recordCount: interviews.length
      };
    } catch (error) {
      logger.error('InterviewDownloadService: Error generating CSV content', { error });
      throw error;
    }
  }
}

