import { CatiAcQcStatisticsRepository } from '@/repositories/cati-ac-qc-statistics.repository';
import { logger } from '@/utils/logger';
import { ICatiAcQcStatisticsFilters, ICatiAcQcStatisticsResponse } from '@/interfaces/cati-ac-qc-statistics.interfaces';

export class CatiAcQcStatisticsService {
  private catiAcQcStatisticsRepository: CatiAcQcStatisticsRepository;

  constructor() {
    this.catiAcQcStatisticsRepository = new CatiAcQcStatisticsRepository();
  }

  /**
   * Get CATI AC QC statistics
   */
  async getCatiAcQcStatistics(filters: ICatiAcQcStatisticsFilters): Promise<ICatiAcQcStatisticsResponse> {
    try {
      logger.info('CatiAcQcStatisticsService: Getting AC QC statistics', { filters });

      const response = await this.catiAcQcStatisticsRepository.getCatiAcQcStatistics(filters);

      logger.info('CatiAcQcStatisticsService: Data retrieved successfully', {
        totalCount: response.pagination.total_count,
        dataCount: response.data.length,
        currentPage: response.pagination.current_page
      });

      return response;
    } catch (error) {
      logger.error('CatiAcQcStatisticsService: Error getting AC QC statistics', { error });
      throw error;
    }
  }
}
