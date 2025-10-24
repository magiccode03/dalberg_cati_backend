import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { executeCatiQuery } from '@/database/cati';
import { logger } from '@/utils/logger';
import {
  ICatiQcUnifiedUserStatisticsFilters,
  ICatiQcUnifiedUserStatisticsResponse,
  ICatiQcUnifiedUserItem,
  ICatiQcUnifiedAcStatistics,
  IPagination
} from '@/interfaces/cati-qc-unified-user-statistics.interfaces';

export class CatiQcUnifiedUserStatisticsRepository {
  /**
   * Get unified user statistics for CATI QC with date filtering
   */
  async getCatiQcUnifiedUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<ICatiQcUnifiedUserStatisticsResponse> {
    logger.debug('CatiQcUnifiedUserStatisticsRepository: Getting unified user statistics', { filters });

    try {
      const page = filters.page || 1;
      const pageSize = filters.limit || filters.page_size || 20;
      const offset = (page - 1) * pageSize;

      // Get total count first
      const totalCount = await this.getTotalUserCount(filters);

      // Get paginated user IDs
      const userIds = await this.getPaginatedUserIds(filters, pageSize, offset);

      if (userIds.length === 0) {
        return {
          data: [],
          pagination: {
            current_page: page,
            total_pages: Math.ceil(totalCount / pageSize),
            total_count: totalCount,
            page_size: pageSize,
            has_next: page < Math.ceil(totalCount / pageSize),
            has_previous: page > 1
          }
        };
      }

      // Get QC user statistics only (no telecaller statistics needed)
      const qcUserStats = await this.getQcUserStatistics(filters, userIds);

      // Format results (QC users only)
      const combinedResults = this.formatQcUserStatistics(qcUserStats, userIds);

      logger.info('CatiQcUnifiedUserStatisticsRepository: Data retrieved successfully', {
        totalCount,
        userIdsCount: userIds.length,
        qcUserCount: qcUserStats.length,
        combinedCount: combinedResults.length
      });

      return {
        data: combinedResults,
        pagination: {
          current_page: page,
          total_pages: Math.ceil(totalCount / pageSize),
          total_count: totalCount,
          page_size: pageSize,
          has_next: page < Math.ceil(totalCount / pageSize),
          has_previous: page > 1
        }
      };
    } catch (error) {
      logger.error('CatiQcUnifiedUserStatisticsRepository: Error getting unified user statistics', { error, filters });
      throw error;
    }
  }

  /**
   * Get total count of users matching filters
   */
  private async getTotalUserCount(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<number> {
    const conditions: string[] = [];
    const params: any[] = [];

    // Build where conditions
    this.buildWhereConditions(filters, conditions, params);

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT COUNT(DISTINCT tu.teleform_user_id) as total
      FROM teleform_user tu
      ${whereClause}
    `;

    const result = await executeCatiQuery<{ total: number }>(query, params);
    return result[0]?.total || 0;
  }

  /**
   * Get paginated user IDs
   */
  private async getPaginatedUserIds(filters: ICatiQcUnifiedUserStatisticsFilters, limit: number, offset: number): Promise<number[]> {
    const conditions: string[] = [];
    const params: any[] = [];

    // Build where conditions
    this.buildWhereConditions(filters, conditions, params);

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT DISTINCT tu.teleform_user_id
      FROM teleform_user tu
      ${whereClause}
      ORDER BY tu.teleform_user_id ASC
      LIMIT ? OFFSET ?
    `;

    const result = await executeCatiQuery<{ teleform_user_id: number }>(query, [...params, limit, offset]);
    return result.map(row => row.teleform_user_id);
  }


  /**
   * Get QC user statistics
   */
  private async getQcUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters, userIds: number[]): Promise<any[]> {
    if (userIds.length === 0) return [];

    const conditions: string[] = [];
    const params: any[] = [];

    // Add user ID filter
    const userIdPlaceholders = userIds.map(() => '?').join(',');
    conditions.push(`csci.qc_teleform_user_id IN (${userIdPlaceholders})`);
    params.push(...userIds);

    // Add other filters
    this.buildCatiWhereConditions(filters, conditions, params);

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT 
        csci.qc_teleform_user_id as user_id,
        tu.name as user_name,
        tu.mobile_number,
        tu.agency_id,
        tu.status,
        csci.ac_code,
        sma.ac_name,
        COUNT(*) as total_assigned,
        COUNT(CASE WHEN csci.qc_status = 1 THEN 1 END) as qc_pass,
        COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as qc_fail,
        COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as qc_pending
      FROM cati_survey_calling_interview csci
      LEFT JOIN teleform_user tu ON csci.qc_teleform_user_id = tu.teleform_user_id
      LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
      ${whereClause}
      GROUP BY csci.qc_teleform_user_id, tu.name, tu.mobile_number, tu.agency_id, tu.status, csci.ac_code, sma.ac_name
      ORDER BY csci.qc_teleform_user_id, csci.ac_code
    `;

    return await executeCatiQuery(query, params);
  }

  /**
   * Build where conditions for teleform_user table
   */
  private buildWhereConditions(filters: ICatiQcUnifiedUserStatisticsFilters, conditions: string[], params: any[]): void {
    if (filters.fill_form !== undefined) {
      conditions.push('tu.fill_form = ?');
      params.push(filters.fill_form);
    }

    if (filters.qc !== undefined) {
      conditions.push('tu.qc = ?');
      params.push(filters.qc);
    }

    if (filters.agency_id !== undefined) {
      conditions.push('tu.agency_id = ?');
      params.push(filters.agency_id);
    }

    if (filters.teleform_user_id !== undefined) {
      conditions.push('tu.teleform_user_id = ?');
      params.push(filters.teleform_user_id);
    }

    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
    }

    if (filters.search) {
      conditions.push('(tu.name LIKE ? OR tu.mobile_number LIKE ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }
  }

  /**
   * Build where conditions for cati_survey_calling_interview table
   */
  private buildCatiWhereConditions(filters: ICatiQcUnifiedUserStatisticsFilters, conditions: string[], params: any[]): void {
    if (filters.ac_code !== undefined) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    // Add QC completion date filtering
    if (filters.qc_complete_start_date) {
      conditions.push('DATE(csci.qc_complete_date) >= ?');
      params.push(filters.qc_complete_start_date);
    }

    if (filters.qc_complete_end_date) {
      conditions.push('DATE(csci.qc_complete_date) <= ?');
      params.push(filters.qc_complete_end_date);
    }
  }

  /**
   * Format QC user statistics (QC users only, no telecaller data)
   */
  private formatQcUserStatistics(qcUserStats: any[], userIds: number[]): ICatiQcUnifiedUserItem[] {
    const userMap = new Map<number, ICatiQcUnifiedUserItem>();

    // Process QC user statistics only
    qcUserStats.forEach(stat => {
      const userId = stat.user_id;
      if (!userMap.has(userId)) {
        userMap.set(userId, {
          user_id: userId,
          user_name: stat.user_name || '',
          mobile_number: stat.mobile_number || '',
          user_type: 'qc_user',
          agency_id: stat.agency_id,
          agency_name: null, // Agency name not available
          status: stat.status,
          total_qc_assigned: 0,
          total_qc_pass: 0,
          total_qc_fail: 0,
          total_qc_pending: 0,
          ac_wise_statistics: []
        });
      }

      const user = userMap.get(userId)!;
      user.total_qc_assigned += stat.total_assigned; // QC assigned count
      user.total_qc_pass += stat.qc_pass;
      user.total_qc_fail += stat.qc_fail;
      user.total_qc_pending += stat.qc_pending;

      user.ac_wise_statistics.push({
        ac_code: stat.ac_code,
        ac_name: stat.ac_name || '',
        qc_total_assigned: stat.total_assigned,
        qc_completed: stat.qc_pass + stat.qc_fail, // Completed = pass + fail
        qc_pass: stat.qc_pass,
        qc_fail: stat.qc_fail,
        qc_pending: stat.qc_pending
      });
    });

    // Return results in the order of userIds
    return userIds.map(userId => userMap.get(userId)).filter(Boolean) as ICatiQcUnifiedUserItem[];
  }
}
