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
  IInterviewMasterStats,
  IInterviewMasterUpdateData,
  IInterviewMasterUpdateResponse,
  IInterviewMasterUpdateForm,
  IUserACAssignment,
  IBulkACAssignmentResponse,
  IInterviewAssignedListResponse,
  IInterviewAssignedListQuery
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
        login_id: query.login_id?.trim() || undefined,
        fullname: query.fullname?.trim() || undefined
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

  /**
   * Get interview master data for update form
   */
  async getInterviewMasterForUpdate(user_id: number): Promise<IInterviewMasterUpdateForm | null> {
    try {
      logger.info('InterviewMastersService.getInterviewMasterForUpdate: Starting', { user_id });

      if (!user_id || user_id <= 0) {
        throw new Error('Invalid user ID');
      }

      const result = await this.interviewMastersRepository.getInterviewMasterForUpdate(user_id);

      if (result) {
        logger.info('InterviewMastersService.getInterviewMasterForUpdate: Success', {
          user_id,
          fullname: result.fullname,
          assigned_ac_count: result.assigned_ac.length
        });
      } else {
        logger.info('InterviewMastersService.getInterviewMasterForUpdate: Not found', { user_id });
      }

      return result;

    } catch (error) {
      logger.error('InterviewMastersService.getInterviewMasterForUpdate: Error', {
        error: error instanceof Error ? error.message : error,
        user_id
      });
      throw error;
    }
  }

  /**
   * Update interview master data and AC assignments
   */
  async updateInterviewMaster(user_id: number, updateData: IInterviewMasterUpdateData, agencyId?: number): Promise<IInterviewMasterUpdateResponse> {
    try {
      logger.info('InterviewMastersService.updateInterviewMaster: Starting', { user_id, updateData, agencyId });

      if (!user_id || user_id <= 0) {
        throw new Error('Invalid user ID');
      }

      // Validate update data
      if (Object.keys(updateData).length === 0) {
        throw new Error('No update data provided');
      }

      // Validate assigned_ac if provided
      if (updateData.assigned_ac !== undefined) {
        if (!Array.isArray(updateData.assigned_ac)) {
          throw new Error('assigned_ac must be an array');
        }
        
        // Validate AC codes are positive integers
        for (const ac_code of updateData.assigned_ac) {
          if (!Number.isInteger(ac_code) || ac_code <= 0) {
            throw new Error('All AC codes must be positive integers');
          }
        }
      }

      const result = await this.interviewMastersRepository.updateInterviewMaster(user_id, updateData, agencyId);

      logger.info('InterviewMastersService.updateInterviewMaster: Success', {
        user_id,
        agencyId,
        fullname: result.fullname,
        updated_fields: Object.keys(updateData),
        assigned_ac_count: result.assigned_ac.length
      });

      return result;

    } catch (error) {
      logger.error('InterviewMastersService.updateInterviewMaster: Error', {
        error: error instanceof Error ? error.message : error,
        user_id,
        agencyId,
        updateData
      });
      throw error;
    }
  }

  /**
   * Bulk assign ACs to multiple users
   */
  async bulkAssignACs(userAssignments: IUserACAssignment[]): Promise<IBulkACAssignmentResponse> {
    try {
      logger.info('InterviewMastersService.bulkAssignACs: Starting', {
        total_assignments: userAssignments.length
      });

      // Validate input
      if (!userAssignments || userAssignments.length === 0) {
        throw new Error('User assignments array cannot be empty');
      }

      // Validate each assignment
      for (const assignment of userAssignments) {
        if (!assignment.user_id || assignment.user_id <= 0) {
          throw new Error('Invalid user_id in assignment');
        }
        if (!Array.isArray(assignment.assigned_ac)) {
          throw new Error('assigned_ac must be an array');
        }
        if (assignment.assigned_ac.some(ac => !Number.isInteger(ac) || ac <= 0)) {
          throw new Error('All AC codes must be positive integers');
        }
      }

      const result = await this.interviewMastersRepository.bulkAssignACs(userAssignments);

      logger.info('InterviewMastersService.bulkAssignACs: Success', {
        total_processed: result.total_processed,
        successful: result.successful_assignments,
        failed: result.failed_assignments
      });

      return result;

    } catch (error) {
      logger.error('InterviewMastersService.bulkAssignACs: Error', {
        error: error instanceof Error ? error.message : error,
        userAssignments
      });
      throw error;
    }
  }

  /**
   * Get interview assigned list with AC assignments filtered by agency or user ID
   */
  async getInterviewAssignedList(agencyId?: number, userId?: number, isPpmUser?: boolean, searchParams?: IInterviewAssignedListQuery): Promise<IInterviewAssignedListResponse> {
    try {
      logger.info('InterviewMastersService.getInterviewAssignedList: Starting', { agencyId, userId, isPpmUser, searchParams });

      const result = await this.interviewMastersRepository.getInterviewAssignedList(agencyId, userId, isPpmUser, searchParams);

      logger.info('InterviewMastersService.getInterviewAssignedList: Success', {
        agencyId,
        userId,
        isPpmUser,
        searchParams,
        total_users_with_assignments: result.total
      });

      return result;

    } catch (error) {
      logger.error('InterviewMastersService.getInterviewAssignedList: Error', {
        agencyId,
        userId,
        isPpmUser,
        searchParams,
        error: error instanceof Error ? error.message : error
      });
      throw error;
    }
  }
}
