import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { executeCatiQuery } from '@/database/cati';
import { logger } from '@/utils/logger';
import {
  ICatiQcUnifiedUserStatisticsFilters,
  ICatiQcUnifiedUserStatisticsResponse,
  ICatiQcUnifiedUserItem,
  ICatiQcUnifiedAcStatistics,
  IPagination,
  ICatiQcUnifiedUserStatisticsDetailsResponse,
  ICatiQcUnifiedUserStatisticsDetailsItem,
  ICatiQcUnifiedUserStatisticsDetailsFilters,
  ICatiQcUnifiedUserItemSummary
} from '@/interfaces/cati-qc-unified-user-statistics.interfaces';
import { externalApiConfig } from '@/config/environment';


export class CatiQcUnifiedUserStatisticsRepository {
  /**
   * Get unified user statistics for CATI QC with date filtering
   */
  async getCatiQcUnifiedUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<ICatiQcUnifiedUserStatisticsResponse> {
    logger.debug('CatiQcUnifiedUserStatisticsRepository: Getting unified user statistics', { filters });

    try {
      const page = filters.page || 1;
      // Ensure limit is a number and enforce maximum limit of 1000
      let pageSize = filters.limit || filters.page_size || 20;
      pageSize = Math.min(Number(pageSize), 1000); // Maximum 1000 records
      pageSize = Math.max(1, Math.floor(pageSize)); // Ensure it's at least 1 and an integer
      const offset = Math.max(0, Math.floor((page - 1) * pageSize)); // Ensure offset is non-negative integer

      // Get total count first
      const totalCount = await this.getTotalUserCount(filters);

      // Get paginated user IDs
      const userIds = await this.getPaginatedUserIds(filters, pageSize, offset);
      const emptySummary: ICatiQcUnifiedUserItemSummary = {
        overall_total_qc_assigned: 0,
        overall_total_qc_pass: 0,
        overall_total_qc_fail: 0,
        overall_total_qc_pending: 0,
        overall_total_qc_completed: 0
      };


      if (userIds.length === 0) {
        return {
          summary: emptySummary,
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

      // Get user details for all paginated users
      const userDetails = await this.getUserDetails(userIds);

      // Get QC user statistics only (no telecaller statistics needed)
      const qcUserStats = await this.getQcUserStatistics(filters, userIds);

      // Get QC log time window (min/max created_at) from cati_survey_qc_log per QC user
      // Respect date filters if provided (e.g., "yesterday")
      const qcTimeWindowMap = await this.getQcLogTimeWindow(filters, userIds);

      // Format results (QC users only) - includes users with zero statistics
      // const combinedResults = this.formatQcUserStatistics(qcUserStats, userIds, userDetails, qcTimeWindowMap);

      // logger.info('CatiQcUnifiedUserStatisticsRepository: Data retrieved successfully', {
      //   totalCount,
      //   userIdsCount: userIds.length,
      //   qcUserCount: qcUserStats.length,
      //   combinedCount: combinedResults.length
      // });

      // return {
      //   data: combinedResults,
      //   pagination: {
      //     current_page: page,
      //     total_pages: Math.ceil(totalCount / pageSize),
      //     total_count: totalCount,
      //     page_size: pageSize,
      //     has_next: page < Math.ceil(totalCount / pageSize),
      //     has_previous: page > 1
      //   }
      // };

      const { data, summary } =
        this.formatQcUserStatistics(qcUserStats, userIds, userDetails, qcTimeWindowMap);

      return {
        summary,
        data,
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
   * Get unified user statistics for Data Entry users
   */
  async getCatiDataEntryUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<any> {
    logger.debug('CatiQcUnifiedUserStatisticsRepository: Getting data-entry user statistics', { filters });

    try {
      const page = filters.page || 1;
      let pageSize = filters.limit || filters.page_size || 20;
      pageSize = Math.min(Number(pageSize), 1000);
      pageSize = Math.max(1, Math.floor(pageSize));
      const offset = Math.max(0, Math.floor((page - 1) * pageSize));

      const totalCount = await this.getTotalDataEntryUserCount(filters);
      const userIds = await this.getPaginatedDataEntryUserIds(filters, pageSize, offset);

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

      const userDetails = await this.getUserDetails(userIds);

      const dataEntryStats = await this.getDataEntryUserStatistics(filters, userIds);

      // Format results similar to QC formatting but for data-entry
      const userMap = new Map<number, any>();
      userIds.forEach(userId => {
        const detail = userDetails.get(userId);
        if (detail) {
          userMap.set(userId, {
            user_id: userId,
            user_name: detail.user_name || '',
            mobile_number: detail.mobile_number || '',
            user_type: 'data_entry_user',
            agency_id: detail.agency_id,
            agency_name: null,
            status: detail.status,
            total_assigned: 0,
            total_complete: 0,
            total_pending: 0,
            ac_wise_statistics: []
          });
        }
      });

      dataEntryStats.forEach((stat: any) => {
        const userId = stat.user_id;
        if (!userMap.has(userId)) return;
        const user = userMap.get(userId);
        user.total_assigned += stat.total_assigned;
        user.total_complete += stat.total_complete;
        user.total_pending += stat.total_pending;
        user.ac_wise_statistics.push({
          ac_code: stat.ac_code,
          ac_name: stat.ac_name || '',
          total_assigned: stat.total_assigned,
          total_complete: stat.total_complete,
          total_pending: stat.total_pending
        });
      });

      const combinedResults = userIds.map(id => userMap.get(id)).filter(Boolean);
      const summary = {
        overall_total_assigned: 0,
        overall_total_complete: 0,
        overall_total_pending: 0
      };

      dataEntryStats.forEach((stat: any) => {
        summary.overall_total_assigned += Number(stat.total_assigned || 0);
        summary.overall_total_complete += Number(stat.total_complete || 0);
        summary.overall_total_pending += Number(stat.total_pending || 0);
      });


      logger.info('CatiQcUnifiedUserStatisticsRepository: Data-entry data retrieved successfully', {
        totalCount,
        userIdsCount: userIds.length,
        dataEntryCount: dataEntryStats.length,
        combinedCount: combinedResults.length
      });

      return {
        summary,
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
      logger.error('CatiQcUnifiedUserStatisticsRepository: Error getting data-entry user statistics', { error, filters });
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
   * Get total count of data-entry users matching filters
   */
  private async getTotalDataEntryUserCount(filters: ICatiQcUnifiedUserStatisticsFilters): Promise<number> {
    const conditions: string[] = [];
    const params: any[] = [];

    this.buildWhereConditionsForDataEntry(filters, conditions, params);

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

    // Ensure limit and offset are integers (MySQL LIMIT/OFFSET must be integers)
    const limitInt = Math.floor(Math.max(1, limit));
    const offsetInt = Math.floor(Math.max(0, offset));

    const query = `
      SELECT DISTINCT tu.teleform_user_id
      FROM teleform_user tu
      ${whereClause}
      ORDER BY tu.teleform_user_id ASC
      LIMIT ${limitInt} OFFSET ${offsetInt}
    `;

    // Use limit/offset directly in query string since MySQL requires them as literals
    // Parameters are already sanitized as integers above
    const result = await executeCatiQuery<{ teleform_user_id: number }>(query, params);
    return result.map(row => row.teleform_user_id);
  }

  /**
   * Get paginated user IDs for data-entry users
   */
  private async getPaginatedDataEntryUserIds(filters: ICatiQcUnifiedUserStatisticsFilters, limit: number, offset: number): Promise<number[]> {
    const conditions: string[] = [];
    const params: any[] = [];

    this.buildWhereConditionsForDataEntry(filters, conditions, params);

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const limitInt = Math.floor(Math.max(1, limit));
    const offsetInt = Math.floor(Math.max(0, offset));

    const query = `
      SELECT DISTINCT tu.teleform_user_id
      FROM teleform_user tu
      ${whereClause}
      ORDER BY tu.teleform_user_id ASC
      LIMIT ${limitInt} OFFSET ${offsetInt}
    `;

    const result = await executeCatiQuery<{ teleform_user_id: number }>(query, params);
    return result.map(row => row.teleform_user_id);
  }


  /**
   * Get user details for paginated user IDs
   */
  private async getUserDetails(userIds: number[]): Promise<Map<number, any>> {
    if (userIds.length === 0) return new Map();

    const userIdPlaceholders = userIds.map(() => '?').join(',');
    const query = `
      SELECT 
        tu.teleform_user_id as user_id,
        tu.name as user_name,
        tu.mobile_number,
        tu.agency_id,
        tu.status
      FROM teleform_user tu
      WHERE tu.teleform_user_id IN (${userIdPlaceholders})
    `;

    const results = await executeCatiQuery<any>(query, userIds);
    const userMap = new Map<number, any>();

    results.forEach((row: any) => {
      userMap.set(row.user_id, {
        user_id: row.user_id,
        user_name: row.user_name || '',
        mobile_number: row.mobile_number || '',
        agency_id: row.agency_id,
        status: row.status
      });
    });

    return userMap;
  }

  /**
   * Get QC user statistics
   * Note: total_assigned and qc_pending are calculated WITHOUT date filters
   *       qc_pass and qc_fail are calculated WITH date filters
   */
  private async getQcUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters, userIds: number[]): Promise<any[]> {
    if (userIds.length === 0) return [];

    // Build base conditions (without date filters) for total_assigned and qc_pending
    const baseConditions: string[] = [];
    const baseParams: any[] = [];

    // Add user ID filter
    const userIdPlaceholders = userIds.map(() => '?').join(',');
    baseConditions.push(`csci.qc_teleform_user_id IN (${userIdPlaceholders})`);
    baseParams.push(...userIds);

    // Add other filters (but NOT date filters)
    this.buildCatiWhereConditionsWithoutDate(filters, baseConditions, baseParams);

    // Build conditions WITH date filters for qc_pass and qc_fail
    const dateFilteredConditions: string[] = [...baseConditions];
    const dateFilteredParams: any[] = [...baseParams];

    // Add date filters for pass/fail counts
    if (filters.qc_complete_start_date) {
      dateFilteredConditions.push('DATE(csci.qc_complete_date) >= ?');
      dateFilteredParams.push(filters.qc_complete_start_date);
    }

    if (filters.qc_complete_end_date) {
      dateFilteredConditions.push('DATE(csci.qc_complete_date) <= ?');
      dateFilteredParams.push(filters.qc_complete_end_date);
    }

    const baseWhereClause = baseConditions.length > 0 ? `WHERE ${baseConditions.join(' AND ')}` : '';
    const dateFilteredWhereClause = dateFilteredConditions.length > 0 ? `WHERE ${dateFilteredConditions.join(' AND ')}` : '';

    // Use a subquery approach: calculate total_assigned and qc_pending from base query,
    // and qc_pass/qc_fail from date-filtered query, then join them
    const query = `
      SELECT 
        base.user_id,
        base.user_name,
        base.mobile_number,
        base.agency_id,
        base.status,
        base.ac_code,
        base.ac_name,
        base.total_assigned,
        base.qc_pending,
        COALESCE(filtered.qc_pass, 0) as qc_pass,
        COALESCE(filtered.qc_fail, 0) as qc_fail
      FROM (
        SELECT 
          csci.qc_teleform_user_id as user_id,
          tu.name as user_name,
          tu.mobile_number,
          tu.agency_id,
          tu.status,
          csci.ac_code,
          sma.ac_name,
          COUNT(*) as total_assigned,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as qc_pending
        FROM cati_survey_calling_interview csci
        LEFT JOIN teleform_user tu ON csci.qc_teleform_user_id = tu.teleform_user_id
        LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
        ${baseWhereClause}
        GROUP BY csci.qc_teleform_user_id, tu.name, tu.mobile_number, tu.agency_id, tu.status, csci.ac_code, sma.ac_name
      ) base
      LEFT JOIN (
        SELECT 
          csci.qc_teleform_user_id as user_id,
          csci.ac_code,
          COUNT(CASE WHEN csci.qc_status = 1 THEN 1 END) as qc_pass,
          COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as qc_fail
        FROM cati_survey_calling_interview csci
        LEFT JOIN teleform_user tu ON csci.qc_teleform_user_id = tu.teleform_user_id
        LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
        ${dateFilteredWhereClause}
        GROUP BY csci.qc_teleform_user_id, csci.ac_code
      ) filtered ON base.user_id = filtered.user_id AND base.ac_code = filtered.ac_code
      ORDER BY base.user_id, base.ac_code
    `;

    // Combine params: base params for first subquery, then date-filtered params (which includes base + date filters) for second subquery
    // Since dateFilteredParams already includes baseParams, we need to pass them separately
    // First subquery uses baseParams, second subquery uses dateFilteredParams
    const allParams = [...baseParams, ...dateFilteredParams];

    return await executeCatiQuery(query, allParams);
  }

  /**
   * Get QC log min/max created_at per QC user from cati_survey_qc_log
   * Returns a map of user_id -> { start_time, end_time }
   */
  private async getQcLogTimeWindow(
    filters: ICatiQcUnifiedUserStatisticsFilters,
    userIds: number[]
  ): Promise<Map<number, { start_time: string | null; end_time: string | null }>> {
    const resultMap = new Map<number, { start_time: string | null; end_time: string | null }>();
    if (userIds.length === 0) return resultMap;

    const placeholders = userIds.map(() => '?').join(',');
    const whereParts: string[] = [`qc_teleform_user_id IN (${placeholders})`];
    const params: any[] = [...userIds];

    // Apply date filters if provided
    if (filters.qc_complete_start_date && filters.qc_complete_end_date) {
      whereParts.push('DATE(created_at) BETWEEN ? AND ?');
      params.push(filters.qc_complete_start_date, filters.qc_complete_end_date);
    } else if (filters.qc_complete_start_date) {
      whereParts.push('DATE(created_at) >= ?');
      params.push(filters.qc_complete_start_date);
    } else if (filters.qc_complete_end_date) {
      whereParts.push('DATE(created_at) <= ?');
      params.push(filters.qc_complete_end_date);
    }

    const whereClause = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    const query = `
      SELECT
        qc_teleform_user_id AS user_id,
        MIN(created_at) AS start_time,
        MAX(created_at) AS end_time
      FROM cati_survey_qc_log
      ${whereClause}
      GROUP BY qc_teleform_user_id
    `;

    const rows = await executeCatiQuery<{ user_id: number; start_time: string | null; end_time: string | null }>(query, params);
    rows.forEach(row => {
      resultMap.set(row.user_id, {
        start_time: row.start_time,
        end_time: row.end_time,
      });
    });
    return resultMap;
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
   * Build where conditions specifically for data-entry user listing (teleform_user table)
   * Defaults to data_entry=1 (only active data-entry users)
   */
  private buildWhereConditionsForDataEntry(filters: ICatiQcUnifiedUserStatisticsFilters, conditions: string[], params: any[]): void {
    // Always default to data_entry=1 unless explicitly set to 0
    // This ensures data-entry endpoint only shows data-entry users
    const dataEntry = filters.fill_form !== undefined ? filters.fill_form : 1;
    conditions.push('tu.data_entry = ?');
    params.push(dataEntry);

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
   * Build where conditions for cati_survey_calling_interview table for data-entry stats
   */
  private buildCatiWhereConditionsForDataEntry(filters: ICatiQcUnifiedUserStatisticsFilters, conditions: string[], params: any[]): void {
    if (filters.ac_code !== undefined) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
    }

    // Add data-entry completion date filtering (same as qc_complete_date for QC)
    if (filters.data_entry_start_date) {
      conditions.push('DATE(csci.data_entry_complete_date) >= ?');
      params.push(filters.data_entry_start_date);
    }

    if (filters.data_entry_end_date) {
      conditions.push('DATE(csci.data_entry_complete_date) <= ?');
      params.push(filters.data_entry_end_date);
    }
  }

  /**
   * Build where conditions for cati_survey_calling_interview table WITHOUT date filters for data-entry
   */
  private buildCatiWhereConditionsForDataEntryWithoutDate(filters: ICatiQcUnifiedUserStatisticsFilters, conditions: string[], params: any[]): void {
    if (filters.ac_code !== undefined) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
    }

    // Note: Date filters intentionally NOT included here
    // They are applied separately if provided
  }

  /**
   * Get data-entry user statistics aggregated per user and AC
   * Applies date filters if provided (data_entry_start_date, data_entry_end_date)
   */
  private async getDataEntryUserStatistics(filters: ICatiQcUnifiedUserStatisticsFilters, userIds: number[]): Promise<any[]> {
    if (userIds.length === 0) return [];

    const userIdPlaceholders = userIds.map(() => '?').join(',');
    const baseConditions: string[] = [];
    const baseParams: any[] = [];

    baseConditions.push(`csci.data_entry_user IN (${userIdPlaceholders})`);
    baseParams.push(...userIds);

    this.buildCatiWhereConditionsForDataEntry(filters, baseConditions, baseParams);

    // Build conditions WITH date filters for completion counts
    const dateFilteredConditions: string[] = [...baseConditions];
    const dateFilteredParams: any[] = [...baseParams];

    // Add date filters if provided
    if (filters.data_entry_start_date) {
      dateFilteredConditions.push('DATE(csci.data_entry_complete_date) >= ?');
      dateFilteredParams.push(filters.data_entry_start_date);
    }

    if (filters.data_entry_end_date) {
      dateFilteredConditions.push('DATE(csci.data_entry_complete_date) <= ?');
      dateFilteredParams.push(filters.data_entry_end_date);
    }

    const baseWhereClause = baseConditions.length > 0 ? `WHERE ${baseConditions.join(' AND ')}` : '';
    const dateFilteredWhereClause = dateFilteredConditions.length > 0 ? `WHERE ${dateFilteredConditions.join(' AND ')}` : '';

    const query = `
      SELECT
        base.user_id,
        base.user_name,
        base.mobile_number,
        base.agency_id,
        base.status,
        base.ac_code,
        base.ac_name,
        base.total_assigned,
        COALESCE(filtered.total_complete, 0) as total_complete,
        COALESCE(filtered.total_pending, 0) as total_pending
      FROM (
        SELECT
          csci.data_entry_user as user_id,
          tu.name as user_name,
          tu.mobile_number,
          tu.agency_id,
          tu.status,
          csci.ac_code,
          sma.ac_name,
          COUNT(*) as total_assigned
        FROM cati_survey_calling_interview csci
        LEFT JOIN teleform_user tu ON csci.data_entry_user = tu.teleform_user_id
        LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
        ${baseWhereClause}
        GROUP BY csci.data_entry_user, csci.ac_code
      ) base
      LEFT JOIN (
        SELECT
          csci.data_entry_user as user_id,
          csci.ac_code,
          COUNT(CASE WHEN csci.data_entry_status = 1 THEN 1 END) as total_complete,
          COUNT(CASE WHEN csci.data_entry_status = 0 THEN 1 END) as total_pending
        FROM cati_survey_calling_interview csci
        LEFT JOIN teleform_user tu ON csci.data_entry_user = tu.teleform_user_id
        LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
        ${dateFilteredWhereClause}
        GROUP BY csci.data_entry_user, csci.ac_code
      ) filtered ON base.user_id = filtered.user_id AND base.ac_code = filtered.ac_code
      ORDER BY base.user_id, base.ac_code
    `;

    const allParams = [...baseParams, ...dateFilteredParams];
    const result = await executeCatiQuery<any>(query, allParams);
    return result;
  }

  private generateAudioUrl(audioFile: string | null): string | null {
    if (!audioFile) {
      return null;
    }

    const { baseUrl, userId, token } = externalApiConfig.sarvCtc;
    const trimmedBase = (baseUrl || '').replace(/\/$/, '');
    const normalizedBase = trimmedBase.includes('/Audio/v1')
      ? trimmedBase
      : trimmedBase.includes('/v2')
        ? trimmedBase.replace(/\/v2$/, '/Audio/v1')
        : `${trimmedBase}/Audio/v1`;

    const audioData = JSON.stringify({ userId, token, file: audioFile });
    return `${normalizedBase}/recording?data=${audioData}`;
  }

  /**
   * Build where conditions for cati_survey_calling_interview table
   */
  private buildCatiWhereConditions(filters: ICatiQcUnifiedUserStatisticsFilters, conditions: string[], params: any[]): void {
    if (filters.ac_code !== undefined) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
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
   * Build where conditions for cati_survey_calling_interview table WITHOUT date filters
   * Used for calculating total_assigned and qc_pending
   */
  private buildCatiWhereConditionsWithoutDate(filters: ICatiQcUnifiedUserStatisticsFilters, conditions: string[], params: any[]): void {
    if (filters.ac_code !== undefined) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    if (filters.status !== undefined) {
      conditions.push('tu.status = ?');
      params.push(filters.status);
    }

    // Note: Date filters are intentionally NOT included here
    // They are applied separately for qc_pass and qc_fail calculations
  }

  /**
   * Format QC user statistics (QC users only, no telecaller data)
   * Includes all paginated users, even if they have zero statistics
   */
  private formatQcUserStatistics(
    qcUserStats: any[],
    userIds: number[],
    userDetails: Map<number, any>,
    qcTimeWindowMap: Map<number, { start_time: string | null; end_time: string | null }>
  ): {
    data: ICatiQcUnifiedUserItem[];
    summary: ICatiQcUnifiedUserItemSummary;
  } {
    const userMap = new Map<number, ICatiQcUnifiedUserItem>();

    // Initialize all users with zero statistics (ensures all paginated users are included)
    userIds.forEach(userId => {
      const userDetail = userDetails.get(userId);
      if (userDetail) {
        userMap.set(userId, {
          user_id: userId,
          user_name: userDetail.user_name || '',
          mobile_number: userDetail.mobile_number || '',
          user_type: 'qc_user',
          agency_id: userDetail.agency_id,
          agency_name: null, // Agency name not available
          status: userDetail.status,
          total_qc_assigned: 0,
          total_qc_pass: 0,
          total_qc_fail: 0,
          total_qc_pending: 0,
          total_qc_completed: 0,
          ac_wise_statistics: []
        });
        const timeWindow = qcTimeWindowMap.get(userId);
        if (timeWindow) {
          const userRef: any = userMap.get(userId);
          if (userRef) {
            userRef.start_time = timeWindow.start_time || null;
            userRef.end_time = timeWindow.end_time || null;
          }
        }
      }
    });

    // Process QC user statistics and update the map
    qcUserStats.forEach(stat => {
      const userId = stat.user_id;
      if (!userMap.has(userId)) {
        // User not in paginated list, skip (shouldn't happen, but safety check)
        return;
      }

      const user = userMap.get(userId)!;
      user.total_qc_assigned += stat.total_assigned; // QC assigned count
      user.total_qc_pass += stat.qc_pass;
      user.total_qc_fail += stat.qc_fail;
      user.total_qc_pending += stat.qc_pending;
      user.total_qc_completed += stat.qc_pass + stat.qc_fail;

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
    const summary = {
      overall_total_qc_assigned: 0,
      overall_total_qc_pass: 0,
      overall_total_qc_fail: 0,
      overall_total_qc_pending: 0,
      overall_total_qc_completed: 0
    };

    qcUserStats.forEach((stat: any) => {
      summary.overall_total_qc_assigned += Number(stat.total_assigned || 0);
      summary.overall_total_qc_pass += Number(stat.qc_pass || 0);
      summary.overall_total_qc_fail += Number(stat.qc_fail || 0);
      summary.overall_total_qc_pending += Number(stat.qc_pending || 0);
      summary.overall_total_qc_completed += Number(stat.qc_pass + stat.qc_fail || 0);
    });

    // Return results in the order of userIds (all users, including those with zero statistics)
    // return userIds.map(userId => userMap.get(userId)).filter(Boolean) as ICatiQcUnifiedUserItem[];
    return {
      data: userIds
        .map(userId => userMap.get(userId))
        .filter(Boolean) as ICatiQcUnifiedUserItem[],
      summary
    };

  }

  /**
   * Get detailed interview list for a specific QC user
   * Returns all cati_survey_calling_interview forms filled by the QC user
   */
  async getCatiQcUnifiedUserStatisticsDetails(
    filters: ICatiQcUnifiedUserStatisticsDetailsFilters
  ): Promise<ICatiQcUnifiedUserStatisticsDetailsResponse> {
    logger.debug('CatiQcUnifiedUserStatisticsRepository: Getting unified user statistics details', { filters });

    try {
      const page = filters.page || 1;
      let limit = filters.limit || 20;
      limit = Math.min(Number(limit), 1000);
      limit = Math.max(1, Math.floor(limit));
      const offset = Math.max(0, Math.floor((page - 1) * limit));

      const totalQuery = `
        SELECT COUNT(*) AS total
        FROM (
          SELECT csci.id
          FROM cati_survey_calling_interview csci
          INNER JOIN (
            SELECT survey_id
            FROM cati_survey_qc_log
            WHERE qc_teleform_user_id = ?
            GROUP BY survey_id
          ) qc_log ON qc_log.survey_id = csci.id
          WHERE csci.qc_teleform_user_id = ?
        ) AS sub
      `;

      const totalResults = await executeCatiQuery<{ total: number }>(totalQuery, [filters.user_id, filters.user_id]);
      const totalCount = totalResults[0]?.total || 0;

      if (totalCount === 0) {
        return {
          data: [],
          pagination: {
            current_page: page,
            total_pages: Math.ceil(totalCount / limit),
            total_count: totalCount,
            page_size: limit,
            has_next: false,
            has_previous: page > 1
          }
        };
      }

      const totalPages = Math.ceil(totalCount / limit);

      const dataQuery = `
        SELECT
          csci.id AS server_id,
          csci.qc_teleform_user_id AS teleform_user_id,
          csci.ac_code,
          sma.ac_name,
          csci.phone,
          csci.call_attempt,
          csci.call_date,
          csci.qc_complete_date,
          CASE WHEN csci.qc_status = 1 THEN 1 ELSE 0 END AS qc_pass,
          CASE WHEN csci.qc_status = 2 THEN 1 ELSE 0 END AS qc_fail,
          CASE WHEN csci.qc_status = 3 THEN 1 ELSE 0 END AS qc_pending,
          csci.qc_status,
          qc_log.start_time,
          qc_log.end_time,
          cr.talk_duration,
          cr.recordings,
          JSON_UNQUOTE(JSON_EXTRACT(cr.recordings, '$[0].file')) AS audio_file
        FROM cati_survey_calling_interview csci
        INNER JOIN (
          SELECT
            survey_id,
            MIN(created_at) AS start_time,
            MAX(created_at) AS end_time
          FROM cati_survey_qc_log
          WHERE qc_teleform_user_id = ?
          GROUP BY survey_id
        ) qc_log ON qc_log.survey_id = csci.id
        LEFT JOIN survey_master_ac sma ON csci.ac_code = sma.ac_code
        LEFT JOIN call_reports cr ON cr.call_id = csci.callid
        WHERE csci.qc_teleform_user_id = ?
        ORDER BY csci.id DESC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const results = await executeCatiQuery<any>(dataQuery, [filters.user_id, filters.user_id]);

      const formattedResults: ICatiQcUnifiedUserStatisticsDetailsItem[] = results.map((row: any) => ({
        server_id: row.server_id,
        teleform_user_id: row.teleform_user_id,
        ac_code: row.ac_code,
        ac_name: row.ac_name || null,
        phone: row.phone || '',
        call_attempt: row.call_attempt,
        call_date: row.call_date ? new Date(row.call_date) : null,
        qc_complete_date: row.qc_complete_date ? new Date(row.qc_complete_date) : null,
        qc_pass: row.qc_pass || 0,
        qc_fail: row.qc_fail || 0,
        qc_pending: row.qc_pending || 0,
        qc_status: row.qc_status,
        start_time: row.start_time ? new Date(row.start_time).toISOString() : null,
        end_time: row.end_time ? new Date(row.end_time).toISOString() : null,
        talk_duration: row.talk_duration !== undefined && row.talk_duration !== null ? Number(row.talk_duration) : null,
        recordings: row.recordings || null,
        audio_file: this.generateAudioUrl(row.audio_file)
      }));

      logger.info('CatiQcUnifiedUserStatisticsRepository: Details retrieved successfully', {
        user_id: filters.user_id,
        count: formattedResults.length,
        page,
        limit
      });

      return {
        data: formattedResults,
        pagination: {
          current_page: page,
          total_pages: totalPages,
          total_count: totalCount,
          page_size: limit,
          has_next: page < totalPages,
          has_previous: page > 1
        }
      };
    } catch (error) {
      logger.error('CatiQcUnifiedUserStatisticsRepository: Error getting unified user statistics details', { error, filters });
      throw error;
    }
  }
}
