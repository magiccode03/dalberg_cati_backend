import { TelecallerPerformanceRepository } from '@/repositories/telecaller-performance.repository';
import {
  ITelecallerPerformanceMetrics,
  IDaywisePerformanceMetrics,
  ITelecallerPerformanceFilters
} from '@/interfaces/telecaller-performance.interfaces';
import { logger } from '@/utils/logger';

export class TelecallerPerformanceService {
  private repository: TelecallerPerformanceRepository;

  constructor() {
    this.repository = new TelecallerPerformanceRepository();
  }

  /**
   * Get overall performance metrics
   * @param filters - Optional filters for teleform_user_id, ac_code, date range
   * @returns Overall performance metrics
   */
  async getOverallPerformance(filters: ITelecallerPerformanceFilters = {}): Promise<ITelecallerPerformanceMetrics> {
    try {
      logger.info('Getting overall telecaller performance metrics', { filters });

      const metrics = await this.repository.getOverallPerformance(filters);

      logger.info('Overall performance metrics retrieved successfully', {
        total_callers: metrics.total_callers,
        successful_interview: metrics.successful_interview,
        number_of_dials: metrics.number_of_dials
      });

      return metrics;
    } catch (error) {
      logger.error('Error getting overall performance metrics', { filters, error });
      throw error;
    }
  }

  /**
   * Get day-wise performance metrics
   * @param filters - Optional filters for teleform_user_id, ac_code, days
   * @returns Array of day-wise performance metrics
   */
  async getDaywisePerformance(filters: ITelecallerPerformanceFilters = {}): Promise<IDaywisePerformanceMetrics[]> {
    try {
      logger.info('Getting day-wise telecaller performance metrics', { filters });

      const daywiseMetrics = await this.repository.getDaywisePerformance(filters);

      logger.info('Day-wise performance metrics retrieved successfully', {
        days: daywiseMetrics.length
      });

      return daywiseMetrics;
    } catch (error) {
      logger.error('Error getting day-wise performance metrics', { filters, error });
      throw error;
    }
  }
}

