import {
  IAcWiseReportService,
  IAcWiseReportResponse,
  IAcWiseReportFilters
} from '@/interfaces/dataquality/ac-wise-report.interfaces';
import { AcWiseReportRepository } from '@/repositories/dataquality/ac-wise-report.repository';
import { logger } from '@/utils/logger';

export class AcWiseReportService implements IAcWiseReportService {
  private acWiseReportRepository: AcWiseReportRepository;

  constructor() {
    this.acWiseReportRepository = new AcWiseReportRepository();
  }

  async getAcWiseReport(filters: IAcWiseReportFilters): Promise<IAcWiseReportResponse> {
    try {
      logger.info('AcWiseReportService: Getting AC wise report information', { filters });

      const result = await this.acWiseReportRepository.getAcWiseReport(filters);

      logger.info('AcWiseReportService: Successfully retrieved AC wise report', {
        total_records: result.data.length,
        pagination: result.pagination
      });

      return result;
    } catch (error) {
      logger.error('Service Error in getAcWiseReport:', error);
      throw error;
    }
  }
}
