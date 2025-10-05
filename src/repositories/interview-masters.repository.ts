/**
 * Interview Masters Repository
 * Data access layer for interviewer_user table operations
 * Database: convergentview_portal (main database)
 */

import { BaseRepository } from './base.repository';
import { 
  IInterviewMastersRepository,
  IInterviewMaster,
  IInterviewMastersListResponse,
  IInterviewMastersQuery,
  IInterviewMasterStats,
  IInterviewMasterDBResult
} from '@/interfaces/interview-masters.interfaces';

export class InterviewMastersRepository extends BaseRepository implements IInterviewMastersRepository {
  
  /**
   * Get all interview masters with pagination and filters
   */
  async getInterviewMasters(query: IInterviewMastersQuery): Promise<IInterviewMastersListResponse> {
    try {
      const { page = 1, limit = 20, search, is_active, login_id } = query;
      const offset = (page - 1) * limit;

      // Build WHERE conditions
      const whereConditions: string[] = [];
      const params: any[] = [];

      if (search) {
        whereConditions.push('(fullname LIKE ? OR login_id LIKE ?)');
        const searchTerm = `%${search}%`;
        params.push(searchTerm, searchTerm);
      }

      if (is_active !== undefined) {
        whereConditions.push('is_active = ?');
        params.push(is_active);
      }

      if (login_id) {
        whereConditions.push('login_id = ?');
        params.push(login_id);
      }

      const whereClause = this.buildWhereClause(whereConditions, []);

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total 
        FROM interviewer_user 
        ${whereClause}
      `;
      
      const countResult = await this.executeQueryOne<{ total: number }>(countQuery, params);
      const total = countResult?.total || 0;

      // Get paginated data
      const dataQuery = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          created_at,
          updated_at
        FROM interviewer_user 
        ${whereClause}
        ORDER BY id ASC
        ${this.buildLimitClause(limit, offset)}
      `;

      const data = await this.executeQuery<IInterviewMasterDBResult>(dataQuery, params);

      // Transform data
      const transformedData: IInterviewMaster[] = data.map(item => ({
        id: item.id,
        fullname: item.fullname,
        login_id: item.login_id,
        total_data_submitted: item.total_data_submitted,
        is_active: Boolean(item.is_active),
        created_at: item.created_at,
        updated_at: item.updated_at
      }));

      const total_pages = Math.ceil(total / limit);

      this.logInfo('getInterviewMasters', `Retrieved ${data.length} interview masters`, {
        total,
        page,
        limit,
        total_pages
      });

      return {
        total,
        page,
        limit,
        total_pages,
        data: transformedData
      };

    } catch (error) {
      this.logError('getInterviewMasters', error, { query });
      throw error;
    }
  }

  /**
   * Get interview master by ID
   */
  async getInterviewMasterById(id: number): Promise<IInterviewMaster | null> {
    try {
      this.validateId(id, 'Interview Master ID');

      const query = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          created_at,
          updated_at
        FROM interviewer_user 
        WHERE id = ?
      `;

      const result = await this.executeQueryOne<IInterviewMasterDBResult>(query, [id]);

      if (!result) {
        this.logInfo('getInterviewMasterById', `Interview master not found with ID: ${id}`);
        return null;
      }

      const transformed: IInterviewMaster = {
        id: result.id,
        fullname: result.fullname,
        login_id: result.login_id,
        total_data_submitted: result.total_data_submitted,
        is_active: Boolean(result.is_active),
        created_at: result.created_at,
        updated_at: result.updated_at
      };

      this.logInfo('getInterviewMasterById', `Retrieved interview master: ${result.fullname}`, { id });
      return transformed;

    } catch (error) {
      this.logError('getInterviewMasterById', error, { id });
      throw error;
    }
  }

  /**
   * Get interview master by login ID
   */
  async getInterviewMasterByLoginId(login_id: string): Promise<IInterviewMaster | null> {
    try {
      this.validateRequired(login_id, 'Login ID');

      const query = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          created_at,
          updated_at
        FROM interviewer_user 
        WHERE login_id = ?
      `;

      const result = await this.executeQueryOne<IInterviewMasterDBResult>(query, [login_id]);

      if (!result) {
        this.logInfo('getInterviewMasterByLoginId', `Interview master not found with login ID: ${login_id}`);
        return null;
      }

      const transformed: IInterviewMaster = {
        id: result.id,
        fullname: result.fullname,
        login_id: result.login_id,
        total_data_submitted: result.total_data_submitted,
        is_active: Boolean(result.is_active),
        created_at: result.created_at,
        updated_at: result.updated_at
      };

      this.logInfo('getInterviewMasterByLoginId', `Retrieved interview master: ${result.fullname}`, { login_id });
      return transformed;

    } catch (error) {
      this.logError('getInterviewMasterByLoginId', error, { login_id });
      throw error;
    }
  }

  /**
   * Get interview master statistics
   */
  async getInterviewMasterStats(): Promise<IInterviewMasterStats> {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_interviewers,
          SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active_interviewers,
          SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as inactive_interviewers,
          SUM(total_data_submitted) as total_data_submitted,
          AVG(total_data_submitted) as average_data_per_interviewer
        FROM interviewer_user
      `;

      const result = await this.executeQueryOne<{
        total_interviewers: number;
        active_interviewers: number;
        inactive_interviewers: number;
        total_data_submitted: number;
        average_data_per_interviewer: number;
      }>(query);

      if (!result) {
        throw new Error('Failed to retrieve interview master statistics');
      }

      const stats: IInterviewMasterStats = {
        total_interviewers: result.total_interviewers,
        active_interviewers: result.active_interviewers,
        inactive_interviewers: result.inactive_interviewers,
        total_data_submitted: result.total_data_submitted,
        average_data_per_interviewer: Number(result.average_data_per_interviewer.toFixed(2))
      };

      this.logInfo('getInterviewMasterStats', 'Retrieved interview master statistics', stats);
      return stats;

    } catch (error) {
      this.logError('getInterviewMasterStats', error);
      throw error;
    }
  }

  /**
   * Search interview masters by name or login ID
   */
  async searchInterviewMasters(searchTerm: string, limit: number = 10): Promise<IInterviewMaster[]> {
    try {
      this.validateRequired(searchTerm, 'Search term');

      const query = `
        SELECT 
          id,
          fullname,
          login_id,
          total_data_submitted,
          is_active,
          created_at,
          updated_at
        FROM interviewer_user 
        WHERE (fullname LIKE ? OR login_id LIKE ?)
        ORDER BY id ASC
        LIMIT ?
      `;

      const searchPattern = `%${searchTerm}%`;
      const results = await this.executeQuery<IInterviewMasterDBResult>(query, [searchPattern, searchPattern, limit]);

      const transformed: IInterviewMaster[] = results.map(item => ({
        id: item.id,
        fullname: item.fullname,
        login_id: item.login_id,
        total_data_submitted: item.total_data_submitted,
        is_active: Boolean(item.is_active),
        created_at: item.created_at,
        updated_at: item.updated_at
      }));

      this.logInfo('searchInterviewMasters', `Found ${results.length} interview masters for search: ${searchTerm}`);
      return transformed;

    } catch (error) {
      this.logError('searchInterviewMasters', error, { searchTerm, limit });
      throw error;
    }
  }
}
