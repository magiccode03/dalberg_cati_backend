import { EnumeratorsRepository } from '@/repositories/capi/enumerators.repository';
import { IEnumeratorListResponse } from '@/interfaces/capi/enumerators.interfaces';
import { logger } from '@/utils/logger';

/**
 * Service for CAPI Enumerators operations
 */
export class EnumeratorsService {
  private enumeratorsRepository: EnumeratorsRepository;

  constructor() {
    this.enumeratorsRepository = new EnumeratorsRepository();
  }

  /**
   * Get list of enumerators (distinct user_ids from interview table)
   * @param limit Optional limit for the number of results
   * @returns Enumerator list response
   */
  async getEnumeratorList(limit?: number): Promise<IEnumeratorListResponse> {
    try {
      logger.info('EnumeratorsService: Getting enumerator list', { limit });

      const enumerators = await this.enumeratorsRepository.getEnumeratorList(limit);

      logger.info('EnumeratorsService: Enumerator list retrieved successfully', {
        totalCount: enumerators.length
      });

      return {
        enumerators,
        total_count: enumerators.length
      };
    } catch (error) {
      logger.error('EnumeratorsService: Failed to get enumerator list', error);
      throw error;
    }
  }
}

