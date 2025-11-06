import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import {
  ICatiAcProgressReport,
  ICatiAcProgressReportFilters,
  ICatiAcProgressReportPagination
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
   * Get total count of ACs for pagination
   */
  private async getTotalCount(filters: ICatiAcProgressReportFilters): Promise<number> {
    try {
      const { clause, params } = this.buildWhereClause(filters);
      
      const countQuery = `
        SELECT COUNT(DISTINCT sma.ac_code) as total
        FROM ${this.SURVEY_MASTER_AC_TABLE} sma
        LEFT JOIN ${this.CATI_TABLE} csi ON sma.ac_code = csi.ac_code
        ${clause}
      `;

      const result = await executeCatiQueryOne<{ total: number }>(countQuery, params);
      return result?.total || 0;
    } catch (error) {
      logger.error('Error getting total count for CATI AC progress report', { filters, error });
      // Return 0 as fallback to prevent pagination errors
      return 0;
    }
  }

  /**
   * Get CATI AC progress report with pagination
   */
  async getCatiAcProgressReport(
    filters: ICatiAcProgressReportFilters = {},
    pagination?: ICatiAcProgressReportPagination
  ): Promise<{ data: ICatiAcProgressReport[]; total: number }> {
    logger.debug('Fetching CATI AC progress report', { filters, pagination });

    try {
      const { clause, params } = this.buildWhereClause(filters);

      // Get total count
      const total = await this.getTotalCount(filters);

      // Build main query
      let query = `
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
          COALESCE(SUM(CASE WHEN cr.talk_duration <= 180 AND csi.status = 2 THEN 1 END), 0) as short_interview,
          COALESCE((SELECT COUNT(DISTINCT phone) FROM ${this.CALLER_MASTER_DATA_TABLE} WHERE ac_code = sma.ac_code AND status IN (0, 1)), 0) as total_caller_data,
          COALESCE((SELECT COUNT(DISTINCT phone) FROM ${this.CALLER_MASTER_DATA_TABLE} WHERE ac_code = sma.ac_code AND status = 1), 0) as total_caller_available
        FROM ${this.SURVEY_MASTER_AC_TABLE} sma
        LEFT JOIN ${this.CATI_TABLE} csi ON sma.ac_code = csi.ac_code
        LEFT JOIN ${this.CALL_REPORTS_TABLE} cr ON (
          cr.call_id = csi.callid
        )
        ${clause}
        GROUP BY sma.ac_code, sma.ac_name, sma.district_name
        ORDER BY sma.ac_code
      `;

      // Add pagination if provided
      if (pagination) {
        query += ` LIMIT ? OFFSET ?`;
        params.push(pagination.limit, pagination.offset);
      }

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
        total_ac: progressReports.length,
        total,
        pagination
      });

      return { data: progressReports, total };
    } catch (error) {
      logger.error('Error fetching CATI AC progress report', { filters, pagination, error });
      throw error;
    }
  }

  /**
   * Get CATI AC progress report without parameters (all ACs)
   */
  async getAllCatiAcProgressReport(): Promise<ICatiAcProgressReport[]> {
    logger.debug('Fetching all CATI AC progress report');

    try {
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
          COALESCE(SUM(CASE WHEN cr.talk_duration <= 180 AND csi.status = 2 THEN 1 END), 0) as short_interview,
          COALESCE((SELECT COUNT(DISTINCT phone) FROM ${this.CALLER_MASTER_DATA_TABLE} WHERE ac_code = sma.ac_code AND status IN (0, 1)), 0) as total_caller_data,
          COALESCE((SELECT COUNT(DISTINCT phone) FROM ${this.CALLER_MASTER_DATA_TABLE} WHERE ac_code = sma.ac_code AND status = 1), 0) as total_caller_available
        FROM ${this.SURVEY_MASTER_AC_TABLE} sma
        LEFT JOIN ${this.CATI_TABLE} csi ON sma.ac_code = csi.ac_code
        LEFT JOIN ${this.CALL_REPORTS_TABLE} cr ON (
          cr.call_id = csi.callid
        )
        GROUP BY sma.ac_code, sma.ac_name, sma.district_name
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
