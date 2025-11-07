import { AcQcStatisticsRepository } from '@/repositories/ac-qc-statistics.repository';
import {
  IAcQcStatisticsResponse,
  IAcQcStatisticsFilters,
  IAcQcStatisticsService
} from '@/interfaces/ac-qc-statistics.interfaces';
import { logger } from '@/utils/logger';

export class AcQcStatisticsService implements IAcQcStatisticsService {
  private acQcStatisticsRepository: AcQcStatisticsRepository;

  constructor() {
    this.acQcStatisticsRepository = new AcQcStatisticsRepository();
  }

  /**
   * Get AC-wise QC statistics
   */
  async getAcQcStatistics(filters: IAcQcStatisticsFilters): Promise<IAcQcStatisticsResponse> {
    logger.debug('AC QC Statistics Service: Getting statistics', { filters });

    try {
      const response = await this.acQcStatisticsRepository.getAcQcStatistics(filters);

      logger.info('AC QC Statistics Service: Statistics retrieved successfully', {
        total_acs: response.data.length,
        total_count: response.pagination.total_count,
        current_page: response.pagination.current_page,
        filters
      });

      return response;
    } catch (error) {
      logger.error('AC QC Statistics Service: Error getting statistics', { filters, error });
      throw error;
    }
  }
}

