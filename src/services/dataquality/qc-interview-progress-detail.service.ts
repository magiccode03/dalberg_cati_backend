/**
 * QC Interview Progress Detail Service
 * Based on comprehensive API documentation from qc_interview_progress_report.md
 */

import { IQcInterviewProgressDetailService, IQcInterviewProgressDetailResponse, IQcInterviewProgressDetailFilterOptionsResponse } from '@/interfaces/dataquality/qc-interview-progress-detail.interfaces';
import { QcInterviewProgressDetailRepository } from '@/repositories/dataquality/qc-interview-progress-detail.repository';
import { QcInterviewProgressDetailFiltersDto, QcInterviewProgressDetailResponseDto, QcInterviewProgressDetailFilterOptionsDto } from '@/dto/dataquality/qc-interview-progress-detail.dto';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';

export class QcInterviewProgressDetailService implements IQcInterviewProgressDetailService {
  private repository: QcInterviewProgressDetailRepository;

  constructor() {
    this.repository = new QcInterviewProgressDetailRepository();
  }

  async getProgressDetail(filters: QcInterviewProgressDetailFiltersDto, agencyId?: number): Promise<IQcInterviewProgressDetailResponse> {
    try {
      logger.info('QC Interview Progress Detail - Getting progress detail', { 
        filters, 
        agencyId 
      });

      // Agency ID is optional - if not provided, get all records

      // Get data from repository
      const { interviews, totalCount } = await this.repository.getProgressDetail(filters, agencyId);

      // Calculate pagination
      const page = filters.page || 1;
      const pageSize = filters.pageSize || 50;
      const totalPages = Math.ceil(totalCount / pageSize);
      const hasNext = page < totalPages;
      const hasPrevious = page > 1;

      // Build response
      const responseData: QcInterviewProgressDetailResponseDto = {
        pagination: {
          current_page: page,
          per_page: pageSize,
          total_count: totalCount,
          total_pages: totalPages,
          has_next: hasNext,
          has_previous: hasPrevious
        },
        filters_applied: {
          server_id: filters.server_id || null,
          interview_date: filters.interview_date || null,
          ac_code: filters.ac_code || null,
          interviewer_id: filters.interviewer_id || null,
          qc_date: filters.qc_date || null,
          qc_id: filters.qc_id || null,
          audio_qc_status: filters.audio_qc_status || null,
          audio1_status: filters.audio1_status || null,
          qc_scenario_color: filters.qc_scenario_color || null
        },
        sorting: {
          field: filters.sortBy || 'server_id',
          direction: filters.sortOrder || 'ASC'
        },
        interviews: interviews
      };

      logger.info('QC Interview Progress Detail - Successfully retrieved data', { 
        totalCount, 
        interviewCount: interviews.length,
        agencyId 
      });

      return {
        success: true,
        data: responseData,
        message: 'Data retrieved successfully'
      };

    } catch (error) {
      logger.error('QC Interview Progress Detail - Error getting progress detail', { 
        error: error.message, 
        stack: error.stack,
        filters,
        agencyId 
      });

      return {
        success: false,
        data: {} as QcInterviewProgressDetailResponseDto,
        message: 'Failed to retrieve QC interview progress detail'
      };
    }
  }

  async getFilterOptions(agencyId?: number, acCode?: number): Promise<IQcInterviewProgressDetailFilterOptionsResponse> {
    try {
      logger.info('QC Interview Progress Detail - Getting filter options', { 
        agencyId, 
        acCode 
      });

      // Agency ID is optional - if not provided, get all records

      // Get filter options from repository
      const filterOptions = await this.repository.getFilterOptions(agencyId, acCode);

      logger.info('QC Interview Progress Detail - Successfully retrieved filter options', { 
        agencyId,
        acCode,
        interviewDatesCount: filterOptions.interview_dates.length,
        acCodesCount: filterOptions.ac_codes.length,
        interviewerIdsCount: filterOptions.interviewer_ids.length,
        qcDatesCount: filterOptions.qc_dates.length,
        qcUsersCount: filterOptions.qc_users.length
      });

      return {
        success: true,
        data: filterOptions,
        message: 'Data retrieved successfully'
      };

    } catch (error) {
      logger.error('QC Interview Progress Detail - Error getting filter options', { 
        error: error.message, 
        stack: error.stack,
        agencyId,
        acCode 
      });

      return {
        success: false,
        data: {} as QcInterviewProgressDetailFilterOptionsDto,
        message: 'Failed to retrieve filter options'
      };
    }
  }
}
