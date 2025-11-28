import { logger } from '@/utils/logger';
import { CatiQcUnifiedUserStatisticsRepository } from '@/repositories/cati-qc-unified-user-statistics.repository';
import {
  ICatiQcUnifiedUserStatisticsFilters,
  ICatiQcUnifiedUserStatisticsResponse,
  ICatiQcUnifiedUserStatisticsService,
  ICatiQcUnifiedUserStatisticsDetailsResponse,
  ICatiQcUnifiedUserStatisticsDetailsFilters
  , ICatiDataEntryUserStatisticsResponse
} from '@/interfaces/cati-qc-unified-user-statistics.interfaces';

export class CatiQcUnifiedUserStatisticsService implements ICatiQcUnifiedUserStatisticsService {
  private catiQcUnifiedUserStatisticsRepository: CatiQcUnifiedUserStatisticsRepository;

  constructor() {
    this.catiQcUnifiedUserStatisticsRepository = new CatiQcUnifiedUserStatisticsRepository();
  }

  /**
   * Get unified user statistics for CATI QC
   */
  async getCatiQcUnifiedUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<ICatiQcUnifiedUserStatisticsResponse> {
    logger.debug('CatiQcUnifiedUserStatisticsService: Getting unified user statistics', { filters });

    try {
      // Validate filters
      this.validateFilters(filters);

      const response = await this.catiQcUnifiedUserStatisticsRepository.getCatiQcUnifiedUserStatistics(filters);

      logger.info('CatiQcUnifiedUserStatisticsService: Data retrieved successfully', {
        totalUsers: response.data.length,
        totalCount: response.pagination.total_count,
        currentPage: response.pagination.current_page,
        filters
      });

      return response;
    } catch (error) {
      logger.error('CatiQcUnifiedUserStatisticsService: Error getting unified user statistics', { error, filters });
      throw error;
    }
  }

  /**
   * Get data-entry user statistics
   */
  async getCatiDataEntryUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<ICatiDataEntryUserStatisticsResponse> {
    logger.debug('CatiQcUnifiedUserStatisticsService: Getting data-entry user statistics', { filters });

    try {
      // Validate pagination filters (reuse validateFilters)
      this.validateFilters(filters);

      const response = await this.catiQcUnifiedUserStatisticsRepository.getCatiDataEntryUserStatistics(filters);

      logger.info('CatiQcUnifiedUserStatisticsService: Data-entry data retrieved successfully', {
        totalUsers: response.data.length,
        totalCount: response.pagination.total_count,
        currentPage: response.pagination.current_page,
        filters
      });

      return response;
    } catch (error) {
      logger.error('CatiQcUnifiedUserStatisticsService: Error getting data-entry user statistics', { error, filters });
      throw error;
    }
  }

  /**
   * Validate filters
   */
  private validateFilters(filters: ICatiQcUnifiedUserStatisticsFilters): void {
    // Validate date range
    if (filters.qc_complete_start_date && filters.qc_complete_end_date) {
      const startDate = new Date(filters.qc_complete_start_date);
      const endDate = new Date(filters.qc_complete_end_date);
      
      if (startDate > endDate) {
        throw new Error('QC complete start date cannot be greater than end date');
      }
    }

    // Validate pagination
    if (filters.page && filters.page < 1) {
      throw new Error('Page must be greater than 0');
    }

    if (filters.limit && filters.limit < 1) {
      throw new Error('Limit must be greater than 0');
    }

    if (filters.page_size && filters.page_size < 1) {
      throw new Error('Page size must be greater than 0');
    }
  }

  /**
   * Get detailed interview list for a specific QC user
   */
  async getCatiQcUnifiedUserStatisticsDetails(
    filters: ICatiQcUnifiedUserStatisticsDetailsFilters
  ): Promise<ICatiQcUnifiedUserStatisticsDetailsResponse> {
    logger.debug('CatiQcUnifiedUserStatisticsService: Getting unified user statistics details', { filters });

    try {
      this.validateDetailsFilters(filters);

      const response = await this.catiQcUnifiedUserStatisticsRepository.getCatiQcUnifiedUserStatisticsDetails(filters);

      logger.info('CatiQcUnifiedUserStatisticsService: Details retrieved successfully', {
        user_id: filters.user_id,
        count: response.data.length,
        page: response.pagination.current_page,
        limit: response.pagination.page_size
      });

      return response;
    } catch (error) {
      logger.error('CatiQcUnifiedUserStatisticsService: Error getting unified user statistics details', { error, filters });
      throw error;
    }
  }

  /**
   * Validate details filters
   */
  private validateDetailsFilters(filters: ICatiQcUnifiedUserStatisticsDetailsFilters): void {
    if (!filters.user_id || filters.user_id <= 0) {
      throw new Error('User ID must be a positive integer');
    }

    if (filters.page !== undefined && filters.page < 1) {
      throw new Error('Page must be greater than 0');
    }

    if (filters.limit !== undefined && filters.limit < 1) {
      throw new Error('Limit must be greater than 0');
    }
  }
}
