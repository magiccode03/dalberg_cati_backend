/**
 * Reports Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for reports functionality
 */

import { 
  IReportsRepository,
  IProgressReportFilters,
  IProgressReport,
  IRejectReportFilters,
  IRejectReport
} from '@/interfaces/reports.interfaces';
import { executeAnalyticsQuery } from '@/database/analytics';
import { BaseRepository } from './base.repository';

export class ReportsRepository extends BaseRepository implements IReportsRepository {
  
  async getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport> {
    try {
      const { report_level = 'ac', report_days, ac_code } = filters;

      // Build WHERE conditions
      let whereConditions: string[] = [];
      let queryParams: any[] = [];

      // Add date filter based on report_days
      if (report_days && report_days !== 'all') {
        let dateCondition = '';
        switch (report_days) {
          case 'today':
            dateCondition = 'DATE(i.interview_date) = CURDATE()';
            break;
          case 'yesterday':
            dateCondition = 'DATE(i.interview_date) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
            break;
          case 'day before yesterday':
            dateCondition = 'DATE(i.interview_date) = DATE_SUB(CURDATE(), INTERVAL 2 DAY)';
            break;
          case 'last 3 days':
            dateCondition = 'i.interview_date >= DATE_SUB(CURDATE(), INTERVAL 3 DAY)';
            break;
          case 'last 7 days':
            dateCondition = 'i.interview_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
            break;
          case 'last 15 days':
            dateCondition = 'i.interview_date >= DATE_SUB(CURDATE(), INTERVAL 15 DAY)';
            break;
          case 'currentmonth':
            dateCondition = 'YEAR(i.interview_date) = YEAR(CURDATE()) AND MONTH(i.interview_date) = MONTH(CURDATE())';
            break;
          default:
            // For 'all' or any other value, don't add date filter
            break;
        }
        if (dateCondition) {
          whereConditions.push(dateCondition);
        }
      }

      if (ac_code) {
        whereConditions.push('i.ac_code = ?');
        queryParams.push(ac_code);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      let query = '';
      let results: any[] = [];

      // Build query based on report level
      switch (report_level) {
        case 'ac':
          query = `
            SELECT 
              i.ac_code,
              ma.ac_name,
              COUNT(*) as total_interviews,
              COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
              COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
              COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
              COUNT(DISTINCT i.interviewer_id) as total_interviewers,
              COUNT(DISTINCT i.ps_code) as total_polling_stations
            FROM interview i
            LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
            ${whereClause}
            GROUP BY i.ac_code, ma.ac_name
            ORDER BY i.ac_code
          `;
          break;

        case 'interviewer':
          query = `
            SELECT 
              i.interviewer_id,
              COUNT(*) as total_interviews,
              COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
              COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
              COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
              COUNT(DISTINCT i.ps_code) as total_polling_stations,
              MIN(i.interview_date) as first_interview_date,
              MAX(i.interview_date) as last_interview_date
            FROM interview i
            ${whereClause}
            GROUP BY i.interviewer_id
            ORDER BY total_interviews DESC
          `;
          break;

        case 'polingstation':
          query = `
            SELECT 
              i.ps_code,
              mps.polling_station_name,
              i.ac_code,
              ma.ac_name,
              COUNT(*) as total_interviews,
              COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
              COUNT(CASE WHEN i.status IN (20, 25) THEN 1 END) as rejected_interviews,
              COUNT(CASE WHEN i.status IN (30, 40, 50, 60, 70, 80) THEN 1 END) as pending_interviews,
              COUNT(DISTINCT i.interviewer_id) as total_interviewers
            FROM interview i
            LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
            LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
            ${whereClause}
            GROUP BY i.ps_code, mps.polling_station_name, i.ac_code, ma.ac_name
            ORDER BY i.ac_code, i.ps_code
          `;
          break;

        default:
          throw new Error('Invalid report level');
      }

      results = await executeAnalyticsQuery(query, queryParams);

      // Calculate summary statistics
      const summary = results.reduce((acc, row) => {
        acc.total_interviews += row.total_interviews || 0;
        acc.valid_interviews += row.valid_interviews || 0;
        acc.rejected_interviews += row.rejected_interviews || 0;
        acc.pending_interviews += row.pending_interviews || 0;
        return acc;
      }, {
        total_interviews: 0,
        valid_interviews: 0,
        rejected_interviews: 0,
        pending_interviews: 0
      });

      return {
        report_level,
        filters: {
          report_days,
          ac_code
        },
        data: results,
        summary,
        total_records: results.length
      };
    } catch (error) {
      this.logError('getProgressReport', error);
      throw error;
    }
  }

  async getRejectReport(filters: IRejectReportFilters): Promise<IRejectReport> {
    try {
      const { report_days, ac_code, interviewer_id, status_reason_reject } = filters;

      // Build WHERE conditions for rejected interviews
      let whereConditions = ['i.status IN (20, 25)']; // Rejected statuses
      let queryParams: any[] = [];

      if (report_days) {
        whereConditions.push('i.report_days = ?');
        queryParams.push(report_days);
      }

      if (ac_code) {
        whereConditions.push('i.ac_code = ?');
        queryParams.push(ac_code);
      }

      if (interviewer_id) {
        whereConditions.push('i.interviewer_id = ?');
        queryParams.push(interviewer_id);
      }

      if (status_reason_reject) {
        whereConditions.push('i.status_reason_reject = ?');
        queryParams.push(status_reason_reject);
      }

      const whereClause = whereConditions.join(' AND ');

      const query = `
        SELECT 
          i.server_id,
          i.interview_date,
          i.start_time,
          i.end_time,
          i.total_duration,
          i.respondent_name,
          i.mobile_no,
          i.status,
          i.status_reason_reject,
          i.ac_code,
          ma.ac_name,
          i.ps_code,
          mps.polling_station_name,
          i.interviewer_id,
          i.supervisor_id,
          CASE 
            WHEN i.status_reason_reject = 21 THEN 'Short Interview'
            WHEN i.status_reason_reject = 22 THEN 'Duplicate Mobile Number'
            WHEN i.status_reason_reject = 26 THEN 'GPS Check Failed'
            WHEN i.status_reason_reject = 27 THEN 'GPS Not Available'
            WHEN i.status_reason_reject = 31 THEN 'TBC Rejection'
            WHEN i.status_reason_reject = 32 THEN 'TBC Audio Issue'
            WHEN i.status_reason_reject = 33 THEN 'TBC Data Issue'
            WHEN i.status_reason_reject = 34 THEN 'TBC Quality Issue'
            WHEN i.status_reason_reject = 35 THEN 'TBC Other Issue'
            ELSE 'Other'
          END as rejection_reason_text
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        LEFT JOIN master_polling_station mps ON i.ps_code = mps.polling_station_no
        WHERE ${whereClause}
        ORDER BY i.interview_date DESC, i.start_time DESC
      `;

      const results = await executeAnalyticsQuery<any>(query, queryParams);

      // Calculate summary by rejection reason
      const rejectionSummary = results.reduce((acc: any, row) => {
        const reason = row.rejection_reason_text || 'Unknown';
        if (!acc[reason]) {
          acc[reason] = 0;
        }
        acc[reason]++;
        return acc;
      }, {});

      // Calculate summary by status
      const statusSummary = results.reduce((acc: any, row) => {
        const status = row.status === 20 ? 'Rejected' : 'Rejected by QC';
        if (!acc[status]) {
          acc[status] = 0;
        }
        acc[status]++;
        return acc;
      }, {});

      return {
        filters: {
          report_days,
          ac_code,
          interviewer_id,
          status_reason_reject
        },
        rejected_interviews: results,
        rejection_summary: rejectionSummary,
        status_summary: statusSummary,
        total_rejected: results.length
      };
    } catch (error) {
      this.logError('getRejectReport', error);
      throw error;
    }
  }

  // Utility Methods for Reports
  async getACListForDropdown(agencyId: number = 1): Promise<{ [key: string]: string }> {
    try {
      // Get AC codes from master_ac table
      const acCodesQuery = `SELECT ac_code FROM master_ac WHERE ac_code != 0 AND agency_id = ?`;
      const acCodesResults = await executeAnalyticsQuery(acCodesQuery, [agencyId]);
      const acCodes = acCodesResults.map((row: any) => row.ac_code);
      
      // Build query to get AC list with interview counts
      let query = `
        SELECT DISTINCT i.ac_code, ma.ac_name
        FROM interview i
        LEFT JOIN master_ac ma ON i.ac_code = ma.ac_code
        WHERE i.agency_id = ?
      `;

      const params: any[] = [agencyId];

      // Add AC code filter exactly like Yii2: andWhere(['IN', 'ac_code', $ac_codes])
      if (acCodes.length > 0) {
        const placeholders = acCodes.map(() => '?').join(',');
        query += ` AND i.ac_code IN (${placeholders})`;
        params.push(...acCodes);
      }

      query += ' ORDER BY i.ac_code';

      // Execute query using the analytics database
      const results = await executeAnalyticsQuery(query, params);

      // Convert to key-value mapping like Yii2 ArrayHelper::map
      const acListMap: { [key: string]: string } = {};
      results.forEach((item: any) => {
        if (item.ac_code) {
          acListMap[item.ac_code] = `${item.ac_code} - ${item.ac_name || 'Unknown AC'}`;
        }
      });

      return acListMap;
    } catch (error) {
      this.logError('getACListForDropdown', error);
      throw error;
    }
  }

  async getAgencyList(): Promise<{ [key: string]: string }> {
    try {
      // Get distinct agency IDs from interview table
      const query = `
        SELECT DISTINCT agency_id, COUNT(*) as interview_count
        FROM interview 
        WHERE agency_id IS NOT NULL
        GROUP BY agency_id
        ORDER BY agency_id
      `;

      const results = await executeAnalyticsQuery<any>(query);

      // Convert to key-value mapping
      const agencyListMap: { [key: string]: string } = {};
      results.forEach((item: any) => {
        if (item.agency_id) {
          agencyListMap[item.agency_id] = `Agency ${item.agency_id} (${item.interview_count} interviews)`;
        }
      });

      // Add default agencies if not present
      if (!agencyListMap['1']) {
        agencyListMap['1'] = 'Agency 1';
      }
      if (!agencyListMap['4']) {
        agencyListMap['4'] = 'Agency 4';
      }

      return agencyListMap;
    } catch (error) {
      this.logError('getAgencyList', error);
      throw error;
    }
  }
}
