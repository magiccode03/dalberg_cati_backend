/**
 * PS Covered Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for PS Covered functionality
 * Based on comprehensive API documentation from pscoverd.md
 */

import { 
  IPSCoveredRepository,
  IPSCoveredFilters,
  IPSCoveredReport,
  IPSCoveredType,
  PSCoveredTypeEnum,
  ReportDaysEnum,
  PS_COVERED_QUERY_CONFIGS,
  PS_COVERED_TYPES
} from '@/interfaces/ps-covered.interfaces';
import { executeAnalyticsQuery } from '@/database/analytics';
import { BaseRepository } from './base.repository';

export class PSCoveredRepository extends BaseRepository implements IPSCoveredRepository {
  
  async getPSCoveredReport(filters: IPSCoveredFilters): Promise<IPSCoveredReport> {
    try {
      const { 
        ps_covered, 
        report_days = 'all', 
        custom_date, 
        custom_date_end, 
        district_code, 
        ac_code, 
        pc_code, 
        interviewer_id, 
        supervisor_id, 
        enumerator_id, 
        mandal_id, 
        agency_id, 
        is_ppm_user 
      } = filters;

      // Build base WHERE conditions
      const baseConditions = this.buildBaseConditions(report_days, custom_date, custom_date_end, agency_id, is_ppm_user);
      
      // Get PS Covered configuration
      const psCoveredConfig = PS_COVERED_QUERY_CONFIGS[ps_covered as PSCoveredTypeEnum];
      if (!psCoveredConfig) {
        throw new Error(`Invalid PS covered type: ${ps_covered}`);
      }

      // Build the main PS Covered query based on MD documentation
      const psList = await this.getPSCoveredList(baseConditions, psCoveredConfig, filters);
      
      // Get detailed metrics for each PS
      const psListWithDetails = await this.getPSCoveredDetails(psList, baseConditions, filters);

      // Get title based on PS covered type
      const psCoveredType = PS_COVERED_TYPES.find(type => type.value === ps_covered);
      const title = psCoveredType ? psCoveredType.label : 'PS Covered Report';

      return {
        title,
        ps_covered_type: ps_covered,
        total_ps_covered: psListWithDetails.length,
        ps_list: psListWithDetails,
        applied_filters: filters
      };
    } catch (error) {
      this.logError('getPSCoveredReport', error);
      throw error;
    }
  }

  private buildBaseConditions(report_days?: string, custom_date?: string, custom_date_end?: string, agency_id?: number | null, is_ppm_user?: boolean): string {
    let conditions = '1=1';

    // Agency filtering - only apply if user is not PPM
    if (!is_ppm_user && agency_id !== undefined && agency_id !== null) {
      conditions += ` AND agency_id = ${agency_id}`;
    }

    // Date filtering based on report_days - Based on MD documentation
    if (report_days && report_days !== 'all') {
      switch (report_days) {
        case 'yesterday':
          conditions += ` AND interview_date = '${this.getDateString(-1)}'`;
          break;
        case 'dby': // day before yesterday
          conditions += ` AND interview_date = '${this.getDateString(-2)}'`;
          break;
        case 'custom':
          if (custom_date && custom_date_end) {
            conditions += ` AND interview_date >= '${custom_date}' AND interview_date <= '${custom_date_end}'`;
          }
          break;
        case 'l3': // last 3 days
          conditions += ` AND interview_date >= '${this.getDateString(-3)}' AND interview_date < '${this.getDateString(0)}'`;
          break;
        case 'l7': // last 7 days
          conditions += ` AND interview_date >= '${this.getDateString(-7)}' AND interview_date < '${this.getDateString(0)}'`;
          break;
        case 'l15': // last 15 days
          conditions += ` AND interview_date >= '${this.getDateString(-15)}' AND interview_date < '${this.getDateString(0)}'`;
          break;
        case 'currentmonth':
          const firstDayOfMonth = new Date().toISOString().slice(0, 7) + '-01';
          conditions += ` AND interview_date >= '${firstDayOfMonth}' AND interview_date < '${this.getDateString(0)}'`;
          break;
        default: // today
          conditions += ` AND interview_date = '${this.getDateString(0)}'`;
          break;
      }
    }

    return conditions;
  }

  private getDateString(daysOffset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    return date.toISOString().split('T')[0];
  }

  private async getPSCoveredList(baseConditions: string, psCoveredConfig: any, filters: IPSCoveredFilters): Promise<Array<{ps_code: string, district_code: string, ac_code: string, pc_code: string}>> {
    const { district_code, ac_code, pc_code, interviewer_id, supervisor_id, enumerator_id, mandal_id } = filters;

    // Build additional filters
    let additionalFilters = '';
    if (district_code && district_code !== 'all') {
      additionalFilters += ` AND district_code = '${district_code}'`;
    }
    if (ac_code && ac_code !== 'all') {
      additionalFilters += ` AND ac_code = ${ac_code}`;
    }
    if (pc_code && pc_code !== 'all') {
      additionalFilters += ` AND pc_code = '${pc_code}'`;
    }
    if (interviewer_id && interviewer_id !== 'all') {
      additionalFilters += ` AND interviewer_id = '${interviewer_id}'`;
    }
    if (supervisor_id && supervisor_id !== 'all') {
      additionalFilters += ` AND supervisor_id = '${supervisor_id}'`;
    }
    if (enumerator_id && enumerator_id !== 'all') {
      additionalFilters += ` AND enumerator_id = '${enumerator_id}'`;
    }
    if (mandal_id && mandal_id !== 'all') {
      additionalFilters += ` AND mandal_id = '${mandal_id}'`;
    }

    // Build the query based on PS covered type - Based on MD documentation
    let query = `
      ${psCoveredConfig.base_query}
      FROM interview
      WHERE ${baseConditions}
      ${additionalFilters}
    `;

    // Add status filter if specified
    if (psCoveredConfig.status_filter) {
      query += ` AND ${psCoveredConfig.status_filter}`;
    }

    // Add GROUP BY and HAVING clauses
    query += ` ${psCoveredConfig.group_by_clause}`;
    if (psCoveredConfig.having_clause) {
      query += ` ${psCoveredConfig.having_clause}`;
    }

    query += ` ORDER BY ps_code ASC`;

    const results = await executeAnalyticsQuery(query);
    
    return results.map((row: any) => ({
      ps_code: row.ps_code,
      district_code: row.district_code || '',
      ac_code: row.ac_code || '',
      pc_code: row.pc_code || ''
    }));
  }

  private async getPSCoveredDetails(psList: Array<{ps_code: string, district_code: string, ac_code: string, pc_code: string}>, baseConditions: string, filters: IPSCoveredFilters): Promise<any[]> {
    const { district_code, ac_code, pc_code, interviewer_id, supervisor_id, enumerator_id, mandal_id } = filters;

    // Build additional filters
    let additionalFilters = '';
    if (district_code && district_code !== 'all') {
      additionalFilters += ` AND district_code = '${district_code}'`;
    }
    if (ac_code && ac_code !== 'all') {
      additionalFilters += ` AND ac_code = ${ac_code}`;
    }
    if (pc_code && pc_code !== 'all') {
      additionalFilters += ` AND pc_code = '${pc_code}'`;
    }
    if (interviewer_id && interviewer_id !== 'all') {
      additionalFilters += ` AND interviewer_id = '${interviewer_id}'`;
    }
    if (supervisor_id && supervisor_id !== 'all') {
      additionalFilters += ` AND supervisor_id = '${supervisor_id}'`;
    }
    if (enumerator_id && enumerator_id !== 'all') {
      additionalFilters += ` AND enumerator_id = '${enumerator_id}'`;
    }
    if (mandal_id && mandal_id !== 'all') {
      additionalFilters += ` AND mandal_id = '${mandal_id}'`;
    }

    const psListWithDetails = [];

    for (let i = 0; i < psList.length; i++) {
      const ps = psList[i];
      
      // Get detailed metrics for this PS - Based on MD documentation
      const detailQuery = `
        SELECT 
          '${ps.ps_code}' as ps_code,
          (SELECT COUNT(DISTINCT interviewer_id) FROM interview WHERE ${baseConditions} AND ps_code = '${ps.ps_code}' ${additionalFilters}) as no_of_interviewers_worked,
          (SELECT COUNT(server_id) FROM interview WHERE ${baseConditions} AND ps_code = '${ps.ps_code}' ${additionalFilters}) as completed_interviews,
          (SELECT COUNT(server_id) FROM interview WHERE ${baseConditions} AND ps_code = '${ps.ps_code}' AND status = 10 ${additionalFilters}) as valid_interviews,
          (SELECT COUNT(server_id) FROM interview WHERE ${baseConditions} AND ps_code = '${ps.ps_code}' AND (status = 30 OR status = 40) ${additionalFilters}) as interviews_under_qc,
          (SELECT COUNT(server_id) FROM interview WHERE ${baseConditions} AND ps_code = '${ps.ps_code}' AND status = 20 ${additionalFilters}) as rejected_interviews
      `;

      const detailResult = await executeAnalyticsQuery(detailQuery);
      const details = detailResult[0] as any || {};

      // Get interviewer details for this PS
      const interviewerQuery = `
        SELECT 
          interviewer_id,
          COUNT(server_id) as full_interviews
        FROM interview 
        WHERE ${baseConditions} AND ps_code = '${ps.ps_code}' ${additionalFilters}
        GROUP BY interviewer_id
        ORDER BY full_interviews DESC
      `;

      const interviewerResults = await executeAnalyticsQuery(interviewerQuery);
      const interviewers = interviewerResults.map((row: any) => ({
        interviewer_id: row.interviewer_id,
        full_interviews: row.full_interviews
      }));

      psListWithDetails.push({
        sr_no: i + 1,
        ps_code: ps.ps_code,
        no_of_interviewers_worked: details.no_of_interviewers_worked || 0,
        completed_interviews: details.completed_interviews || 0,
        valid_interviews: details.valid_interviews || 0,
        interviews_under_qc: details.interviews_under_qc || 0,
        rejected_interviews: details.rejected_interviews || 0,
        interviewers
      });
    }

    return psListWithDetails;
  }

  async getPSCoveredTypes(): Promise<IPSCoveredType[]> {
    try {
      // Return the predefined PS covered types from the interface
      return PS_COVERED_TYPES;
    } catch (error) {
      this.logError('getPSCoveredTypes', error);
      throw error;
    }
  }
}
