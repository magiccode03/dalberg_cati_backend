/**
 * AC-wise Pending Data Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for AC-wise Pending Data functionality
 */

import { 
  IACWisePendingDataService,
  IACWisePendingDataResponse,
  IACWisePendingDataFilters
} from '@/interfaces/dataquality/ac-wise-pending-data.interfaces';
import { ACWisePendingDataRepository } from '@/repositories/dataquality/ac-wise-pending-data.repository';
import { logger } from '@/utils/logger';

export class ACWisePendingDataService implements IACWisePendingDataService {
  private acWisePendingDataRepository: ACWisePendingDataRepository;

  constructor() {
    this.acWisePendingDataRepository = new ACWisePendingDataRepository();
  }

  async getACWisePendingData(filters: IACWisePendingDataFilters): Promise<IACWisePendingDataResponse> {
    try {
      logger.info('ACWisePendingDataService: Getting AC-wise pending data information', {
        filters: {
          // No filters needed as per MD file - endpoint returns all ACs with pending interviews
        }
      });

      const result = await this.acWisePendingDataRepository.getACWisePendingData(filters);

      logger.info('ACWisePendingDataService: Successfully retrieved AC-wise pending data', {
        totalCount: result.data.length,
        returnedCount: result.data.length
      });

      return result;
    } catch (error) {
      logger.error('Service Error in getACWisePendingData:', error);
      throw error;
    }
  }
}
