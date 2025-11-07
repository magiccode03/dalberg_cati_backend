/**
 * PS Covered Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for PS Covered functionality
 * Based on comprehensive API documentation from pscoverd.md
 */

import { 
  IPSCoveredService,
  IPSCoveredFilters,
  IPSCoveredReport,
  IPSCoveredType
} from '@/interfaces/ps-covered.interfaces';
import { PSCoveredRepository } from '@/repositories/ps-covered.repository';
import { BaseService } from './base.service';

export class PSCoveredService extends BaseService implements IPSCoveredService {
  private psCoveredRepository: PSCoveredRepository;

  constructor() {
    super();
    this.psCoveredRepository = new PSCoveredRepository();
  }

  async getPSCoveredReport(filters: IPSCoveredFilters): Promise<IPSCoveredReport> {
    try {
      this.logInfo('PSCoveredService: Getting PS Covered report', { filters });
      
      // Validate required parameters
      this.validatePSCoveredFilters(filters);
      
      const psCoveredReport = await this.psCoveredRepository.getPSCoveredReport(filters);
      
      this.logInfo('PSCoveredService: PS Covered report retrieved successfully', {
        psCoveredType: filters.ps_covered,
        totalPsCovered: psCoveredReport.total_ps_covered
      });
      
      return psCoveredReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting PS Covered report:');
    }
  }

  async getPSCoveredTypes(): Promise<IPSCoveredType[]> {
    try {
      this.logInfo('PSCoveredService: Getting PS Covered types');
      
      const psCoveredTypes = await this.psCoveredRepository.getPSCoveredTypes();
      
      this.logInfo('PSCoveredService: PS Covered types retrieved successfully', {
        count: psCoveredTypes.length
      });
      
      return psCoveredTypes;
    } catch (error) {
      this.handleServiceError(error, 'Error getting PS Covered types:');
    }
  }

  private validatePSCoveredFilters(filters: IPSCoveredFilters): void {
    // Validate required ps_covered parameter
    if (!filters.ps_covered) {
      throw new Error('ps_covered parameter is required');
    }

    // Validate ps_covered type
    const validPsCoveredTypes = [
      'pscovered',
      'noofpscoveredover20',
      'noofpscoveredover30',
      'pscovered_valid',
      'noofpscoveredover20_valid',
      'noofpscoveredover30_valid'
    ];

    if (!validPsCoveredTypes.includes(filters.ps_covered)) {
      throw new Error(`Invalid ps_covered type: ${filters.ps_covered}. Valid types are: ${validPsCoveredTypes.join(', ')}`);
    }

    // Validate custom date range
    if (filters.report_days === 'custom') {
      if (!filters.custom_date || !filters.custom_date_end) {
        throw new Error('custom_date and custom_date_end are required when report_days is custom');
      }

      // Validate date format
      const customDate = new Date(filters.custom_date);
      const customDateEnd = new Date(filters.custom_date_end);

      if (isNaN(customDate.getTime()) || isNaN(customDateEnd.getTime())) {
        throw new Error('Invalid date format. Use YYYY-MM-DD format');
      }

      if (customDate > customDateEnd) {
        throw new Error('custom_date cannot be greater than custom_date_end');
      }
    }

    // Validate report_days
    const validReportDays = [
      'all',
      'today',
      'yesterday',
      'dby',
      'l3',
      'l7',
      'l15',
      'currentmonth',
      'custom'
    ];

    if (filters.report_days && !validReportDays.includes(filters.report_days)) {
      throw new Error(`Invalid report_days: ${filters.report_days}. Valid values are: ${validReportDays.join(', ')}`);
    }

    // Validate numeric parameters
    if (filters.ac_code && filters.ac_code !== 'all' && (typeof filters.ac_code !== 'number' || isNaN(filters.ac_code) || filters.ac_code < 1)) {
      throw new Error('ac_code must be a positive integer or "all"');
    }
  }
}
