/**
 * QC User Pending Data Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for QC User Pending Data functionality
 */

import { 
  IQCUserPendingDataService,
  IQCUserPendingDataResponse,
  IQCUserPendingDataFilters
} from '@/interfaces/dataquality/qc-user-pending-data.interfaces';
import { QCUserPendingDataRepository } from '@/repositories/dataquality/qc-user-pending-data.repository';
import { logger } from '@/utils/logger';

export class QCUserPendingDataService implements IQCUserPendingDataService {
  private qcUserPendingDataRepository: QCUserPendingDataRepository;

  constructor() {
    this.qcUserPendingDataRepository = new QCUserPendingDataRepository();
  }

  async getQCUserPendingData(filters: IQCUserPendingDataFilters): Promise<IQCUserPendingDataResponse> {
    try {
      logger.info('QCUserPendingDataService: Getting QC user pending data information', {
        filters: {
          // No filters needed as per MD file - endpoint returns all active QC users
        }
      });

      const result = await this.qcUserPendingDataRepository.getQCUserPendingData(filters);

      logger.info('QCUserPendingDataService: Successfully retrieved QC user pending data', {
        totalCount: result.pagination.totalCount,
        returnedCount: result.data.length,
        pagination: result.pagination
      });

      return result;
    } catch (error) {
      logger.error('Service Error in getQCUserPendingData:', error);
      throw error;
    }
  }
}
