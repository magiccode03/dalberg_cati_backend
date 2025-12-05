import { TelecallerMetricsRepository } from '@/repositories/telecaller-metrics.repository';
import {
  ITelecallerMetrics,
  ITelecallerMetricsFilters,
  ITelecallerMetricsService
} from '@/interfaces/telecaller-metrics.interfaces';
import { logger } from '@/utils/logger';

export class TelecallerMetricsService implements ITelecallerMetricsService {
  private repository: TelecallerMetricsRepository;

  constructor(repository?: TelecallerMetricsRepository) {
    this.repository = repository || new TelecallerMetricsRepository();
  }

  /**
   * Get telecaller metrics with validation
   */
  async getTelecallerMetrics(filters: ITelecallerMetricsFilters, groupId?: number | null): Promise<ITelecallerMetrics> {
    logger.debug('Service: Getting telecaller metrics', { filters, groupId });

    try {
      // Validate date range
      if (filters.date_from && filters.date_to) {
        const fromDate = new Date(filters.date_from);
        const toDate = new Date(filters.date_to);
        
        if (fromDate > toDate) {
          throw new Error('date_from cannot be greater than date_to');
        }
      }

      const metrics = await this.repository.getTelecallerMetrics(filters, groupId);
      
      logger.debug('Service: Telecaller metrics retrieved', { 
        total_callers: metrics.caller_performance.total_callers 
      });
      
      return metrics;
    } catch (error) {
      logger.error('Service: Error getting telecaller metrics', { filters, groupId, error });
      throw error;
    }
  }
}

