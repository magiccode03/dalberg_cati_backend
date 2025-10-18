import { UnifiedUserStatisticsRepository } from '@/repositories/unified-user-statistics.repository';
import {
  IUnifiedUserStatisticsResponse,
  IUnifiedUserStatisticsFilters,
  IUnifiedUserStatisticsService
} from '@/interfaces/unified-user-statistics.interfaces';
import { logger } from '@/utils/logger';

export class UnifiedUserStatisticsService implements IUnifiedUserStatisticsService {
  private unifiedUserStatisticsRepository: UnifiedUserStatisticsRepository;

  constructor() {
    this.unifiedUserStatisticsRepository = new UnifiedUserStatisticsRepository();
  }

  /**
   * Get unified user statistics
   */
  async getUnifiedUserStatistics(filters: IUnifiedUserStatisticsFilters): Promise<IUnifiedUserStatisticsResponse> {
    logger.debug('Unified User Statistics Service: Getting statistics', { filters });

    try {
      const response = await this.unifiedUserStatisticsRepository.getUnifiedUserStatistics(filters);

      logger.info('Unified User Statistics Service: Statistics retrieved successfully', {
        total_users: response.data.length,
        total_count: response.pagination.total_count,
        current_page: response.pagination.current_page,
        filters
      });

      return response;
    } catch (error) {
      logger.error('Unified User Statistics Service: Error getting statistics', { filters, error });
      throw error;
    }
  }
}

