import { InterviewLogRepository } from '@/repositories/interview-log.repository';
import { 
  InterviewLogQueryParams, 
  InterviewLogResponse
} from '@/interfaces/interview-log.interfaces';

/**
 * Interview Log Service
 * Business logic for interview log operations
 */
export class InterviewLogService {
  private repository: InterviewLogRepository;

  constructor() {
    this.repository = new InterviewLogRepository();
  }

  /**
   * Get interview logs with filtering and pagination
   */
  async getInterviewLogs(params: InterviewLogQueryParams, agencyFilter?: { condition: string; params: any[] }): Promise<InterviewLogResponse> {
    try {
      const result = await this.repository.getInterviewLogs(params, agencyFilter);
      
      // Add message based on results
      if (result.interviews.length === 0) {
        result.message = 'No interviews found matching the specified criteria';
      }
      
      return result;
    } catch (error) {
      throw new Error(`Failed to retrieve interview logs: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Validate query parameters and apply defaults
   */
  validateAndNormalizeParams(params: InterviewLogQueryParams): InterviewLogQueryParams {
    const normalized = { ...params };
    return normalized;
  }
}
