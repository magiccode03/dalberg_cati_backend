import { CatiAcProgressReportRepository } from '@/repositories/cati-ac-progress-report.repository';
import {
  ICatiAcProgressReport,
  ICatiAcProgressReportFilters,
  ICatiDqmAcProgressReport
} from '@/interfaces/cati-ac-progress-report.interfaces';
import { logger } from '@/utils/logger';

export class CatiAcProgressReportService {
  private repository: CatiAcProgressReportRepository;

  constructor() {
    this.repository = new CatiAcProgressReportRepository();
  }

  /**
   * Get CATI AC progress report with filters (no pagination)
   * @param filters - Optional filters for ac_code, ac_name, date range
   * @returns Array of AC progress reports
   */
  async getCatiAcProgressReport(
    filters: ICatiAcProgressReportFilters = {}
  ): Promise<ICatiAcProgressReport[]> {
    try {
      logger.info('Getting CATI AC progress report', { filters });

      const progressReports = await this.repository.getCatiAcProgressReport(filters);

      logger.info('CATI AC progress report retrieved successfully', {
        total_ac: progressReports.length,
        total_call_attempts: progressReports.reduce((sum, report) => sum + report.call_attempt, 0),
        total_call_connected: progressReports.reduce((sum, report) => sum + report.call_connected, 0)
      });

      return progressReports;
    } catch (error) {
      logger.error('Error getting CATI AC progress report', { filters, error });
      throw error;
    }
  }

  /**
   * Get CATI Dqm AC progress report with filters (no pagination)
   * @param filters - Optional filters for ac_code, ac_name, date range
   * @returns Array of AC progress reports
   */

  async getCatiDqmAcProgressReports(
    filters: ICatiAcProgressReportFilters = {}
  ): Promise<ICatiDqmAcProgressReport> {
    try {
      logger.info('Getting CATI Dqm AC progress report', { filters });

      const progressReports = await this.repository.getCatiDqmAcProgressReport(filters);

      // logger.info('CATI Dqm AC progress report retrieved successfully', {
      //   total_ac: progressReports.length,
      //   total_call_attempts: progressReports.reduce((sum, report) => sum + report.call_attempt, 0),
      //   total_call_connected: progressReports.reduce((sum, report) => sum + report.call_connected, 0)
      // });

      return progressReports;
    } catch (error) {
      logger.error('Error getting CATI Dqm AC progress report', { filters, error });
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
