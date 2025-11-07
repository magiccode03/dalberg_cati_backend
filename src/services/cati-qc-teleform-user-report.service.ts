import { CatiQcTeleformUserReportRepository } from '@/repositories/cati-qc-teleform-user-report.repository';
import { 
  ICatiQcTeleformUserReportFilters, 
  ICatiQcTeleformUserReportResponse,
  ICatiQcTeleformUserAggregatedReportResponse 
} from '@/interfaces/cati-qc-teleform-user-report.interfaces';
import { AppError } from '@/utils/errors';
import { logger } from '@/utils/logger';

export class CatiQcTeleformUserReportService {
  private qcTeleformUserReportRepository: CatiQcTeleformUserReportRepository;

  constructor() {
    this.qcTeleformUserReportRepository = new CatiQcTeleformUserReportRepository();
  }

  async getQcTeleformUserReports(filters: ICatiQcTeleformUserReportFilters): Promise<ICatiQcTeleformUserReportResponse> {
    try {
      logger.info('CatiQcTeleformUserReportService: Getting QC teleform user reports', { filters });

      // Validate filters
      this.validateFilters(filters);

      // Get reports from repository
      const result = await this.qcTeleformUserReportRepository.getQcTeleformUserReports(filters);

      // Calculate pagination
      const currentPage = filters.page || 1;
      const limit = filters.limit || 20;
      const totalPages = Math.ceil(result.totalCount / limit);
      const hasNext = currentPage < totalPages;
      const hasPrevious = currentPage > 1;

      const response: ICatiQcTeleformUserReportResponse = {
        success: true,
        message: 'QC teleform user reports retrieved successfully',
        data: {
          reports: result.reports,
          pagination: {
            current_page: currentPage,
            total_pages: totalPages,
            total_count: result.totalCount,
            limit: limit,
            has_next: hasNext,
            has_previous: hasPrevious
          },
          summary: result.summary
        }
      };

      logger.info('CatiQcTeleformUserReportService: QC teleform user reports retrieved successfully', {
        totalReports: result.reports.length,
        totalCount: result.totalCount,
        totalTeleformUsers: result.summary.total_teleform_users
      });

      return response;

    } catch (error) {
      logger.error('CatiQcTeleformUserReportService: Failed to get QC teleform user reports', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        'Internal server error',
        500
      );
    }
  }

  private validateFilters(filters: ICatiQcTeleformUserReportFilters): void {
    // Validate date format if provided
    if (filters.date_from && !this.isValidDate(filters.date_from)) {
      throw new AppError(
        'Invalid date_from format. Use YYYY-MM-DD format.',
        400
      );
    }

    if (filters.date_to && !this.isValidDate(filters.date_to)) {
      throw new AppError(
        'Invalid date_to format. Use YYYY-MM-DD format.',
        400
      );
    }

    // Validate date range
    if (filters.date_from && filters.date_to && filters.date_from > filters.date_to) {
      throw new AppError(
        'date_from cannot be greater than date_to.',
        400
      );
    }

    // Validate pagination
    if (filters.page && filters.page < 1) {
      throw new AppError(
        'Page number must be greater than 0.',
        400
      );
    }

    if (filters.limit && filters.limit < 1) {
      throw new AppError(
        'Limit must be greater than 0.',
        400
      );
    }

    // Validate QC status
    if (filters.qc_status !== undefined && ![0, 1, 2, 3].includes(filters.qc_status)) {
      throw new AppError(
        'QC status must be 0 (not assigned), 1 (pass), 2 (fail), or 3 (pending).',
        400
      );
    }
  }

  async getAggregatedQcTeleformUserReports(filters: ICatiQcTeleformUserReportFilters): Promise<ICatiQcTeleformUserAggregatedReportResponse> {
    try {
      logger.info('CatiQcTeleformUserReportService: Getting aggregated QC teleform user reports', { filters });

      // Validate filters
      this.validateFilters(filters);

      // Get aggregated reports from repository
      const result = await this.qcTeleformUserReportRepository.getAggregatedQcTeleformUserReports(filters);

      // Calculate pagination
      const currentPage = filters.page || 1;
      const limit = filters.limit || 20;
      const totalPages = Math.ceil(result.totalCount / limit);
      const hasNext = currentPage < totalPages;
      const hasPrevious = currentPage > 1;

      const response: ICatiQcTeleformUserAggregatedReportResponse = {
        success: true,
        message: 'Aggregated QC teleform user reports retrieved successfully',
        data: {
          reports: result.reports,
          pagination: {
            current_page: currentPage,
            total_pages: totalPages,
            total_count: result.totalCount,
            limit: limit,
            has_next: hasNext,
            has_previous: hasPrevious
          },
          summary: result.summary
        }
      };

      logger.info('CatiQcTeleformUserReportService: Aggregated QC teleform user reports retrieved successfully', {
        totalReports: result.reports.length,
        totalCount: result.totalCount,
        totalTeleformUsers: result.summary.total_teleform_users,
        totalAcsCovered: result.summary.total_acs_covered
      });

      return response;

    } catch (error) {
      logger.error('CatiQcTeleformUserReportService: Failed to get aggregated QC teleform user reports', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        'Internal server error',
        500
      );
    }
  }

  private isValidDate(dateString: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) {
      return false;
    }

    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime()) && dateString === date.toISOString().split('T')[0];
  }
}
