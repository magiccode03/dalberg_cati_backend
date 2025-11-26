import {
  ICatiQcAcListItem,
  ICatiQcAcListFilters,
  ICatiQcAcListService,
  ICatiQcAcListResponse,
  ICatiTotalQcListFilters,
  ICatiTotalQcRecordsResponse
} from '@/interfaces/cati-qc-ac-list.interfaces';
import { CatiQcAcListRepository } from '@/repositories/cati-qc-ac-list.repository';
import { logger } from '@/utils/logger';

export class CatiQcAcListService implements ICatiQcAcListService {
  private repository: CatiQcAcListRepository;

  constructor() {
    this.repository = new CatiQcAcListRepository();
  }

  /**
   * Get total record QC aggregated across all records (not AC wise)
   */
  async getTotalRecordsQc(filters: ICatiTotalQcListFilters = {}): Promise<ICatiTotalQcRecordsResponse> {
    logger.info('Getting total QC records (agg across all ACs)', { filters });
    try {
      const result = await this.repository.getTotalRecordsQc(filters);
      logger.info('Total QC records retrieved', { result });
      return result;
    } catch (error) {
      logger.error('Error in getTotalRecordsQc service', { filters, error });
      throw error;
    }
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

