import { BaseRepository } from './base.repository';
import { executeCatiQuery } from '@/database/cati';
import { IQcPendingInterviewItem, IQcPendingInterviewsFilters } from '@/interfaces/qc-pending-interviews.interfaces';
import { logger } from '@/utils/logger';

export class QcPendingInterviewsRepository extends BaseRepository {
  private readonly tableName = 'cati_survey_calling_interview';
  private readonly acMasterTable = 'survey_master_ac';

  constructor() {
    super();
  }

  async getQcPendingInterviews(filters: IQcPendingInterviewsFilters): Promise<{
    interviews: IQcPendingInterviewItem[];
    totalCount: number;
    summary: {
      total_pending: number;
      by_qc_user: Array<{ qc_teleform_user_id: number; count: number }>;
      by_ac: Array<{ ac_code: number; ac_name: string; count: number }>;
    };
  }> {
    try {
      this.logInfo('getQcPendingInterviews', 'Starting QC pending interviews fetch', { filters });

      const { whereClause, queryParams } = this.buildQcPendingWhereClause(filters);
      const offset = ((filters.page || 1) - 1) * (filters.limit || 20);

      // Main query to get pending interviews with pagination
      const mainQuery = `
        SELECT 
          csci.*,
          sma.ac_name
        FROM ${this.tableName} csci
        LEFT JOIN ${this.acMasterTable} sma ON csci.ac_code = sma.ac_code
        ${whereClause}
        ORDER BY csci.qc_assign_date DESC, csci.id DESC
        LIMIT ? OFFSET ?
      `;

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(*) as total_count
        FROM ${this.tableName} csci
        ${whereClause}
      `;

      // Summary query - total pending count
      const summaryQuery = `
        SELECT COUNT(*) as total_pending
        FROM ${this.tableName} csci
        WHERE csci.qc_status = 3
      `;

      // Summary by QC user
      const qcUserSummaryQuery = `
        SELECT 
          qc_teleform_user_id,
          COUNT(*) as count
        FROM ${this.tableName}
        WHERE qc_status = 3 AND qc_teleform_user_id IS NOT NULL
        GROUP BY qc_teleform_user_id
        ORDER BY count DESC
      `;

      // Summary by AC
      const acSummaryQuery = `
        SELECT 
          csci.ac_code,
          sma.ac_name,
          COUNT(*) as count
        FROM ${this.tableName} csci
        LEFT JOIN ${this.acMasterTable} sma ON csci.ac_code = sma.ac_code
        WHERE csci.qc_status = 3
        GROUP BY csci.ac_code, sma.ac_name
        ORDER BY count DESC
      `;

      // Execute queries in parallel
      const [interviews, countResult, summaryResult, qcUserSummary, acSummary] = await Promise.all([
        executeCatiQuery<IQcPendingInterviewItem>(mainQuery, [...queryParams, filters.limit || 20, offset]),
        executeCatiQuery<{ total_count: number }>(countQuery, queryParams),
        executeCatiQuery<{ total_pending: number }>(summaryQuery, []),
        executeCatiQuery<{ qc_teleform_user_id: number; count: number }>(qcUserSummaryQuery, []),
        executeCatiQuery<{ ac_code: number; ac_name: string; count: number }>(acSummaryQuery, [])
      ]);


      const totalCount = countResult[0]?.total_count || 0;
      const totalPending = summaryResult[0]?.total_pending || 0;

      this.logInfo('getQcPendingInterviews', 'QC pending interviews fetched successfully', {
        interviewsCount: interviews.length,
        totalCount,
        totalPending
      });

      return {
        interviews,
        totalCount,
        summary: {
          total_pending: totalPending,
          by_qc_user: qcUserSummary,
          by_ac: acSummary
        }
      };

    } catch (error) {
      this.logError('getQcPendingInterviews', 'Failed to fetch QC pending interviews', error);
      throw error;
    }
  }

  private buildQcPendingWhereClause(filters: IQcPendingInterviewsFilters): {
    whereClause: string;
    queryParams: any[];
  } {
    const conditions: string[] = [];
    const params: any[] = [];

    // Base condition: qc_status = 3 (pending for QC)
    conditions.push('csci.qc_status = ?');
    params.push(3);

    // Filter by QC teleform user ID
    if (filters.qc_teleform_user_id) {
      conditions.push('csci.qc_teleform_user_id = ?');
      params.push(filters.qc_teleform_user_id);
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
