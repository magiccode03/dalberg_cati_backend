/**
 * QC Agency Progress Detail Service
 * Based on comprehensive API documentation from qc_agency_progress_report.md
 */

import { 
  IQcAgencyProgressDetailService,
  IQcAgencyProgressDetailResponse,
  IQcAgencyProgressDetailFilterOptionsResponse
} from '@/interfaces/qc-agency-progress-detail.interfaces';
import { QcAgencyProgressDetailRepository } from '@/repositories/qc-agency-progress-detail.repository';
import { BaseService } from './base.service';
import { 
  QcAgencyProgressDetailFiltersDto,
  QcAgencyProgressDetailSearchDto,
  QcAgencyProgressDetailResponseDto,
  QcAgencyProgressDetailPaginationDto,
  QcAgencyProgressDetailFiltersAppliedDto,
  QcAgencyProgressDetailSortingDto
} from '@/dto/qc-agency-progress-detail.dto';

export class QcAgencyProgressDetailService extends BaseService implements IQcAgencyProgressDetailService {
  private qcAgencyProgressDetailRepository: QcAgencyProgressDetailRepository;

  constructor() {
    super();
    this.qcAgencyProgressDetailRepository = new QcAgencyProgressDetailRepository();
  }

  async getProgressDetail(filters: QcAgencyProgressDetailFiltersDto, agencyId?: number): Promise<IQcAgencyProgressDetailResponse> {
    try {
      this.logInfo('QcAgencyProgressDetailService: Getting progress detail', { filters, agencyId });

      // If no agency ID provided, get data from all agencies
      if (!agencyId) {
        this.logInfo('No agency ID provided, getting data from all agencies');
      }

      // Convert filters to search DTO
      const searchFilters: QcAgencyProgressDetailSearchDto = {
        server_id: filters.server_id,
        interview_date: filters.interview_date,
        ac_code: filters.ac_code,
        interviewer_id: filters.interviewer_id,
        qc_date: filters.qc_date,
        qc_id: filters.qc_id,
        audio_qc_status: filters.audio_qc_status,
        audio1_status: filters.audio1_status,
        qc_scenario_color: filters.qc_scenario_color,
        audio_fail_reason: filters.audio_fail_reason,
        page: filters.page,
        pageSize: filters.pageSize,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder
      };

      // Get data from repository
      const { interviews, totalCount } = await this.qcAgencyProgressDetailRepository.getProgressDetail(searchFilters, agencyId);

      // Calculate pagination
      const page = filters.page || 1;
      const pageSize = filters.pageSize || 50;
      const totalPages = Math.ceil(totalCount / pageSize);

      const pagination: QcAgencyProgressDetailPaginationDto = {
        current_page: page,
        per_page: pageSize,
        total_count: totalCount,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

      // Build applied filters
      const filtersApplied: QcAgencyProgressDetailFiltersAppliedDto = {
        server_id: filters.server_id,
        interview_date: filters.interview_date,
        ac_code: filters.ac_code,
        interviewer_id: filters.interviewer_id,
        qc_date: filters.qc_date,
        qc_id: filters.qc_id,
        audio_qc_status: filters.audio_qc_status,
        audio1_status: filters.audio1_status,
        qc_scenario_color: filters.qc_scenario_color,
        audio_fail_reason: filters.audio_fail_reason
      };

      // Build sorting info
      const sorting: QcAgencyProgressDetailSortingDto = {
        field: filters.sortBy || 'server_id',
        direction: filters.sortOrder || 'ASC'
      };

      // Build response data
      const responseData: QcAgencyProgressDetailResponseDto = {
        pagination,
        filters_applied: filtersApplied,
        sorting,
        interviews
      };

      this.logInfo('QcAgencyProgressDetailService: Progress detail retrieved successfully', { 
        totalCount, 
        currentPage: page,
        totalPages 
      });

      return {
        success: true,
        data: responseData,
        message: 'QC Agency Progress Detail retrieved successfully'
      };

    } catch (error) {
      this.logError('QcAgencyProgressDetailService: Error getting progress detail', error);
      throw this.handleServiceError(error, 'getProgressDetail');
    }
  }

  async getFilterOptions(agencyId?: number, acCode?: number): Promise<IQcAgencyProgressDetailFilterOptionsResponse> {
    try {
      this.logInfo('QcAgencyProgressDetailService: Getting filter options', { agencyId, acCode });

      // If no agency ID provided, get filter options from all agencies
      if (!agencyId) {
        this.logInfo('No agency ID provided, getting filter options from all agencies');
      }

      // Get filter options from repository
      const filterOptions = await this.qcAgencyProgressDetailRepository.getFilterOptions(agencyId, acCode);

      this.logInfo('QcAgencyProgressDetailService: Filter options retrieved successfully', { 
        interviewDatesCount: filterOptions.interview_dates.length,
        acCodesCount: filterOptions.ac_codes.length,
        interviewerIdsCount: filterOptions.interviewer_ids.length,
        qcDatesCount: filterOptions.qc_dates.length,
        qcUsersCount: filterOptions.qc_users.length
      });

      return {
        success: true,
        data: filterOptions,
        message: 'Filter options retrieved successfully'
      };

    } catch (error) {
      this.logError('QcAgencyProgressDetailService: Error getting filter options', error);
      throw this.handleServiceError(error, 'getFilterOptions');
    }
  }

  /**
   * Validate filters before processing
   */
  private validateFilters(filters: QcAgencyProgressDetailFiltersDto): void {
    // Validate page and pageSize
    if (filters.page && filters.page < 1) {
      throw new Error('Page must be greater than 0');
    }

    if (filters.pageSize && (filters.pageSize < 1 || filters.pageSize > 100)) {
      throw new Error('Page size must be between 1 and 100');
    }

    // Validate date formats
    if (filters.interview_date && !this.isValidDate(filters.interview_date)) {
      throw new Error('Invalid interview date format. Use YYYY-MM-DD');
    }

    if (filters.qc_date && Array.isArray(filters.qc_date)) {
      for (const date of filters.qc_date) {
        if (!this.isValidDate(date)) {
          throw new Error(`Invalid QC date format: ${date}. Use YYYY-MM-DD`);
        }
      }
    }

    // Validate status arrays
    if (filters.audio_qc_status && !Array.isArray(filters.audio_qc_status)) {
      throw new Error('audio_qc_status must be an array');
    }

    if (filters.audio1_status && !Array.isArray(filters.audio1_status)) {
      throw new Error('audio1_status must be an array');
    }

    if (filters.qc_scenario_color && !Array.isArray(filters.qc_scenario_color)) {
      throw new Error('qc_scenario_color must be an array');
    }
  }

  /**
   * Check if date string is valid
   */
  private isValidDate(dateString: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) {
      return false;
    }
    
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  }

  /**
   * Build search parameters for repository
   */
  private buildSearchParams(filters: QcAgencyProgressDetailFiltersDto): QcAgencyProgressDetailSearchDto {
    return {
      server_id: filters.server_id,
      interview_date: filters.interview_date,
      ac_code: filters.ac_code,
      interviewer_id: filters.interviewer_id,
      qc_date: filters.qc_date,
      qc_id: filters.qc_id,
      audio_qc_status: filters.audio_qc_status,
      audio1_status: filters.audio1_status,
      qc_scenario_color: filters.qc_scenario_color,
      page: filters.page || 1,
      pageSize: filters.pageSize || 50,
      sortBy: filters.sortBy || 'server_id',
      sortOrder: filters.sortOrder || 'ASC'
    };
  }

  /**
   * Calculate pagination metadata
   */
  private calculatePagination(totalCount: number, page: number, pageSize: number): QcAgencyProgressDetailPaginationDto {
    const totalPages = Math.ceil(totalCount / pageSize);
    
    return {
      current_page: page,
      per_page: pageSize,
      total_count: totalCount,
      total_pages: totalPages,
      has_next: page < totalPages,
      has_previous: page > 1
    };
  }

  /**
   * Build applied filters object
   */
  private buildAppliedFilters(filters: QcAgencyProgressDetailFiltersDto): QcAgencyProgressDetailFiltersAppliedDto {
    return {
      server_id: filters.server_id,
      interview_date: filters.interview_date,
      ac_code: filters.ac_code,
      interviewer_id: filters.interviewer_id,
      qc_date: filters.qc_date,
      qc_id: filters.qc_id,
      audio_qc_status: filters.audio_qc_status,
      audio1_status: filters.audio1_status,
      qc_scenario_color: filters.qc_scenario_color
    };
  }

  /**
   * Build sorting information
   */
  private buildSortingInfo(sortBy?: string, sortOrder?: 'ASC' | 'DESC'): QcAgencyProgressDetailSortingDto {
    return {
      field: sortBy || 'server_id',
      direction: sortOrder || 'ASC'
    };
  }

  /**
   * Handle service errors with proper logging and formatting
   */
  protected handleServiceError(error: any, method: string, context?: any): never {
    this.logError(`QcAgencyProgressDetailService: ${method}`, error, context);
    
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error(`${method}: ${error.message || 'Unknown error occurred'}`);
  }
}
