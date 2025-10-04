import { Request, Response, NextFunction } from 'express';
import { InternalDashboardService } from '@/services/fd/internal-dashboard.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { InternalDashboardQueryDto, InternalDashboardStatisticsQueryDto, ACDetailsQueryDto, ExportFormatDto } from '@/dto/fd/internal-dashboard.dto';
import { validateQuery } from '@/middleware/validation';
import { asyncHandler } from '@/utils/error-handler';
import { logger } from '@/utils/logger';

/**
 * Internal Dashboard Controller
 * Handles HTTP requests for the Internal Dashboard module
 */
export class InternalDashboardController {
  private service: InternalDashboardService;

  constructor() {
    this.service = new InternalDashboardService();
  }

  /**
   * Get internal dashboard data
   * GET /api/fd/internal-dashboard
   */
  getDashboardData = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page = 1, limit = 50, ...filters } = req.query;
      
      const result = await this.service.getDashboardData({
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 50,
        ...filters
      });
      
      logger.info('Internal dashboard data retrieved successfully', {
        recordCount: result.data.length,
        pagination: result.pagination,
        totals: result.totals
      });
      
      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      logger.error('Error retrieving internal dashboard data:', error);
      return ResponseHelper.error(res, 'Failed to retrieve dashboard data', 500);
    }
  });

  /**
   * Get dashboard statistics
   * GET /api/fd/internal-dashboard/statistics
   */
  getStatistics = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getStatistics();
      
      logger.info('Internal dashboard statistics retrieved successfully', {
        totalClientData: result.total_client_data,
        totalPMTData: result.total_pmt_data,
        totalACs: result.total_acs
      });
      
      return ResponseHelper.success(res, result, 'Dashboard statistics retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving dashboard statistics:', error);
      return ResponseHelper.error(res, 'Failed to retrieve dashboard statistics', 500);
    }
  });

  /**
   * Get AC details by AC code
   * GET /api/fd/internal-dashboard/ac/:acCode
   */
  getACDetails = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { acCode } = req.params;
      const acCodeNum = parseInt(acCode);
      
      if (isNaN(acCodeNum) || acCodeNum < 1) {
        return ResponseHelper.error(res, 'Invalid AC code', 400);
      }
      
      const result = await this.service.getACDetails(acCodeNum);
      
      if (!result) {
        return ResponseHelper.error(res, 'AC not found', 404);
      }
      
      logger.info('AC details retrieved successfully', {
        acCode: acCodeNum,
        acName: result.ac_name
      });
      
      return ResponseHelper.success(res, result, 'AC details retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving AC details:', error);
      return ResponseHelper.error(res, 'Failed to retrieve AC details', 500);
    }
  });

  /**
   * Get color coding rules
   * GET /api/fd/internal-dashboard/color-rules
   */
  getColorCodingRules = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rules = this.service.getColorCodingRules();
      
      logger.info('Color coding rules retrieved successfully');
      
      return ResponseHelper.success(res, rules, 'Color coding rules retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving color coding rules:', error);
      return ResponseHelper.error(res, 'Failed to retrieve color coding rules', 500);
    }
  });

  /**
   * Get filter options
   * GET /api/fd/internal-dashboard/filter-options
   */
  getFilterOptions = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const options = await this.service.getFilterOptions();
      
      logger.info('Filter options retrieved successfully', {
        acCount: options.ac_codes.length,
        districtCount: options.districts.length,
        pcCount: options.pc_codes.length,
        agencyCount: options.agencies.length
      });
      
      return ResponseHelper.success(res, options, 'Filter options retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving filter options:', error);
      return ResponseHelper.error(res, 'Failed to retrieve filter options', 500);
    }
  });

  /**
   * Get AC progress status
   * GET /api/fd/internal-dashboard/progress
   */
  getACProgressStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getACProgressStatus();
      
      logger.info('AC progress status retrieved successfully', {
        totalACs: result.length,
        completed: result.filter(r => r.status === 'completed').length,
        inProgress: result.filter(r => r.status === 'in_progress').length,
        yetToBegin: result.filter(r => r.status === 'yet_to_begin').length
      });
      
      return ResponseHelper.success(res, result, 'AC progress status retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving AC progress status:', error);
      return ResponseHelper.error(res, 'Failed to retrieve AC progress status', 500);
    }
  });

  /**
   * Get data quality metrics
   * GET /api/fd/internal-dashboard/quality-metrics
   */
  getDataQualityMetrics = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getDataQualityMetrics();
      
      logger.info('Data quality metrics retrieved successfully', {
        totalRecords: result.total_records,
        validRecords: result.valid_records,
        qualityPercentage: result.quality_percentage
      });
      
      return ResponseHelper.success(res, result, 'Data quality metrics retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving data quality metrics:', error);
      return ResponseHelper.error(res, 'Failed to retrieve data quality metrics', 500);
    }
  });

  /**
   * Get dashboard summary
   * GET /api/fd/internal-dashboard/summary
   */
  getDashboardSummary = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getDashboardSummary();
      
      logger.info('Dashboard summary retrieved successfully', {
        totalTargetSample: result.total_target_sample,
        totalValidClient: result.total_valid_client,
        totalValidPMT: result.total_valid_pmt,
        dataSyncStatus: result.data_sync_status
      });
      
      return ResponseHelper.success(res, result, 'Dashboard summary retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving dashboard summary:', error);
      return ResponseHelper.error(res, 'Failed to retrieve dashboard summary', 500);
    }
  });

  /**
   * Export dashboard data
   * GET /api/fd/internal-dashboard/export
   */
  exportData = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { format = 'csv', ...filters } = req.query as any;
      
      // Validate filters
      this.service.validateFilters(filters);
      
      const result = await this.service.getExportData(filters, format);
      
      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="internal-dashboard-${new Date().toISOString().split('T')[0]}.csv"`);
        return res.send(result);
      } else if (format === 'excel') {
        // For Excel, you would typically use a library like xlsx
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="internal-dashboard-${new Date().toISOString().split('T')[0]}.xlsx"`);
        return res.json(result);
      } else {
        return ResponseHelper.success(res, 'Export data generated successfully', result);
      }
    } catch (error) {
      logger.error('Error exporting data:', error);
      return ResponseHelper.error(res, 'Failed to export data', 500);
    }
  });

  /**
   * Get dashboard cards data
   * GET /api/fd/internal-dashboard/cards
   */
  getDashboardCards = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const statistics = await this.service.getStatistics();
      const summary = await this.service.getDashboardSummary();
      
      const cards = {
        total_client_data: {
          value: statistics.total_client_data,
          formatted: statistics.formatted_client_data,
          label: 'Interviews Valid (Client)',
          color: '#28a745'
        },
        total_pmt_data: {
          value: statistics.total_pmt_data,
          formatted: statistics.formatted_pmt_data,
          label: 'Interviews Valid (PMT)',
          color: '#007bff'
        },
        total_acs: {
          value: statistics.total_acs,
          formatted: statistics.total_acs.toLocaleString('en-IN'),
          label: 'Total ACs',
          color: '#6c757d'
        },
        completion_percentage: {
          value: summary.completion_percentage,
          formatted: `${summary.completion_percentage}%`,
          label: 'Completion Percentage',
          color: summary.completion_percentage >= 80 ? '#28a745' : summary.completion_percentage >= 60 ? '#ffc107' : '#dc3545'
        },
        data_sync_status: {
          value: summary.data_sync_status,
          label: 'Data Sync Status',
          color: summary.data_sync_status === 'good' ? '#28a745' : summary.data_sync_status === 'warning' ? '#ffc107' : '#dc3545'
        }
      };
      
      logger.info('Dashboard cards data retrieved successfully');
      
      return ResponseHelper.success(res, cards, 'Dashboard cards data retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving dashboard cards:', error);
      return ResponseHelper.error(res, 'Failed to retrieve dashboard cards', 500);
    }
  });

  /**
   * Get AC comparison data
   * GET /api/fd/internal-dashboard/comparison
   */
  getACComparison = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { ac_codes } = req.query as any;
      
      if (!ac_codes || !Array.isArray(ac_codes)) {
        return ResponseHelper.error(res, 'AC codes array is required', 400);
      }
      
      const comparisons = [];
      
      for (const acCode of ac_codes) {
        const acCodeNum = parseInt(acCode);
        if (!isNaN(acCodeNum)) {
          const result = await this.service.getACDetails(acCodeNum);
          if (result) {
            comparisons.push(result);
          }
        }
      }
      
      logger.info('AC comparison data retrieved successfully', {
        requestedACs: ac_codes.length,
        foundACs: comparisons.length
      });
      
      return ResponseHelper.success(res, comparisons, 'AC comparison data retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving AC comparison:', error);
      return ResponseHelper.error(res, 'Failed to retrieve AC comparison', 500);
    }
  });

  /**
   * Get real-time updates
   * GET /api/fd/internal-dashboard/realtime
   */
  getRealTimeUpdates = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const summary = await this.service.getDashboardSummary();
      const qualityMetrics = await this.service.getDataQualityMetrics();
      
      const realTimeData = {
        timestamp: new Date().toISOString(),
        summary,
        quality_metrics: qualityMetrics,
        last_updated: summary.last_updated,
        data_freshness: this.calculateDataFreshness(summary.last_updated)
      };
      
      logger.info('Real-time updates retrieved successfully');
      
      return ResponseHelper.success(res, realTimeData, 'Real-time updates retrieved successfully');
    } catch (error) {
      logger.error('Error retrieving real-time updates:', error);
      return ResponseHelper.error(res, 'Failed to retrieve real-time updates', 500);
    }
  });

  /**
   * Calculate data freshness
   */
  private calculateDataFreshness(lastUpdated: string): string {
    const now = new Date();
    const updated = new Date(lastUpdated);
    const diffMinutes = Math.floor((now.getTime() - updated.getTime()) / (1000 * 60));
    
    if (diffMinutes < 5) return 'very_fresh';
    if (diffMinutes < 15) return 'fresh';
    if (diffMinutes < 60) return 'recent';
    return 'stale';
  }
}

// Export controller instance
export const internalDashboardController = new InternalDashboardController();
