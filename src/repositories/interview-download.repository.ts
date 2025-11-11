/**
 * Interview Download Repository
 * Database operations for downloading interview table data
 */

import { executeAnalyticsQuery } from '@/database/analytics';
import { logger } from '@/utils/logger';

export class InterviewDownloadRepository {
  private readonly TABLE_NAME = 'interview';

  /**
   * Get all interview records for download
   * Returns all records without pagination
   */
  async getAllInterviewsForDownload(): Promise<any[]> {
    try {
      logger.info('InterviewDownloadRepository: Fetching all interview records for download');

      const query = `
        SELECT *
        FROM ${this.TABLE_NAME}
        ORDER BY server_id DESC
      `;

      const results = await executeAnalyticsQuery<any>(query);

      logger.info(`InterviewDownloadRepository: Successfully fetched ${results.length} interview records`);
      return results;
    } catch (error) {
      logger.error('InterviewDownloadRepository: Error fetching all interview records', { error });
      throw error;
    }
  }
}

