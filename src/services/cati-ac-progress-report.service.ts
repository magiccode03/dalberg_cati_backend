import { CatiAcProgressReportRepository } from '@/repositories/cati-ac-progress-report.repository';
import {
  ICatiAcProgressReport,
  ICatiAcProgressReportFilters,
  ICatiAcProgressReportPagination
} from '@/interfaces/cati-ac-progress-report.interfaces';
import { logger } from '@/utils/logger';

export class CatiAcProgressReportService {
  private repository: CatiAcProgressReportRepository;

  constructor() {
    this.repository = new CatiAcProgressReportRepository();
  }

  /**
   * Get CATI AC progress report with filters and pagination
   * @param filters - Optional filters for ac_code, ac_name, date range
   * @param pagination - Optional pagination parameters
   * @returns Object with data array and total count
   */
  async getCatiAcProgressReport(
    filters: ICatiAcProgressReportFilters = {},
    pagination?: ICatiAcProgressReportPagination
  ): Promise<{ data: ICatiAcProgressReport[]; total: number }> {
    try {
      logger.info('Getting CATI AC progress report', { filters, pagination });

      const result = await this.repository.getCatiAcProgressReport(filters, pagination);

      logger.info('CATI AC progress report retrieved successfully', {
        total_ac: result.data.length,
        total: result.total,
        total_call_attempts: result.data.reduce((sum, report) => sum + report.call_attempt, 0),
        total_call_connected: result.data.reduce((sum, report) => sum + report.call_connected, 0)
      });

      return result;
    } catch (error) {
      logger.error('Error getting CATI AC progress report', { filters, pagination, error });
      throw error;
    }
  }

  /**
   * Get all CATI AC progress report without parameters
   * @returns Array of all AC progress reports
   */
  async getAllCatiAcProgressReport(): Promise<ICatiAcProgressReport[]> {
    try {
      logger.info('Getting all CATI AC progress report');

      const progressReports = await this.repository.getAllCatiAcProgressReport();

      logger.info('All CATI AC progress report retrieved successfully', {
        total_ac: progressReports.length,
        total_call_attempts: progressReports.reduce((sum, report) => sum + report.call_attempt, 0),
        total_call_connected: progressReports.reduce((sum, report) => sum + report.call_connected, 0)
      });

      return progressReports;
    } catch (error) {
      logger.error('Error getting all CATI AC progress report', { error });
      throw error;
    }
  }
}
