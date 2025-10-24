/**
 * Interview Service
 * Business logic for Interview table operations
 */

import { InterviewRepository } from '@/repositories/interview.repository';
import { IInterviewFilters, IInterviewResponse, IInterviewService } from '@/interfaces/interview.interfaces';
import { logger } from '@/utils/logger';

export class InterviewService implements IInterviewService {
  private repository: InterviewRepository;

  constructor() {
    this.repository = new InterviewRepository();
  }

  async getInterviews(filters: IInterviewFilters): Promise<IInterviewResponse> {
    try {
      logger.info('InterviewService: Getting interviews', { filters });

      // Validate filters
      this.validateFilters(filters);

      // Get interviews from repository
      const result = await this.repository.getInterviews(filters);

      logger.info('InterviewService: Successfully retrieved interviews', {
        count: result.data.length,
        totalCount: result.pagination.total_count,
        page: result.pagination.current_page,
        totalPages: result.pagination.total_pages
      });

      return result;

    } catch (error) {
      logger.error('InterviewService: Error getting interviews', { error, filters });
      throw error;
    }
  }

  private validateFilters(filters: IInterviewFilters): void {
    // Validate date formats
    const dateFields = [
      'audio_qc_complete_date',
      'gps_qc_assigned_date', 
      'gps_qc_complete_date',
      'audio_qc_assigned_date'
    ];

    for (const field of dateFields) {
      const value = filters[field as keyof IInterviewFilters];
      if (value && typeof value === 'string') {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(value)) {
          throw new Error(`Invalid date format for ${field}. Expected format: YYYY-MM-DD`);
        }
      }
    }

    // Validate columns format
    if (filters.columns) {
      const columns = filters.columns.split(',').map(col => col.trim());
      if (columns.length === 0) {
        throw new Error('Columns parameter cannot be empty');
      }
    }

    // Validate sort_by field
    if (filters.sort_by) {
      const validSortFields = [
        'server_id', 'submission_token', 'server_time', 'server_date', 'user_id',
        'interview_date', 'ac_code', 'ps_code', 'polling_station_no', 'status',
        'gps_qc_status', 'audio_qc_status', 'qc_id', 'gender', 'created_at', 'updated_at'
      ];
      
      if (!validSortFields.includes(filters.sort_by)) {
        throw new Error(`Invalid sort_by field. Valid fields: ${validSortFields.join(', ')}`);
      }
    }

    // Validate limit
    if (filters.limit && (filters.limit < 1 || filters.limit > 15000)) {
      throw new Error('Limit must be between 1 and 15000');
    }

    // Validate page
    if (filters.page && filters.page < 1) {
      throw new Error('Page must be greater than 0');
    }
  }
}
