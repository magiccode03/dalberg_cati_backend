import { QcDataEntryListRepository } from '@/repositories/qc-data-entry-list.repository';
import { IQcDataEntryListFilters, IQcDataEntryListResponse } from '@/interfaces/qc-data-entry-list.interfaces';
import { AppError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { MESSAGES } from '@/constants/messages';

export class QcDataEntryListService {
  private qcDataEntryListRepository: QcDataEntryListRepository;

  constructor() {
    this.qcDataEntryListRepository = new QcDataEntryListRepository();
  }

  async getQcDataEntryList(filters: IQcDataEntryListFilters): Promise<IQcDataEntryListResponse> {
    try {
      logger.info('QcDataEntryListService: Getting QC data entry list', { filters });

      // Validate filters
      this.validateFilters(filters);

      // Get interviews from repository
      const result = await this.qcDataEntryListRepository.getQcDataEntryList(filters);

      // Calculate pagination
      const currentPage = filters.page || 1;
      const limit = filters.limit || 20;
      const totalPages = Math.ceil(result.totalCount / limit);
      const hasNext = currentPage < totalPages;
      const hasPrevious = currentPage > 1;

      const response: IQcDataEntryListResponse = {
        success: true,
        message: 'QC data entry list retrieved successfully',
        data: {
          interviews: result.interviews,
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

      logger.info('QcDataEntryListService: QC data entry list retrieved successfully', {
        totalInterviews: result.interviews.length,
        totalCount: result.totalCount,
        totalPending: result.summary.total_pending
      });

      return response;

    } catch (error) {
      logger.error('QcDataEntryListService: Failed to get QC data entry list', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        'Internal server error',
        500
      );
    }
  }

  private validateFilters(filters: IQcDataEntryListFilters): void {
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
