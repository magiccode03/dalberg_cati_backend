/**
 * Interview List Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for Interview List functionality
 */

import { 
  IInterviewListService,
  IInterviewListResponse,
  IInterviewListFilters
} from '@/interfaces/dataquality/interview-list.interfaces';
import { InterviewListRepository } from '@/repositories/dataquality/interview-list.repository';
import { logger } from '@/utils/logger';

export class InterviewListService implements IInterviewListService {
  private interviewListRepository: InterviewListRepository;

  constructor() {
    this.interviewListRepository = new InterviewListRepository();
  }

  async getInterviewList(filters: IInterviewListFilters): Promise<IInterviewListResponse> {
    try {
      logger.info('InterviewListService: Getting interview list information', {
        filters: {
          server_id: filters.server_id,
          interview_date: filters.interview_date,
          ac_code: filters.ac_code,
          interviewer_id: filters.interviewer_id,
          qc_id: filters.qc_id,
          audio_qc_status: filters.audio_qc_status,
          qc_scenario_color: filters.qc_scenario_color,
          agency_id: filters.agency_id
        }
      });

      const result = await this.interviewListRepository.getInterviewList(filters);

      logger.info('InterviewListService: Successfully retrieved interview list data', {
        totalCount: result.pagination.totalCount,
        returnedCount: result.data.length,
        pagination: result.pagination
      });

      return result;
    } catch (error) {
      logger.error('Service Error in getInterviewList:', error);
      throw error;
    }
  }
}
