/**
 * Reports Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for reports functionality
 */

import { 
  IReportsService,
  IPerformanceReportFilters,
  IPerformanceReport
} from '@/interfaces/reports.interfaces';
import { ReportsRepository } from '@/repositories/reports.repository';
import { BaseService } from './base.service';

export class ReportsService extends BaseService implements IReportsService {
  private reportsRepository: ReportsRepository;

  constructor() {
    super();
    this.reportsRepository = new ReportsRepository();
  }

  async getPerformanceReport(filters: IPerformanceReportFilters): Promise<IPerformanceReport> {
    try {
      this.logInfo('ReportsService: Getting performance report', { filters });
      const performanceReport = await this.reportsRepository.getPerformanceReport(filters);
      this.logInfo('ReportsService: Performance report retrieved successfully');
      return performanceReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting performance report:');
    }
  }

}
