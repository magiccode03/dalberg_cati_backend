import { executeAnalyticsQuery } from '@/database/analytics';
import { logger } from '@/utils/logger';
import { BaseRepository } from '@/repositories/base.repository';

/**
 * Repository for CAPI Enumerators operations
 */
export class EnumeratorsRepository extends BaseRepository {
  private readonly INTERVIEW_TABLE = 'interview';

  /**
   * Get distinct enumerator user IDs from interview table
   * @param limit Optional limit for the number of results
   * @returns Array of distinct user_id values
   */
  async getEnumeratorList(limit?: number): Promise<number[]> {
    try {
      this.logInfo('getEnumeratorList', 'Fetching distinct enumerator user IDs', { limit });

      let query = `
        SELECT DISTINCT user_id
        FROM ${this.INTERVIEW_TABLE}
        WHERE user_id IS NOT NULL
        AND user_id != 0
        ORDER BY user_id ASC
      `;

      const queryParams: any[] = [];

      if (limit && limit > 0) {
        const limitInt = Math.floor(Math.max(1, limit));
        query += ` LIMIT ${limitInt}`;
      }

      const results = await executeAnalyticsQuery<{ user_id: number }>(query, queryParams);

      const userIds = results
        .map(row => row.user_id)
        .filter((id): id is number => id !== null && id !== undefined && !isNaN(id))
        .sort((a, b) => a - b);

      this.logInfo('getEnumeratorList', 'Enumerator list fetched successfully', {
        count: userIds.length
      });

      return userIds;
    } catch (error) {
      this.logError('getEnumeratorList', error, { limit });
      throw error;
    }
  }
}

