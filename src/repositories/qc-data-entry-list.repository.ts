import { BaseRepository } from './base.repository';
import { executeCatiQuery } from '@/database/cati';
import { IQcDataEntryListItem, IQcDataEntryListFilters } from '@/interfaces/qc-data-entry-list.interfaces';
import { logger } from '@/utils/logger';

export class QcDataEntryListRepository extends BaseRepository {
  private readonly tableName = 'cati_survey_calling_interview';
  private readonly acMasterTable = 'survey_master_ac';
  private readonly teleformUserTable = 'teleform_user';

  constructor() {
    super();
  }

  async getQcDataEntryList(filters: IQcDataEntryListFilters): Promise<{
    interviews: IQcDataEntryListItem[];
    totalCount: number;
    summary: {
      total_pending: number;
      by_data_entry_user: Array<{ data_entry_user: number; count: number }>;
      by_ac: Array<{ ac_code: number; ac_name: string; count: number }>;
    };
  }> {
    try {
      this.logInfo('getQcDataEntryList', 'Starting QC data entry list fetch', { filters });

      const { whereClause, queryParams } = this.buildDataEntryWhereClause(filters);
      const offset = ((filters.page || 1) - 1) * (filters.limit || 20);

      // Main query to get data entry interviews with pagination
      // Join with teleform_user table and filter by data_entry_user = teleform_user.teleform_user_id
      const mainQuery = `
        SELECT 
          csci.*,
          sma.ac_name
        FROM ${this.tableName} csci
        LEFT JOIN ${this.acMasterTable} sma ON csci.ac_code = sma.ac_code
        INNER JOIN ${this.teleformUserTable} tu ON csci.data_entry_user = tu.teleform_user_id
        ${whereClause}
        ORDER BY csci.qc_assign_date DESC, csci.id DESC
        LIMIT ? OFFSET ?
      `;

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(*) as total_count
        FROM ${this.tableName} csci
        INNER JOIN ${this.teleformUserTable} tu ON csci.data_entry_user = tu.teleform_user_id
        ${whereClause}
      `;

      // Summary query - total pending count (data_entry_status = 0)
      const summaryQuery = `
        SELECT COUNT(*) as total_pending
        FROM ${this.tableName} csci
        INNER JOIN ${this.teleformUserTable} tu ON csci.data_entry_user = tu.teleform_user_id
        WHERE csci.data_entry_status = 0
      `;

      // Summary by data entry user (data_entry_status = 0)
      const dataEntryUserSummaryQuery = `
        SELECT 
          csci.data_entry_user,
          COUNT(*) as count
        FROM ${this.tableName} csci
        INNER JOIN ${this.teleformUserTable} tu ON csci.data_entry_user = tu.teleform_user_id
        WHERE csci.data_entry_status = 0 AND csci.data_entry_user IS NOT NULL
        GROUP BY csci.data_entry_user
        ORDER BY count DESC
      `;

      // Summary by AC (data_entry_status = 0)
      const acSummaryQuery = `
        SELECT 
          csci.ac_code,
          sma.ac_name,
          COUNT(*) as count
        FROM ${this.tableName} csci
        LEFT JOIN ${this.acMasterTable} sma ON csci.ac_code = sma.ac_code
        INNER JOIN ${this.teleformUserTable} tu ON csci.data_entry_user = tu.teleform_user_id
        WHERE csci.data_entry_status = 0
        GROUP BY csci.ac_code, sma.ac_name
        ORDER BY count DESC
      `;

      // Execute queries in parallel
      const [interviews, countResult, summaryResult, dataEntryUserSummary, acSummary] = await Promise.all([
        executeCatiQuery<IQcDataEntryListItem>(mainQuery, [...queryParams, filters.limit || 20, offset]),
        executeCatiQuery<{ total_count: number }>(countQuery, queryParams),
        executeCatiQuery<{ total_pending: number }>(summaryQuery, []),
        executeCatiQuery<{ data_entry_user: number; count: number }>(dataEntryUserSummaryQuery, []),
        executeCatiQuery<{ ac_code: number; ac_name: string; count: number }>(acSummaryQuery, [])
      ]);

      const totalCount = countResult[0]?.total_count || 0;
      const totalPending = summaryResult[0]?.total_pending || 0;

      this.logInfo('getQcDataEntryList', 'QC data entry list fetched successfully', {
        interviewsCount: interviews.length,
        totalCount,
        totalPending
      });

      return {
        interviews,
        totalCount,
        summary: {
          total_pending: totalPending,
          by_data_entry_user: dataEntryUserSummary,
          by_ac: acSummary
        }
      };

    } catch (error) {
      this.logError('getQcDataEntryList', 'Failed to fetch QC data entry list', error);
      throw error;
    }
  }

  private buildDataEntryWhereClause(filters: IQcDataEntryListFilters): {
    whereClause: string;
    queryParams: any[];
  } {
    const conditions: string[] = [];
    const params: any[] = [];

    // Base condition: data_entry_status = 0 and data_entry_user = teleform_user.teleform_user_id
    conditions.push('csci.data_entry_status = ?');
    params.push(0);
    // Note: The join with teleform_user table ensures data_entry_user = teleform_user.teleform_user_id

    // Filter by data entry user
    if (filters.data_entry_user) {
      conditions.push('csci.data_entry_user = ?');
      params.push(filters.data_entry_user);
    }

    // Filter by AC code
    if (filters.ac_code) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    // Date filters using updated_at (Unix timestamp)
    if (filters.date_from) {
      conditions.push('DATE(FROM_UNIXTIME(csci.updated_at)) >= ?');
      params.push(filters.date_from);
    }

    if (filters.date_to) {
      conditions.push('DATE(FROM_UNIXTIME(csci.updated_at)) <= ?');
      params.push(filters.date_to);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    return { whereClause, queryParams: params };
  }
}
