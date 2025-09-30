/**
 * Interview Date Wise Report Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for Interview Date Wise Report functionality
 */

import { 
  IInterviewDateWiseService,
  IInterviewDateWiseResponse,
  IInterviewDateWiseFilters
} from '@/interfaces/dataquality/interview-date-wise.interfaces';
import { InterviewDateWiseRepository } from '@/repositories/dataquality/interview-date-wise.repository';
import { logger } from '@/utils/logger';

export class InterviewDateWiseService implements IInterviewDateWiseService {
  private interviewDateWiseRepository: InterviewDateWiseRepository;

  constructor() {
    this.interviewDateWiseRepository = new InterviewDateWiseRepository();
  }

  async getInterviewDateWiseReport(filters: IInterviewDateWiseFilters): Promise<IInterviewDateWiseResponse> {
    try {
      logger.info('InterviewDateWiseService: Getting interview date wise report information', {
        filters: {
          // No filters needed as per MD file - endpoint returns all interview dates with comprehensive statistics
        }
      });

      const result = await this.interviewDateWiseRepository.getInterviewDateWiseReport(filters);

      logger.info('InterviewDateWiseService: Successfully retrieved interview date wise report', {
        totalCount: result.pagination.totalCount,
        returnedCount: result.data.length,
        pagination: result.pagination
      });

      return result;
    } catch (error) {
      logger.error('Service Error in getInterviewDateWiseReport:', error);
      throw error;
    }
  }
}
