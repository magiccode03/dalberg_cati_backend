/**
 * Reports Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for reports functionality
 */

import { 
  IReportsService,
  IProgressReportFilters,
  IProgressReport,
  IRejectReportFilters,
  IRejectReport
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

  async getRejectReport(filters: IRejectReportFilters): Promise<IRejectReport> {
    try {
      this.logInfo('ReportsService: Getting reject report', { filters });
      const rejectReport = await this.reportsRepository.getRejectReport(filters);
      this.logInfo('ReportsService: Reject report retrieved successfully');
      return rejectReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting reject report:');
    }
  }

  // Utility Methods for Reports
  async getACListForDropdown(agencyId: number = 1): Promise<{ [key: string]: string }> {
    try {
      this.logInfo('ReportsService: Getting AC list for dropdown', { agencyId });
      const acList = await this.reportsRepository.getACListForDropdown(agencyId);
      this.logInfo('ReportsService: AC list retrieved successfully', { 
        count: Object.keys(acList).length 
      });
      return acList;
    } catch (error) {
      this.handleServiceError(error, 'Error getting AC list for dropdown:');
    }
  }

  async getAgencyList(): Promise<{ [key: string]: string }> {
    try {
      this.logInfo('ReportsService: Getting agency list');
      const agencyList = await this.reportsRepository.getAgencyList();
      this.logInfo('ReportsService: Agency list retrieved successfully', { 
        count: Object.keys(agencyList).length 
      });
      return agencyList;
    } catch (error) {
      this.handleServiceError(error, 'Error getting agency list:');
    }
  }
}
