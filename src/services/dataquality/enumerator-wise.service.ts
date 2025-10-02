import {
  IEnumeratorWiseService,
  IEnumeratorWiseResponse,
  IEnumeratorWiseFilters
} from '@/interfaces/dataquality/enumerator-wise.interfaces';
import { EnumeratorWiseRepository } from '@/repositories/dataquality/enumerator-wise.repository';
import { logger } from '@/utils/logger';

export class EnumeratorWiseService implements IEnumeratorWiseService {
  private enumeratorWiseRepository: EnumeratorWiseRepository;

  constructor() {
    this.enumeratorWiseRepository = new EnumeratorWiseRepository();
  }

  async getEnumeratorWiseReport(filters: IEnumeratorWiseFilters): Promise<IEnumeratorWiseResponse> {
    try {
      logger.info('EnumeratorWiseService: Getting enumerator wise report information', { filters });

      const result = await this.enumeratorWiseRepository.getEnumeratorWiseReport(filters);

      logger.info('EnumeratorWiseService: Successfully retrieved enumerator wise report', {
        total_records: result.data.length,
        pagination: result.pagination
      });

      return result;
    } catch (error) {
      logger.error('Service Error in getEnumeratorWiseReport:', error);
      throw error;
    }
  }
}
