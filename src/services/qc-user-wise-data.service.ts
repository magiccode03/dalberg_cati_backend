import { QcUserWiseDataRepository } from '@/repositories/qc-user-wise-data.repository';
import {
  IQcUserWiseDataItem,
  IQcUserWiseDataFilters,
  IQcUserWiseDataService,
  IQcUserWiseDataResponse
} from '@/interfaces/qc-user-wise-data.interfaces';
import { logger } from '@/utils/logger';

export class QcUserWiseDataService implements IQcUserWiseDataService {
  private qcUserWiseDataRepository: QcUserWiseDataRepository;

  constructor() {
    this.qcUserWiseDataRepository = new QcUserWiseDataRepository();
  }

  /**
   * Get QC user wise data
   */
  async getQcUserWiseData(filters: IQcUserWiseDataFilters): Promise<IQcUserWiseDataResponse> {
    logger.debug('QC User Wise Data Service: Getting QC user wise data', { filters });

    try {
      const response = await this.qcUserWiseDataRepository.getQcUserWiseData(filters);

      logger.info('QC User Wise Data Service: Data retrieved successfully', {
        total_qc_users: response.data.length,
        total_count: response.pagination.total_count,
        current_page: response.pagination.current_page,
        filters
      });

      return response;
    } catch (error) {
      logger.error('QC User Wise Data Service: Error getting data', { filters, error });
      throw error;
    }
  }
}

