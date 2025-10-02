import {
  IAssignedAcReportService,
  IAssignedAcReportResponse,
  IAssignedAcReportFilters
} from '@/interfaces/dataquality/assigned-ac-report.interfaces';
import { AssignedAcReportRepository } from '@/repositories/dataquality/assigned-ac-report.repository';
import { logger } from '@/utils/logger';

export class AssignedAcReportService implements IAssignedAcReportService {
  private assignedAcReportRepository: AssignedAcReportRepository;

  constructor() {
    this.assignedAcReportRepository = new AssignedAcReportRepository();
  }

  async getAssignedAcReport(filters: IAssignedAcReportFilters): Promise<IAssignedAcReportResponse> {
    try {
      logger.info('AssignedAcReportService: Getting assigned AC report', { filters });

      const result = await this.assignedAcReportRepository.getAssignedAcReport(filters);

      logger.info('AssignedAcReportService: Successfully retrieved assigned AC report', {
        total_records: result.data.length
      });

      return result;
    } catch (error) {
      logger.error('Service Error in getAssignedAcReport:', error);
      throw error;
    }
  }
}
