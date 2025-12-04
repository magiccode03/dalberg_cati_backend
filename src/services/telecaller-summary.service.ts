import { TelecallerSummaryRepository } from '@/repositories/telecaller-summary.repository';
import {
  ITelecallerSummaryResponse,
  ITelecallerSummaryFilters,
  ITelecallerSummaryService
} from '@/interfaces/telecaller-summary.interfaces';
import { logger } from '@/utils/logger';

export class TelecallerSummaryService implements ITelecallerSummaryService {
  private repository: TelecallerSummaryRepository;

  constructor(repository?: TelecallerSummaryRepository) {
    this.repository = repository || new TelecallerSummaryRepository();
  }

  /**
   * Get telecaller summary list with validation
   */
  async getTelecallerSummary(filters: ITelecallerSummaryFilters, groupId?: number | null): Promise<ITelecallerSummaryResponse> {
    logger.debug('Service: Getting telecaller summary list', { filters, groupId });

    try {
      // Validate date range
      if (filters.date_from && filters.date_to) {
        const fromDate = new Date(filters.date_from);
        const toDate = new Date(filters.date_to);
        
        if (fromDate > toDate) {
          throw new Error('date_from cannot be greater than date_to');
        }
      }

      const summary = await this.repository.getTelecallerSummary(filters, groupId);
      
      logger.debug('Service: Telecaller summary list retrieved', { 
        count: summary.data.length,
        total: summary.pagination.total 
      });
      
      return summary;
    } catch (error) {
      logger.error('Service: Error getting telecaller summary list', { filters, error });
      throw error;
    }
  }
}

