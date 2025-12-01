import { executeCatiQuery } from '@/database/cati';
import {
  ICatiAcProgressReport,
  ICatiAcProgressReportFilters,
  ICatiDqmAcProgressReport
} from '@/interfaces/cati-ac-progress-report.interfaces';
import { logger } from '@/utils/logger';

export class CatiAcProgressReportRepository {
  private readonly CATI_TABLE = 'cati_survey_calling_interview';
  private readonly CALL_REPORTS_TABLE = 'call_reports';
  private readonly SURVEY_MASTER_AC_TABLE = 'survey_master_ac';
  private readonly TELEFORM_USER_TABLE = 'teleform_user';
  private readonly CALLER_MASTER_DATA_TABLE = 'caller_master_data';

  /**
   * Build WHERE clause from filters
   */
  private buildWhereClause(filters: ICatiAcProgressReportFilters): { clause: string; params: any[] } {
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.ac_code) {
      conditions.push('sma.ac_code = ?');
      params.push(filters.ac_code);
    }

    if (filters.ac_name) {
      conditions.push('sma.ac_name LIKE ?');
      params.push(`%${filters.ac_name}%`);
    }

    if (filters.date) {
      conditions.push('DATE(csi.call_date_time) = ?');
      params.push(filters.date);
    } else if (filters.start_date && filters.end_date) {
      conditions.push('DATE(csi.call_date_time) BETWEEN ? AND ?');
      params.push(filters.start_date, filters.end_date);
    } else if (filters.start_date) {
      conditions.push('DATE(csi.call_date_time) >= ?');
      params.push(filters.start_date);
    } else if (filters.end_date) {
      conditions.push('DATE(csi.call_date_time) <= ?');
      params.push(filters.end_date);
    }

    const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { clause, params };
  }

  /**
   * Normalize phone number - remove first 2 digits if 12 digits, keep as is for other lengths
   */
  private normalizePhoneNumber(phone: string): string {
    if (!phone) return '';

    // Remove any non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');

    // If 12 digits, remove first 2 digits
    if (cleanPhone.length === 12) {
      return cleanPhone.substring(2);
    }

    // For all other lengths (10 digits, 11 digits, etc.), keep as is
    return cleanPhone;
  }

  /**
   * Get CATI AC progress report (no pagination)
   */
  async getCatiAcProgressReport(
    filters: ICatiAcProgressReportFilters = {}
  ): Promise<ICatiAcProgressReport[]> {
    logger.debug('Fetching CATI AC progress report', { filters });

    try {
      const { clause, params } = this.buildWhereClause(filters);

      // Optimized query: Use LEFT JOIN with subqueries instead of correlated subqueries
      // This is much faster as it executes the aggregations once per AC instead of per row
      const query = `
        SELECT 
          sma.ac_code,
          sma.ac_name,
          sma.district_name,
          COALESCE(SUM(CASE WHEN csi.status > 0 THEN 1 END), 0) as call_attempt,
          COALESCE(SUM(CASE WHEN csi.call_ring_status = 1 THEN 1 END), 0) as call_connected,
          COALESCE(SUM(CASE WHEN csi.status = 2 THEN 1 END), 0) as completed,
          COALESCE(COUNT(cr.id), 0) as total_records,
          COALESCE(SUM(CASE WHEN csi.qc_status = 1 AND csi.status = 2 THEN 1 END), 0) as pass,
          COALESCE(SUM(CASE WHEN (csi.qc_status = 3 OR csi.qc_status IS NULL) AND csi.status = 2 THEN 1 END), 0) as under_qc,
          COALESCE(SUM(CASE WHEN csi.qc_status = 2 AND csi.status = 2 THEN 1 END), 0) as qc_rejected,
          COALESCE(SUM(CASE WHEN (
            (csi.call_date < '2025-10-07' AND cr.talk_duration <= 180)
            OR (csi.call_date >= '2025-10-07' AND cr.talk_duration <= 60)
          ) AND csi.status = 2 THEN 1 END), 0) as short_interview,
          COALESCE(cmd_stats.total_caller_data, 0) as total_caller_data,
          COALESCE(cmd_stats.total_caller_available, 0) as total_caller_available
        FROM ${this.SURVEY_MASTER_AC_TABLE} sma
        LEFT JOIN ${this.CATI_TABLE} csi ON sma.ac_code = csi.ac_code
        LEFT JOIN ${this.CALL_REPORTS_TABLE} cr ON cr.call_id = csi.callid
        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(DISTINCT CASE WHEN status IN (0, 1) THEN phone END) as total_caller_data,
            COUNT(DISTINCT CASE WHEN status = 1 THEN phone END) as total_caller_available
          FROM ${this.CALLER_MASTER_DATA_TABLE}
          GROUP BY ac_code
        ) cmd_stats ON cmd_stats.ac_code = sma.ac_code
        ${clause}
        GROUP BY sma.ac_code, sma.ac_name, sma.district_name, cmd_stats.total_caller_data, cmd_stats.total_caller_available
        ORDER BY sma.ac_code
      `;

      const results = await executeCatiQuery<any>(query, params);

      const progressReports: ICatiAcProgressReport[] = results.map((row: any) => ({
        ac_code: parseInt(row.ac_code) || 0,
        ac_name: row.ac_name || '',
        district_name: row.district_name || '',
        call_attempt: parseInt(row.call_attempt) || 0,
        call_connected: parseInt(row.call_connected) || 0,
        success: parseInt(row.completed) || 0,
        total_records: parseInt(row.total_records) || 0,
        pass: parseInt(row.pass) || 0,
        under_qc: parseInt(row.under_qc) || 0,
        qc_rejected: parseInt(row.qc_rejected) || 0,
        short_interview: parseInt(row.short_interview) || 0,
        total_caller_data: parseInt(row.total_caller_data) || 0,
        total_caller_available: parseInt(row.total_caller_available) || 0,
      }));

      logger.debug('CATI AC progress report calculated successfully', {
        total_ac: progressReports.length
      });

      return progressReports;
    } catch (error) {
      logger.error('Error fetching CATI AC progress report', { filters, error });
      throw error;
    }
  }

  /**
   * Get CATI Dqm AC progress report (no pagination)
   */
  async getCatiDqmAcProgressReport(
    filters: ICatiAcProgressReportFilters = {}
  ): Promise<ICatiDqmAcProgressReport> {
    logger.debug('Fetching CATI AC progress report', { filters });

    try {
      const { clause, params } = this.buildWhereClause(filters);

      // Optimized query: Use LEFT JOIN with subqueries instead of correlated subqueries
      // This is much faster as it executes the aggregations once per AC instead of per row
      const query = `
        SELECT 
          sma.ac_code,
          sma.ac_name,
          sma.district_name,
          COALESCE(SUM(CASE WHEN csi.status > 0 THEN 1 END), 0) as call_attempt,
          COALESCE(SUM(CASE WHEN csi.call_ring_status = 1 THEN 1 END), 0) as call_connected,
          COALESCE(SUM(CASE WHEN csi.status = 2 THEN 1 END), 0) as completed,
          COALESCE(COUNT(cr.id), 0) as total_records,
          COALESCE(SUM(CASE WHEN csi.qc_status = 1 AND csi.status = 2 THEN 1 END), 0) as pass,
          COALESCE(SUM(CASE WHEN (csi.qc_status = 3 OR csi.qc_status IS NULL) AND csi.status = 2 THEN 1 END), 0) as under_qc,
          COALESCE(SUM(CASE WHEN csi.qc_status = 2 AND csi.status = 2 THEN 1 END), 0) as qc_rejected,
          COALESCE(SUM(CASE WHEN (
            (csi.call_date < '2025-10-07' AND cr.talk_duration <= 180)
            OR (csi.call_date >= '2025-10-07' AND cr.talk_duration <= 60)
          ) AND csi.status = 2 THEN 1 END), 0) as short_interview,
          COALESCE(cmd_stats.total_caller_data, 0) as total_caller_data,
          COALESCE(cmd_stats.total_caller_available, 0) as total_caller_available
        FROM ${this.SURVEY_MASTER_AC_TABLE} sma
        LEFT JOIN ${this.CATI_TABLE} csi ON sma.ac_code = csi.ac_code
        LEFT JOIN ${this.CALL_REPORTS_TABLE} cr ON cr.call_id = csi.callid
        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(DISTINCT CASE WHEN status IN (0, 1) THEN phone END) as total_caller_data,
            COUNT(DISTINCT CASE WHEN status = 1 THEN phone END) as total_caller_available
          FROM ${this.CALLER_MASTER_DATA_TABLE}
          GROUP BY ac_code
        ) cmd_stats ON cmd_stats.ac_code = sma.ac_code
        ${clause}
        GROUP BY sma.ac_code, sma.ac_name, sma.district_name, cmd_stats.total_caller_data, cmd_stats.total_caller_available
        ORDER BY sma.ac_code
      `;

      const results = await executeCatiQuery<any>(query, params);


      const data = results.map((row: any) => ({
        ac_code: Number(row.ac_code),
        ac_name: row.ac_name || '',
        district_name: row.district_name || '',
        call_attempt: Number(row.call_attempt),
        call_connected: Number(row.call_connected),
        success: Number(row.completed),
        total_records: Number(row.total_records),
        pass: Number(row.pass),
        under_qc: Number(row.under_qc),
        qc_rejected: Number(row.qc_rejected),
        short_interview: Number(row.short_interview),
        total_caller_data: Number(row.total_caller_data),
        total_caller_available: Number(row.total_caller_available),
      }));

      // ---- SUMMARY CALCULATION ----
      const summary = {
        total_call_attempt: data.reduce((acc, r) => acc + r.call_attempt, 0),
        total_call_connected: data.reduce((acc, r) => acc + r.call_connected, 0),
        total_success: data.reduce((acc, r) => acc + r.success, 0),
        total_records: data.reduce((acc, r) => acc + r.total_records, 0),
        total_pass: data.reduce((acc, r) => acc + r.pass, 0),
        total_under_qc: data.reduce((acc, r) => acc + r.under_qc, 0),
        total_qc_rejected: data.reduce((acc, r) => acc + r.qc_rejected, 0),
        total_short_interview: data.reduce((acc, r) => acc + r.short_interview, 0),
        total_caller_data: data.reduce((acc, r) => acc + r.total_caller_data, 0),
        total_caller_available: data.reduce((acc, r) => acc + r.total_caller_available, 0),
      };

      logger.debug('CATI DQM AC progress report calculated successfully', {
        total_ac: data.length
      });

      return { summary, data };
    } catch (error) {
      logger.error('Error fetching CATI AC progress report', { filters, error });
      throw error;
    }
  }

  /**
   * Get CATI AC progress report without parameters (all ACs)
   */
  async getAllCatiAcProgressReport(): Promise<ICatiAcProgressReport[]> {
    logger.debug('Fetching all CATI AC progress report');

    try {
      // Optimized query: Use LEFT JOIN with subqueries instead of correlated subqueries
      const query = `
        SELECT 
          sma.ac_code,
          sma.ac_name,
          sma.district_name,
          COALESCE(SUM(CASE WHEN csi.status > 0 THEN 1 END), 0) as call_attempt,
          COALESCE(SUM(CASE WHEN csi.call_ring_status = 1 THEN 1 END), 0) as call_connected,
          COALESCE(SUM(CASE WHEN csi.status = 2 AND csi.q_call_status=1 THEN 1 END), 0) as completed,
          COALESCE(COUNT(cr.id), 0) as total_records,
          COALESCE(SUM(CASE WHEN csi.qc_status = 1 AND csi.status = 2 THEN 1 END), 0) as pass,
          COALESCE(SUM(CASE WHEN (csi.qc_status = 3 OR csi.qc_status IS NULL) AND csi.status = 2 THEN 1 END), 0) as under_qc,
          COALESCE(SUM(CASE WHEN csi.qc_status = 2 AND csi.status = 2 THEN 1 END), 0) as qc_rejected,
          COALESCE(SUM(CASE WHEN (
            (csi.call_date < '2025-10-07' AND cr.talk_duration <= 180)
            OR (csi.call_date >= '2025-10-07' AND cr.talk_duration <= 60)
          ) AND csi.status = 2 THEN 1 END), 0) as short_interview,
          COALESCE(cmd_stats.total_caller_data, 0) as total_caller_data,
          COALESCE(cmd_stats.total_caller_available, 0) as total_caller_available
        FROM ${this.SURVEY_MASTER_AC_TABLE} sma
        LEFT JOIN ${this.CATI_TABLE} csi ON sma.ac_code = csi.ac_code
        LEFT JOIN ${this.CALL_REPORTS_TABLE} cr ON cr.call_id = csi.callid
        LEFT JOIN (
          SELECT 
            ac_code,
            COUNT(DISTINCT CASE WHEN status IN (0, 1) THEN phone END) as total_caller_data,
            COUNT(DISTINCT CASE WHEN status = 1 THEN phone END) as total_caller_available
          FROM ${this.CALLER_MASTER_DATA_TABLE}
          GROUP BY ac_code
        ) cmd_stats ON cmd_stats.ac_code = sma.ac_code
        GROUP BY sma.ac_code, sma.ac_name, sma.district_name, cmd_stats.total_caller_data, cmd_stats.total_caller_available
        ORDER BY sma.ac_code
      `;

      const results = await executeCatiQuery<any>(query, []);

      const progressReports: ICatiAcProgressReport[] = results.map((row: any) => ({
        ac_code: parseInt(row.ac_code) || 0,
        ac_name: row.ac_name || '',
        district_name: row.district_name || '',
        call_attempt: parseInt(row.call_attempt) || 0,
        call_connected: parseInt(row.call_connected) || 0,
        success: parseInt(row.completed) || 0,
        total_records: parseInt(row.total_records) || 0,
        pass: parseInt(row.pass) || 0,
        under_qc: parseInt(row.under_qc) || 0,
        qc_rejected: parseInt(row.qc_rejected) || 0,
        short_interview: parseInt(row.short_interview) || 0,
        total_caller_data: parseInt(row.total_caller_data) || 0,
        total_caller_available: parseInt(row.total_caller_available) || 0,
      }));

      logger.debug('All CATI AC progress report calculated successfully', {
        total_ac: progressReports.length
      });

      return progressReports;
    } catch (error) {
      logger.error('Error fetching all CATI AC progress report', { error });
      throw error;
    }
  }
}
