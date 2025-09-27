/**
 * Reports Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for reports functionality
 */

import { 
  IReportsService,
  IProgressReportFilters,
  IProgressReport
} from '@/interfaces/reports.interfaces';
import { ReportsRepository } from '@/repositories/reports.repository';
import { BaseService } from './base.service';

export class ReportsService extends BaseService implements IReportsService {
  private reportsRepository: ReportsRepository;

  constructor() {
    super();
    this.reportsRepository = new ReportsRepository();
  }

  async getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport> {
    try {
      this.logInfo('ReportsService: Getting progress report', { filters });
      const progressReport = await this.reportsRepository.getProgressReport(filters);
      this.logInfo('ReportsService: Progress report retrieved successfully');
      return progressReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting progress report:');
    }
  }

}
