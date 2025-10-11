/**
 * Reports Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for reports functionality
 */

import { 
  IReportsService,
  IPerformanceReportFilters,
  IPerformanceReport,
  IACDropdownItem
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

  async getProgressReport(filters: IPerformanceReportFilters, agencyFilter?: { condition: string; params: any[] }): Promise<IPerformanceReport> {
    try {
      this.logInfo('ReportsService: Getting progress report', { filters, agencyFilter: agencyFilter?.condition });
      const progressReport = await this.reportsRepository.getProgressReport(filters, agencyFilter);
      this.logInfo('ReportsService: Progress report retrieved successfully', { agencyFilter: agencyFilter?.condition });
      return progressReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting progress report:');
    }
  }

  async getACListForDropdown(report_days?: string, custom_date?: string, custom_date_end?: string, agency_id?: number | null, is_ppm_user?: boolean): Promise<IACDropdownItem[]> {
    try {
      this.logInfo('ReportsService: Getting AC list for dropdown', { report_days, custom_date, custom_date_end, agency_id, is_ppm_user });
      const acList = await this.reportsRepository.getACListForDropdown(report_days, custom_date, custom_date_end, agency_id, is_ppm_user);
      this.logInfo('ReportsService: AC list retrieved successfully', { count: acList.length });
      return acList;
    } catch (error) {
      this.handleServiceError(error, 'Error getting AC list for dropdown:');
    }
  }

}
