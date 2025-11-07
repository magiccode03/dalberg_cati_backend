import {
  ICatiQcAcListItem,
  ICatiQcAcListFilters,
  ICatiQcAcListService,
  ICatiQcAcListResponse
} from '@/interfaces/cati-qc-ac-list.interfaces';
import { CatiQcAcListRepository } from '@/repositories/cati-qc-ac-list.repository';
import { logger } from '@/utils/logger';

export class CatiQcAcListService implements ICatiQcAcListService {
  private repository: CatiQcAcListRepository;

  constructor() {
    this.repository = new CatiQcAcListRepository();
  }

  /**
   * Get AC list with QC statistics
   */
  async getAcList(filters: ICatiQcAcListFilters = {}): Promise<ICatiQcAcListResponse> {
    logger.info('Getting CATI QC AC list', { filters });

    try {
      const response = await this.repository.getAcList(filters);

      logger.info('CATI QC AC list retrieved successfully', { 
        totalACs: response.data.length,
        totalCount: response.pagination.total_count,
        page: response.pagination.current_page,
        filters 
      });

      return response;
    } catch (error) {
      logger.error('Error in CATI QC AC list service', { filters, error });
      throw error;
    }
  }
}

