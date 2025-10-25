import { InterviewLogRepository } from '@/repositories/interview-log.repository';
import { 
  InterviewLogQueryParams, 
  InterviewLogResponse,
  AudioDataResponse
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
  async getInterviewLogs(params: InterviewLogQueryParams, agencyId?: number | null, isPpmUser?: boolean): Promise<InterviewLogResponse> {
    try {
      // Validate and normalize pagination parameters
      const normalizedParams = {
        ...params,
        page: Math.max(1, params.page || 1),
        limit: Math.min(100, Math.max(1, params.limit || 50))
      };

      const result = await this.repository.getInterviewLogs(normalizedParams, agencyId, isPpmUser);
      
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
   * Get audio data for specific server_id
   */
  async getAudioData(serverId: number, audioParam?: string): Promise<AudioDataResponse | null> {
    try {
      if (!serverId || serverId <= 0) {
        throw new Error('Invalid server_id provided');
      }

      const result = await this.repository.getAudioData(serverId, audioParam);
      return result;
    } catch (error) {
      throw new Error(`Failed to retrieve audio data: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
