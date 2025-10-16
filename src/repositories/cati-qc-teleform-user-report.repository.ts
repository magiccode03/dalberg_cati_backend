import { BaseRepository } from './base.repository';
import { executeCatiQuery } from '@/database/cati';
import { 
  ICatiQcTeleformUserReportItem, 
  ICatiQcTeleformUserReportFilters,
  ICatiQcTeleformUserAggregatedReportItem 
} from '@/interfaces/cati-qc-teleform-user-report.interfaces';
import { logger } from '@/utils/logger';

export class CatiQcTeleformUserReportRepository extends BaseRepository {
  private readonly tableName = 'cati_survey_calling_interview';
  private readonly acMasterTable = 'survey_master_ac';
  private readonly teleformUserTable = 'teleform_user';

  constructor() {
    super();
  }

  async getQcTeleformUserReports(filters: ICatiQcTeleformUserReportFilters): Promise<{
    reports: ICatiQcTeleformUserReportItem[];
    totalCount: number;
    summary: {
      total_teleform_users: number;
      total_qc_assigned: number;
      total_qc_completed: number;
      total_qc_pending: number;
      total_qc_pass: number;
      total_qc_fail: number;
      avg_qc_completion_rate: number;
      by_ac: Array<{
        ac_code: number;
        ac_name: string;
        teleform_users: number;
        total_assigned: number;
        qc_completion_rate: number;
      }>;
    };
  }> {
    try {
      this.logInfo('getQcTeleformUserReports', 'Starting QC teleform user reports fetch', { filters });

      const { whereClause, queryParams } = this.buildQcReportWhereClause(filters);
      const offset = ((filters.page || 1) - 1) * (filters.limit || 20);

      // Main query to get QC teleform user reports with pagination
      const mainQuery = `
        SELECT 
          tu.teleform_user_id,
          COALESCE(tu.name, CONCAT('User_', tu.teleform_user_id)) AS caller_name,
          csci.ac_code,
          sma.ac_name,
          
          -- QC Assignment Statistics
          COUNT(*) as total_assigned,
          MIN(csci.qc_assign_date) as qc_assign_date,
          
          -- QC Status Breakdown
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as qc_pending,
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.consent = 1 AND csci.thanks_future > 0 AND csci.status = 2 THEN 1 END) as qc_pass,
          COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as qc_fail,
          COUNT(CASE WHEN csci.qc_status IS NULL OR csci.qc_status = 0 THEN 1 END) as qc_not_assigned,
          
          -- QC Completion Statistics
          COUNT(CASE WHEN csci.qc_status IN (1, 2) THEN 1 END) as qc_completed,
          MAX(csci.qc_complete_date) as qc_complete_date,
          
          -- QC Quality Metrics
          AVG(csci.qc_rejection_level) as qc_rejection_level,
          AVG(
            CASE 
              WHEN csci.qc_q_intro IS NOT NULL AND csci.qc_q12 IS NOT NULL AND csci.qc_q11 IS NOT NULL 
                   AND csci.qc_q16 IS NOT NULL AND csci.qc_q14 IS NOT NULL AND csci.qc_q28 IS NOT NULL
              THEN (csci.qc_q_intro + csci.qc_q12 + csci.qc_q11 + csci.qc_q16 + csci.qc_q14 + csci.qc_q28) / 6
              ELSE NULL 
            END
          ) as avg_qc_score,
          
          -- Re-QC Statistics
          COUNT(CASE WHEN csci.re_qc = 1 THEN 1 END) as re_qc_assigned,
          COUNT(CASE WHEN csci.re_qc_status IN (1, 2) THEN 1 END) as re_qc_completed,
          COUNT(CASE WHEN csci.re_qc_status = 1 THEN 1 END) as re_qc_pass,
          COUNT(CASE WHEN csci.re_qc_status = 2 THEN 1 END) as re_qc_fail,
          
          -- Time-based Metrics
          AVG(
            CASE 
              WHEN csci.qc_assign_date IS NOT NULL AND csci.qc_complete_date IS NOT NULL
              THEN DATEDIFF(csci.qc_complete_date, csci.qc_assign_date)
              ELSE NULL 
            END
          ) as avg_qc_time_days,
          MIN(
            CASE 
              WHEN csci.qc_assign_date IS NOT NULL AND csci.qc_complete_date IS NOT NULL
              THEN DATEDIFF(csci.qc_complete_date, csci.qc_assign_date)
              ELSE NULL 
            END
          ) as fastest_qc_days,
          MAX(
            CASE 
              WHEN csci.qc_assign_date IS NOT NULL AND csci.qc_complete_date IS NOT NULL
              THEN DATEDIFF(csci.qc_complete_date, csci.qc_assign_date)
              ELSE NULL 
            END
          ) as slowest_qc_days,
          
          -- Recent Activity
          MAX(
            CASE 
              WHEN csci.qc_complete_date IS NOT NULL THEN csci.qc_complete_date
              WHEN csci.qc_assign_date IS NOT NULL THEN csci.qc_assign_date
              ELSE NULL 
            END
          ) as last_qc_activity,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as active_qc_count
          
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        LEFT JOIN ${this.acMasterTable} sma ON csci.ac_code = sma.ac_code
        ${whereClause}
        GROUP BY tu.teleform_user_id, tu.name, csci.ac_code, sma.ac_name
        ORDER BY total_assigned DESC, qc_completed DESC
        LIMIT ? OFFSET ?
      `;

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(DISTINCT tu.teleform_user_id) as total_count
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        ${whereClause}
      `;

      // Summary queries
      const summaryQuery = `
        SELECT 
          COUNT(DISTINCT tu.teleform_user_id) as total_teleform_users,
          COUNT(CASE WHEN csci.qc_teleform_user_id IS NOT NULL THEN 1 END) as total_qc_assigned,
          COUNT(CASE WHEN csci.qc_status IN (1, 2) THEN 1 END) as total_qc_completed,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as total_qc_pending,
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.consent = 1 AND csci.thanks_future > 0 AND csci.status = 2 THEN 1 END) as total_qc_pass,
          COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as total_qc_fail
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        ${whereClause}
      `;

      // AC-wise summary
      const acSummaryQuery = `
        SELECT 
          csci.ac_code,
          sma.ac_name,
          COUNT(DISTINCT tu.teleform_user_id) as teleform_users,
          COUNT(CASE WHEN csci.qc_teleform_user_id IS NOT NULL THEN 1 END) as total_assigned,
          COUNT(CASE WHEN csci.qc_status IN (1, 2) THEN 1 END) as qc_completed
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        LEFT JOIN ${this.acMasterTable} sma ON csci.ac_code = sma.ac_code
        ${whereClause}
        GROUP BY csci.ac_code, sma.ac_name
        ORDER BY total_assigned DESC
      `;

      // Execute queries in parallel
      const [reports, countResult, summaryResult, acSummary] = await Promise.all([
        executeCatiQuery<ICatiQcTeleformUserReportItem>(mainQuery, [...queryParams, filters.limit || 20, offset]),
        executeCatiQuery<{ total_count: number }>(countQuery, queryParams),
        executeCatiQuery<{
          total_teleform_users: number;
          total_qc_assigned: number;
          total_qc_completed: number;
          total_qc_pending: number;
          total_qc_pass: number;
          total_qc_fail: number;
        }>(summaryQuery, queryParams),
        executeCatiQuery<{
          ac_code: number;
          ac_name: string;
          teleform_users: number;
          total_assigned: number;
          qc_completed: number;
        }>(acSummaryQuery, queryParams)
      ]);

      const totalCount = countResult[0]?.total_count || 0;
      const summary = summaryResult[0] || {
        total_teleform_users: 0,
        total_qc_assigned: 0,
        total_qc_completed: 0,
        total_qc_pending: 0,
        total_qc_pass: 0,
        total_qc_fail: 0
      };

      // Calculate average QC completion rate
      const avg_qc_completion_rate = summary.total_qc_assigned > 0 
        ? (summary.total_qc_completed / summary.total_qc_assigned) * 100 
        : 0;

      // Process AC summary
      const by_ac = acSummary.map(ac => ({
        ac_code: ac.ac_code,
        ac_name: ac.ac_name,
        teleform_users: ac.teleform_users,
        total_assigned: ac.total_assigned,
        qc_completion_rate: ac.total_assigned > 0 ? (ac.qc_completed / ac.total_assigned) * 100 : 0
      }));

      this.logInfo('getQcTeleformUserReports', 'QC teleform user reports fetched successfully', {
        reportsCount: reports.length,
        totalCount,
        summary
      });

      return {
        reports,
        totalCount,
        summary: {
          ...summary,
          avg_qc_completion_rate: Math.round(avg_qc_completion_rate * 100) / 100,
          by_ac
        }
      };

    } catch (error) {
      this.logError('getQcTeleformUserReports', 'Failed to fetch QC teleform user reports', error);
      throw error;
    }
  }

  private buildQcReportWhereClause(filters: ICatiQcTeleformUserReportFilters): {
    whereClause: string;
    queryParams: any[];
  } {
    const conditions: string[] = [];
    const params: any[] = [];

    // Filter by AC code
    if (filters.ac_code) {
      conditions.push('csci.ac_code = ?');
      params.push(filters.ac_code);
    }

    // Filter by QC status
    if (filters.qc_status !== undefined) {
      if (filters.qc_status === 0) {
        conditions.push('(csci.qc_status IS NULL OR csci.qc_status = 0)');
      } else {
        conditions.push('csci.qc_status = ?');
        params.push(filters.qc_status);
      }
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

  async getAggregatedQcTeleformUserReports(filters: ICatiQcTeleformUserReportFilters): Promise<{
    reports: ICatiQcTeleformUserAggregatedReportItem[];
    totalCount: number;
    summary: {
      total_teleform_users: number;
      total_acs_covered: number;
      total_qc_assigned: number;
      total_qc_completed: number;
      total_qc_pending: number;
      total_qc_pass: number;
      total_qc_fail: number;
      avg_qc_completion_rate: number;
      avg_assignments_per_user: number;
      top_performers: Array<{
        teleform_user_id: number;
        caller_name: string;
        qc_completion_rate: number;
        total_assigned: number;
      }>;
    };
  }> {
    try {
      this.logInfo('getAggregatedQcTeleformUserReports', 'Starting aggregated QC teleform user reports fetch', { filters });

      const { whereClause, queryParams } = this.buildQcReportWhereClause(filters);
      const offset = ((filters.page || 1) - 1) * (filters.limit || 20);

      // Main aggregated query - one row per teleform user with totals across all ACs
      const mainQuery = `
        SELECT 
          tu.teleform_user_id,
          COALESCE(tu.name, CONCAT('User_', tu.teleform_user_id)) AS caller_name,
          
          -- Aggregated totals across all ACs
          COUNT(*) as total_assigned,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as qc_pending,
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.consent = 1 AND csci.thanks_future > 0 AND csci.status = 2 THEN 1 END) as qc_pass,
          COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as qc_fail,
          COUNT(CASE WHEN csci.qc_status IS NULL OR csci.qc_status = 0 THEN 1 END) as qc_not_assigned,
          COUNT(CASE WHEN csci.qc_status IN (1, 2) THEN 1 END) as qc_completed,
          
          -- QC Quality Metrics (averaged)
          AVG(csci.qc_rejection_level) as qc_rejection_level,
          AVG(
            CASE 
              WHEN csci.qc_q_intro IS NOT NULL AND csci.qc_q12 IS NOT NULL AND csci.qc_q11 IS NOT NULL 
                   AND csci.qc_q16 IS NOT NULL AND csci.qc_q14 IS NOT NULL AND csci.qc_q28 IS NOT NULL
              THEN (csci.qc_q_intro + csci.qc_q12 + csci.qc_q11 + csci.qc_q16 + csci.qc_q14 + csci.qc_q28) / 6
              ELSE NULL 
            END
          ) as avg_qc_score,
          
          -- Re-QC Statistics (aggregated)
          COUNT(CASE WHEN csci.re_qc = 1 THEN 1 END) as re_qc_assigned,
          COUNT(CASE WHEN csci.re_qc_status IN (1, 2) THEN 1 END) as re_qc_completed,
          COUNT(CASE WHEN csci.re_qc_status = 1 THEN 1 END) as re_qc_pass,
          COUNT(CASE WHEN csci.re_qc_status = 2 THEN 1 END) as re_qc_fail,
          
          -- Time-based Metrics (averaged)
          AVG(
            CASE 
              WHEN csci.qc_assign_date IS NOT NULL AND csci.qc_complete_date IS NOT NULL
              THEN DATEDIFF(csci.qc_complete_date, csci.qc_assign_date)
              ELSE NULL 
            END
          ) as avg_qc_time_days,
          MIN(
            CASE 
              WHEN csci.qc_assign_date IS NOT NULL AND csci.qc_complete_date IS NOT NULL
              THEN DATEDIFF(csci.qc_complete_date, csci.qc_assign_date)
              ELSE NULL 
            END
          ) as fastest_qc_days,
          MAX(
            CASE 
              WHEN csci.qc_assign_date IS NOT NULL AND csci.qc_complete_date IS NOT NULL
              THEN DATEDIFF(csci.qc_complete_date, csci.qc_assign_date)
              ELSE NULL 
            END
          ) as slowest_qc_days,
          
          -- Activity Tracking
          MAX(
            CASE 
              WHEN csci.qc_complete_date IS NOT NULL THEN csci.qc_complete_date
              WHEN csci.qc_assign_date IS NOT NULL THEN csci.qc_assign_date
              ELSE NULL 
            END
          ) as last_qc_activity,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as active_qc_count
          
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        ${whereClause}
        GROUP BY tu.teleform_user_id, tu.name
        ORDER BY total_assigned DESC, qc_completed DESC
        LIMIT ? OFFSET ?
      `;

      // Query to get AC-wise breakdown for each teleform user
      const acBreakdownQuery = `
        SELECT 
          tu.teleform_user_id,
          csci.ac_code,
          sma.ac_name,
          COUNT(*) as assigned_count,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as qc_pending,
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.consent = 1 AND csci.thanks_future > 0 AND csci.status = 2 THEN 1 END) as qc_pass,
          COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as qc_fail,
          COUNT(CASE WHEN csci.qc_status IN (1, 2) THEN 1 END) as qc_completed
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        LEFT JOIN ${this.acMasterTable} sma ON csci.ac_code = sma.ac_code
        ${whereClause}
        GROUP BY tu.teleform_user_id, tu.name, csci.ac_code, sma.ac_name
        ORDER BY tu.teleform_user_id, assigned_count DESC
      `;

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(DISTINCT tu.teleform_user_id) as total_count
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        ${whereClause}
      `;

      // Summary queries
      const summaryQuery = `
        SELECT 
          COUNT(DISTINCT tu.teleform_user_id) as total_teleform_users,
          COUNT(DISTINCT csci.ac_code) as total_acs_covered,
          COUNT(CASE WHEN csci.qc_teleform_user_id IS NOT NULL THEN 1 END) as total_qc_assigned,
          COUNT(CASE WHEN csci.qc_status IN (1, 2) THEN 1 END) as total_qc_completed,
          COUNT(CASE WHEN csci.qc_status = 3 THEN 1 END) as total_qc_pending,
          COUNT(CASE WHEN csci.qc_status = 1 AND csci.consent = 1 AND csci.thanks_future > 0 AND csci.status = 2 THEN 1 END) as total_qc_pass,
          COUNT(CASE WHEN csci.qc_status = 2 THEN 1 END) as total_qc_fail,
          AVG(user_totals.total_assigned) as avg_assignments_per_user
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        INNER JOIN (
          SELECT tu.teleform_user_id, COUNT(*) as total_assigned
          FROM ${this.teleformUserTable} tu
          INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
          ${whereClause}
          GROUP BY tu.teleform_user_id
        ) user_totals ON tu.teleform_user_id = user_totals.teleform_user_id
        ${whereClause}
      `;

      // Top performers query
      const topPerformersQuery = `
        SELECT 
          tu.teleform_user_id,
          COALESCE(tu.name, CONCAT('User_', tu.teleform_user_id)) AS caller_name,
          COUNT(*) as total_assigned,
          COUNT(CASE WHEN csci.qc_status IN (1, 2) THEN 1 END) as qc_completed,
          CASE 
            WHEN COUNT(*) > 0 THEN (COUNT(CASE WHEN csci.qc_status IN (1, 2) THEN 1 END) / COUNT(*)) * 100
            ELSE 0 
          END as qc_completion_rate
        FROM ${this.teleformUserTable} tu
        INNER JOIN ${this.tableName} csci ON tu.teleform_user_id = csci.teleform_user_id
        ${whereClause}
        GROUP BY tu.teleform_user_id, tu.name
        HAVING COUNT(*) > 0
        ORDER BY qc_completion_rate DESC, total_assigned DESC
        LIMIT 5
      `;

      // Execute queries in parallel
      const [reports, acBreakdown, countResult, summaryResult, topPerformers] = await Promise.all([
        executeCatiQuery<any>(mainQuery, [...queryParams, filters.limit || 20, offset]),
        executeCatiQuery<any>(acBreakdownQuery, queryParams),
        executeCatiQuery<{ total_count: number }>(countQuery, queryParams),
        executeCatiQuery<any>(summaryQuery, queryParams),
        executeCatiQuery<any>(topPerformersQuery, queryParams)
      ]);

      // Process AC breakdown data
      const acBreakdownMap = new Map();
      acBreakdown.forEach((item: any) => {
        if (!acBreakdownMap.has(item.teleform_user_id)) {
          acBreakdownMap.set(item.teleform_user_id, []);
        }
        acBreakdownMap.get(item.teleform_user_id).push({
          ac_code: item.ac_code,
          ac_name: item.ac_name,
          assigned_count: item.assigned_count,
          qc_pending: item.qc_pending,
          qc_pass: item.qc_pass,
          qc_fail: item.qc_fail,
          qc_completed: item.qc_completed
        });
      });

      // Process main reports with AC breakdown
      const processedReports: ICatiQcTeleformUserAggregatedReportItem[] = reports.map((report: any) => {
        const totalAssigned = report.total_assigned;
        const qcCompleted = report.qc_completed;
        const qcPass = report.qc_pass;
        
        return {
          teleform_user_id: report.teleform_user_id,
          caller_name: report.caller_name,
          assigned_acs: acBreakdownMap.get(report.teleform_user_id) || [],
          total_assigned: totalAssigned,
          qc_pending: report.qc_pending,
          qc_pass: qcPass,
          qc_fail: report.qc_fail,
          qc_not_assigned: report.qc_not_assigned,
          qc_completed: qcCompleted,
          qc_rejection_level: report.qc_rejection_level,
          avg_qc_score: report.avg_qc_score,
          re_qc_assigned: report.re_qc_assigned,
          re_qc_completed: report.re_qc_completed,
          re_qc_pass: report.re_qc_pass,
          re_qc_fail: report.re_qc_fail,
          avg_qc_time_days: report.avg_qc_time_days,
          fastest_qc_days: report.fastest_qc_days,
          slowest_qc_days: report.slowest_qc_days,
          last_qc_activity: report.last_qc_activity,
          active_qc_count: report.active_qc_count,
          qc_completion_rate: totalAssigned > 0 ? Math.round((qcCompleted / totalAssigned) * 100 * 100) / 100 : 0,
          qc_pass_rate: qcCompleted > 0 ? Math.round((qcPass / qcCompleted) * 100 * 100) / 100 : 0,
          avg_assignments_per_ac: acBreakdownMap.get(report.teleform_user_id)?.length > 0 
            ? Math.round((totalAssigned / acBreakdownMap.get(report.teleform_user_id).length) * 100) / 100 
            : 0
        };
      });

      const totalCount = countResult[0]?.total_count || 0;
      const summary = summaryResult[0] || {
        total_teleform_users: 0,
        total_acs_covered: 0,
        total_qc_assigned: 0,
        total_qc_completed: 0,
        total_qc_pending: 0,
        total_qc_pass: 0,
        total_qc_fail: 0,
        avg_assignments_per_user: 0
      };

      // Calculate average QC completion rate
      const avg_qc_completion_rate = summary.total_qc_assigned > 0 
        ? (summary.total_qc_completed / summary.total_qc_assigned) * 100 
        : 0;

      this.logInfo('getAggregatedQcTeleformUserReports', 'Aggregated QC teleform user reports fetched successfully', {
        reportsCount: processedReports.length,
        totalCount,
        summary
      });

      return {
        reports: processedReports,
        totalCount,
        summary: {
          ...summary,
          avg_qc_completion_rate: Math.round(avg_qc_completion_rate * 100) / 100,
          top_performers: topPerformers.map((tp: any) => ({
            teleform_user_id: tp.teleform_user_id,
            caller_name: tp.caller_name,
            qc_completion_rate: Math.round(tp.qc_completion_rate * 100) / 100,
            total_assigned: tp.total_assigned
          }))
        }
      };

    } catch (error) {
      this.logError('getAggregatedQcTeleformUserReports', 'Failed to fetch aggregated QC teleform user reports', error);
      throw error;
    }
  }
}
