import { InterviewLogRepository } from '@/repositories/interview-log.repository';
import { 
  InterviewLogQueryParams, 
  InterviewLogResponse, 
  InterviewDetailResponse 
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
  async getInterviewLogs(params: InterviewLogQueryParams): Promise<InterviewLogResponse> {
    try {
      const result = await this.repository.getInterviewLogs(params);
      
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
   * Get single interview detail by server ID
   */
  async getInterviewDetail(serverId: number): Promise<InterviewDetailResponse> {
    try {
      const result = await this.repository.getInterviewDetail(serverId);
      
      if (!result) {
        throw new Error(`Interview with server ID ${serverId} not found`);
      }
      
      return result;
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        throw error;
      }
      throw new Error(`Failed to retrieve interview detail: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Validate query parameters and apply defaults
   */
  validateAndNormalizeParams(params: InterviewLogQueryParams): InterviewLogQueryParams {
    const normalized = { ...params };
    return normalized;
  }

  /**
   * Get available filter options for the interface
   */
  async getFilterOptions(): Promise<{
    interview_statuses: { value: number; label: string }[];
    qc_statuses: { value: number; label: string }[];
    audio_qc_options: { value: number; label: string }[];
  }> {
    return {
      interview_statuses: [
        { value: 0, label: 'Terminated' },
        { value: 10, label: 'Valid' },
        { value: 20, label: 'Rejected' },
        { value: 30, label: 'GPS Check Pending' },
        { value: 40, label: 'Under QC' },
        { value: 50, label: 'GPS Check Passed' },
        { value: 60, label: 'QC Completed' },
        { value: 70, label: 'Under Re-QC' },
        { value: 80, label: 'Re-QC Completed' },
        { value: 90, label: 'Remove From QC' }
      ],
      qc_statuses: [
        { value: 0, label: 'NA' },
        { value: 1, label: 'Pass' },
        { value: 2, label: 'Fail' },
        { value: 3, label: 'Pending' }
      ],
      audio_qc_options: [
        { value: 1, label: 'Survey Conversation can be heard' },
        { value: 2, label: 'Complete Blank Audios' },
        { value: 3, label: 'Irrelevant Audios' },
        { value: 4, label: 'Only the Interviewer voice can be heard' },
        { value: 5, label: 'Interviewer acting as respondent' },
        { value: 6, label: 'Only Background voice' },
        { value: 7, label: 'Inconclusive' },
        { value: 8, label: 'Pre Recorded Audios' }
      ]
    };
  }
}
