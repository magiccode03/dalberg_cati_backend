import { InternalDashboardRepository } from '@/repositories/fd/internal-dashboard.repository';
import { 
  InternalDashboardRecord, 
  InternalDashboardTotals, 
  InternalDashboardFilters,
  InternalDashboardResponse,
  InternalDashboardStatistics,
  ColorCodingRule,
  ACProgressStatus,
  DataQualityMetrics,
  DashboardSummary
} from '@/interfaces/fd/internal-dashboard.interfaces';

/**
 * Internal Dashboard Service
 * Business logic for the Internal Dashboard module
 */
export class InternalDashboardService {
  private repository: InternalDashboardRepository;

  constructor() {
    this.repository = new InternalDashboardRepository();
  }

  /**
   * Get dashboard data with pagination
   */
  async getDashboardData(params: any = {}): Promise<InternalDashboardResponse> {
    try {
      const { page = 1, limit = 50, ...filters } = params;
      const result = await this.repository.getDashboardDataWithPagination({
        page,
        limit,
        ...filters
      });
      const totals = await this.repository.getTotalStatistics();
      
      return {
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: result.page,
          total_pages: result.total_pages,
          has_next: result.has_next,
          has_previous: result.has_previous
        },
        totals: {
          target_sample: totals.target_sample,
          valid_client: totals.valid_client,
          valid_pmt: totals.valid_pmt,
          difference: totals.difference,
          completion_percentage: this.calculateCompletionPercentage(totals),
          data_sync_status: this.getDataSyncStatus(totals.difference)
        },
        message: 'Internal dashboard data retrieved successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error in getDashboardData:', error);
      throw new Error('Failed to retrieve dashboard data');
    }
  }

  /**
   * Get dashboard statistics
   */
  async getStatistics(): Promise<InternalDashboardStatistics> {
    try {
      const stats = await this.repository.getDashboardStatistics();
      
      return {
        total_client_data: stats.total_client_data,
        total_pmt_data: stats.total_pmt_data,
        formatted_client_data: this.formatNumber(stats.total_client_data),
        formatted_pmt_data: this.formatNumber(stats.total_pmt_data),
        total_acs: stats.total_acs,
        completed_acs: stats.completed_acs,
        in_progress_acs: stats.in_progress_acs,
        yet_to_begin_acs: stats.yet_to_begin_acs,
        completion_percentage: this.calculateACCompletionPercentage(stats),
        data_sync_accuracy: this.calculateDataSyncAccuracy(stats.total_client_data, stats.total_pmt_data)
      };
    } catch (error) {
      console.error('Error in getStatistics:', error);
      throw new Error('Failed to retrieve dashboard statistics');
    }
  }

  /**
   * Get AC details by AC code
   */
  async getACDetails(acCode: number): Promise<InternalDashboardRecord | null> {
    try {
      const acDetails = await this.repository.getACDetails(acCode);
      if (!acDetails) {
        return null;
      }
      
      const statistics = await this.repository.getACStatistics(acCode);
      const colorCode = this.getColorCode(statistics.difference);
      
      return {
        ac_code: acDetails.ac_code,
        ac_name: acDetails.ac_name,
        target_sample: statistics.target_sample,
        valid_client: statistics.valid_client,
        valid_pmt: statistics.valid_pmt,
        difference: statistics.difference,
        color_code: colorCode
      };
    } catch (error) {
      console.error('Error in getACDetails:', error);
      throw new Error('Failed to retrieve AC details');
    }
  }

  /**
   * Get color coding rules
   */
  getColorCodingRules(): ColorCodingRule[] {
    return [
      {
        condition: 'difference <= 0',
        color: '#b4eed4',
        description: 'Good - No discrepancy or PMT has more data',
        min_value: -Infinity,
        max_value: 0
      },
      {
        condition: 'difference >= 1 && difference <= 49',
        color: '#f5bcbc',
        description: 'Low Alert - Minor discrepancy',
        min_value: 1,
        max_value: 49
      },
      {
        condition: 'difference >= 50',
        color: '#ff5757',
        description: 'High Alert - Significant discrepancy',
        min_value: 50,
        max_value: Infinity
      }
    ];
  }

  /**
   * Get filter options for dropdowns
   */
  async getFilterOptions() {
    try {
      return await this.repository.getFilterOptions();
    } catch (error) {
      console.error('Error in getFilterOptions:', error);
      throw new Error('Failed to retrieve filter options');
    }
  }

  /**
   * Get AC progress status
   */
  async getACProgressStatus(): Promise<ACProgressStatus[]> {
    try {
      const data = await this.repository.getDashboardData();
      const progressStatus: ACProgressStatus[] = [];
      
      for (const record of data) {
        const completionPercentage = this.calculateACCompletionPercentage({
          total_acs: 1,
          completed_acs: record.valid_pmt >= record.target_sample ? 1 : 0,
          in_progress_acs: record.valid_pmt > 0 && record.valid_pmt < record.target_sample ? 1 : 0,
          yet_to_begin_acs: record.valid_pmt === 0 ? 1 : 0
        });
        
        progressStatus.push({
          ac_code: record.ac_code,
          ac_name: record.ac_name,
          status: this.getACStatus(record.valid_pmt, record.target_sample),
          completion_percentage: completionPercentage,
          target_sample: record.target_sample,
          achieved_sample: record.valid_pmt,
          remaining_sample: Math.max(0, record.target_sample - record.valid_pmt),
          color_code: record.color_code
        });
      }
      
      return progressStatus;
    } catch (error) {
      console.error('Error in getACProgressStatus:', error);
      throw new Error('Failed to retrieve AC progress status');
    }
  }

  /**
   * Get data quality metrics
   */
  async getDataQualityMetrics(): Promise<DataQualityMetrics> {
    try {
      const stats = await this.repository.getDashboardStatistics();
      const totalRecords = stats.total_client_data + stats.total_pmt_data;
      const validRecords = Math.min(stats.total_client_data, stats.total_pmt_data);
      const invalidRecords = totalRecords - validRecords;
      
      return {
        total_records: totalRecords,
        valid_records: validRecords,
        invalid_records: invalidRecords,
        quality_percentage: totalRecords > 0 ? (validRecords / totalRecords) * 100 : 0,
        sync_accuracy: this.calculateDataSyncAccuracy(stats.total_client_data, stats.total_pmt_data),
        data_consistency_score: this.calculateDataConsistencyScore(stats.total_client_data, stats.total_pmt_data),
        last_validation_date: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error in getDataQualityMetrics:', error);
      throw new Error('Failed to retrieve data quality metrics');
    }
  }

  /**
   * Get dashboard summary
   */
  async getDashboardSummary(): Promise<DashboardSummary> {
    try {
      const totals = await this.repository.getTotalStatistics();
      const qualityMetrics = await this.getDataQualityMetrics();
      
      return {
        total_target_sample: totals.target_sample,
        total_valid_client: totals.valid_client,
        total_valid_pmt: totals.valid_pmt,
        total_difference: totals.difference,
        completion_percentage: this.calculateCompletionPercentage(totals),
        data_sync_status: this.getDataSyncStatus(totals.difference),
        last_updated: new Date().toISOString(),
        quality_metrics: qualityMetrics
      };
    } catch (error) {
      console.error('Error in getDashboardSummary:', error);
      throw new Error('Failed to retrieve dashboard summary');
    }
  }

  /**
   * Calculate completion percentage
   */
  private calculateCompletionPercentage(totals: InternalDashboardTotals): number {
    if (totals.target_sample === 0) return 0;
    return Math.round((totals.valid_pmt / totals.target_sample) * 100);
  }

  /**
   * Calculate AC completion percentage
   */
  private calculateACCompletionPercentage(stats: {
    total_acs: number;
    completed_acs: number;
    in_progress_acs: number;
    yet_to_begin_acs: number;
  }): number {
    if (stats.total_acs === 0) return 0;
    return Math.round((stats.completed_acs / stats.total_acs) * 100);
  }

  /**
   * Calculate data sync accuracy
   */
  private calculateDataSyncAccuracy(clientData: number, pmtData: number): number {
    if (clientData === 0 && pmtData === 0) return 100;
    if (clientData === 0 || pmtData === 0) return 0;
    
    const difference = Math.abs(pmtData - clientData);
    const maxData = Math.max(clientData, pmtData);
    return Math.round(((maxData - difference) / maxData) * 100);
  }

  /**
   * Calculate data consistency score
   */
  private calculateDataConsistencyScore(clientData: number, pmtData: number): number {
    const syncAccuracy = this.calculateDataSyncAccuracy(clientData, pmtData);
    const dataVolume = Math.min(clientData, pmtData);
    const volumeScore = Math.min(dataVolume / 1000, 100); // Normalize to 100
    
    return Math.round((syncAccuracy * 0.7) + (volumeScore * 0.3));
  }

  /**
   * Get data sync status
   */
  private getDataSyncStatus(difference: number): 'good' | 'warning' | 'critical' {
    if (difference <= 0) return 'good';
    if (difference <= 49) return 'warning';
    return 'critical';
  }

  /**
   * Get AC status
   */
  private getACStatus(achieved: number, target: number): 'completed' | 'in_progress' | 'yet_to_begin' {
    if (achieved >= target) return 'completed';
    if (achieved > 0) return 'in_progress';
    return 'yet_to_begin';
  }

  /**
   * Get color code based on difference
   */
  private getColorCode(difference: number): string {
    if (difference <= 0) return '#b4eed4'; // Green
    if (difference <= 49) return '#f5bcbc'; // Light Red
    return '#ff5757'; // Red
  }

  /**
   * Format number with commas
   */
  private formatNumber(num: number): string {
    return num.toLocaleString('en-IN');
  }

  /**
   * Validate filters
   */
  validateFilters(filters?: InternalDashboardFilters): boolean {
    if (!filters) return true;
    
    // Validate date range
    if (filters.date_from && filters.date_to) {
      const fromDate = new Date(filters.date_from);
      const toDate = new Date(filters.date_to);
      
      if (fromDate > toDate) {
        throw new Error('Date from cannot be greater than date to');
      }
    }
    
    // Validate numeric filters
    if (filters.ac_code && filters.ac_code < 1) {
      throw new Error('AC code must be greater than 0');
    }
    
    if (filters.district_code && filters.district_code < 1) {
      throw new Error('District code must be greater than 0');
    }
    
    if (filters.pc_code && filters.pc_code < 1) {
      throw new Error('PC code must be greater than 0');
    }
    
    if (filters.agency_id && filters.agency_id < 1) {
      throw new Error('Agency ID must be greater than 0');
    }
    
    return true;
  }

  /**
   * Get export data
   */
  async getExportData(filters?: InternalDashboardFilters, format: string = 'csv'): Promise<any> {
    try {
      const data = await this.repository.getDashboardData();
      const totals = await this.repository.getTotalStatistics();
      
      if (format === 'csv') {
        return this.formatCSVData(data, totals);
      } else if (format === 'excel') {
        return this.formatExcelData(data, totals);
      } else {
        return { data, totals };
      }
    } catch (error) {
      console.error('Error in getExportData:', error);
      throw new Error('Failed to generate export data');
    }
  }

  /**
   * Format data for CSV export
   */
  private formatCSVData(data: InternalDashboardRecord[], totals: InternalDashboardTotals): string {
    const headers = ['AC Code', 'AC Name', 'Target Sample', 'Valid (Client)', 'Valid (PMT)', 'Difference'];
    const rows = data.map(record => [
      record.ac_code,
      record.ac_name,
      record.target_sample,
      record.valid_client,
      record.valid_pmt,
      record.difference
    ]);
    
    const totalRow = ['TOTAL', '', totals.target_sample, totals.valid_client, totals.valid_pmt, totals.difference];
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
      totalRow.join(',')
    ].join('\n');
    
    return csvContent;
  }

  /**
   * Format data for Excel export
   */
  private formatExcelData(data: InternalDashboardRecord[], totals: InternalDashboardTotals): any {
    return {
      data: data.map(record => ({
        'AC Code': record.ac_code,
        'AC Name': record.ac_name,
        'Target Sample': record.target_sample,
        'Valid (Client)': record.valid_client,
        'Valid (PMT)': record.valid_pmt,
        'Difference': record.difference,
        'Color Code': record.color_code
      })),
      totals: {
        'Total Target Sample': totals.target_sample,
        'Total Valid (Client)': totals.valid_client,
        'Total Valid (PMT)': totals.valid_pmt,
        'Total Difference': totals.difference
      }
    };
  }
}
