import { QcUserWiseDataRepository } from '@/repositories/qc-user-wise-data.repository';
import {
  IQcUserWiseDataItem,
  IQcUserWiseDataFilters,
  IQcUserWiseDataService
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
  async getQcUserWiseData(filters: IQcUserWiseDataFilters): Promise<IQcUserWiseDataItem[]> {
    logger.debug('QC User Wise Data Service: Getting QC user wise data', { filters });

    try {
      const data = await this.qcUserWiseDataRepository.getQcUserWiseData(filters);

      logger.info('QC User Wise Data Service: Data retrieved successfully', {
        total_qc_users: data.length,
        filters
      });

      return data;
    } catch (error) {
      logger.error('QC User Wise Data Service: Error getting data', { filters, error });
      throw error;
    }
  }
}

