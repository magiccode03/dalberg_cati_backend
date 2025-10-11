import { TelecallerWiseDataRepository } from '@/repositories/telecaller-wise-data.repository';
import {
  ITelecallerWiseDataFilters,
  ITelecallerWiseDataResponse
} from '@/interfaces/cati.interfaces';
import { logger } from '@/utils/logger';

export class TelecallerWiseDataService {
  private repository: TelecallerWiseDataRepository;

  constructor() {
    this.repository = new TelecallerWiseDataRepository();
  }

  /**
   * Get telecaller-wise performance data
   * @param filters - Optional filters for ac_code, teleform_user_id, date range, pagination
   * @returns Telecaller-wise performance metrics with pagination
   */
  async getTelecallerWiseData(filters: ITelecallerWiseDataFilters = {}): Promise<ITelecallerWiseDataResponse> {
    try {
      logger.info('Getting telecaller-wise performance data', { filters });

      const response = await this.repository.getTelecallerWiseData(filters);

      logger.info('Telecaller-wise data retrieved successfully', {
        count: response.data.length,
        total: response.pagination.total,
        page: response.pagination.page
      });

      return response;
    } catch (error) {
      logger.error('Error getting telecaller-wise data', { filters, error });
      throw error;
    }
  }
}

