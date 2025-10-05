/**
 * Interview Masters Service
 * Business logic layer for interviewer_user operations
 */

import { logger } from '@/utils/logger';
import { InterviewMastersRepository } from '@/repositories/interview-masters.repository';
import { 
  IInterviewMastersService,
  IInterviewMaster,
  IInterviewMastersListResponse,
  IInterviewMastersQuery,
  IInterviewMasterStats
} from '@/interfaces/interview-masters.interfaces';

export class InterviewMastersService implements IInterviewMastersService {
  private interviewMastersRepository: InterviewMastersRepository;

  constructor() {
    this.interviewMastersRepository = new InterviewMastersRepository();
  }

  /**
   * Get all interview masters with pagination and filters
   */
  async getInterviewMasters(query: IInterviewMastersQuery): Promise<IInterviewMastersListResponse> {
    try {
      logger.info('InterviewMastersService.getInterviewMasters: Starting', { query });

      // Validate and sanitize query parameters
      const sanitizedQuery: IInterviewMastersQuery = {
        page: Math.max(1, query.page || 1),
        limit: Math.min(100, Math.max(1, query.limit || 20)),
        search: query.search?.trim() || undefined,
        is_active: query.is_active,
        login_id: query.login_id?.trim() || undefined
      };

      const result = await this.interviewMastersRepository.getInterviewMasters(sanitizedQuery);

      logger.info('InterviewMastersService.getInterviewMasters: Success', {
        total: result.total,
        page: result.page,
        limit: result.limit,
        returned: result.data.length
      });

      return result;

    } catch (error) {
      logger.error('InterviewMastersService.getInterviewMasters: Error', {
        error: error instanceof Error ? error.message : error,
        query
      });
      throw error;
    }
  }

  /**
   * Get interview master by ID
   */
  async getInterviewMasterById(id: number): Promise<IInterviewMaster | null> {
    try {
      logger.info('InterviewMastersService.getInterviewMasterById: Starting', { id });

      if (!id || id <= 0) {
        throw new Error('Invalid interview master ID');
      }

      const result = await this.interviewMastersRepository.getInterviewMasterById(id);

      if (result) {
        logger.info('InterviewMastersService.getInterviewMasterById: Success', {
          id,
          fullname: result.fullname
        });
      } else {
        logger.info('InterviewMastersService.getInterviewMasterById: Not found', { id });
      }

      return result;

    } catch (error) {
      logger.error('InterviewMastersService.getInterviewMasterById: Error', {
        error: error instanceof Error ? error.message : error,
        id
      });
      throw error;
    }
  }

  /**
   * Get interview master by login ID
   */
  async getInterviewMasterByLoginId(login_id: string): Promise<IInterviewMaster | null> {
    try {
      logger.info('InterviewMastersService.getInterviewMasterByLoginId: Starting', { login_id });

      if (!login_id || login_id.trim().length === 0) {
        throw new Error('Login ID is required');
      }

      const result = await this.interviewMastersRepository.getInterviewMasterByLoginId(login_id.trim());

      if (result) {
        logger.info('InterviewMastersService.getInterviewMasterByLoginId: Success', {
          login_id,
          fullname: result.fullname
        });
      } else {
        logger.info('InterviewMastersService.getInterviewMasterByLoginId: Not found', { login_id });
      }

      return result;

    } catch (error) {
      logger.error('InterviewMastersService.getInterviewMasterByLoginId: Error', {
        error: error instanceof Error ? error.message : error,
        login_id
      });
      throw error;
    }
  }

  /**
   * Get interview master statistics
   */
  async getInterviewMasterStats(): Promise<IInterviewMasterStats> {
    try {
      logger.info('InterviewMastersService.getInterviewMasterStats: Starting');

      const result = await this.interviewMastersRepository.getInterviewMasterStats();

      logger.info('InterviewMastersService.getInterviewMasterStats: Success', result);
      return result;

    } catch (error) {
      logger.error('InterviewMastersService.getInterviewMasterStats: Error', {
        error: error instanceof Error ? error.message : error
      });
      throw error;
    }
  }

  /**
   * Search interview masters by name or login ID
   */
  async searchInterviewMasters(searchTerm: string, limit: number = 10): Promise<IInterviewMaster[]> {
    try {
      logger.info('InterviewMastersService.searchInterviewMasters: Starting', { searchTerm, limit });

      if (!searchTerm || searchTerm.trim().length === 0) {
        throw new Error('Search term is required');
      }

      if (limit <= 0 || limit > 50) {
        throw new Error('Limit must be between 1 and 50');
      }

      const result = await this.interviewMastersRepository.searchInterviewMasters(searchTerm.trim(), limit);

      logger.info('InterviewMastersService.searchInterviewMasters: Success', {
        searchTerm,
        limit,
        found: result.length
      });

      return result;

    } catch (error) {
      logger.error('InterviewMastersService.searchInterviewMasters: Error', {
        error: error instanceof Error ? error.message : error,
        searchTerm,
        limit
      });
      throw error;
    }
  }
}
