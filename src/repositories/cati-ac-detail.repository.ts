import { executeCatiQuery, executeCatiQueryOne } from '@/database/cati';
import { ICatiAcDetail, ICatiAcDetailFilters, ICatiAcDetailPagination, ICatiAcDetailSummary } from '@/interfaces/cati.interfaces';
import { logger } from '@/utils/logger';

/**
 * Repository for CATI AC Detail operations
 */
export class CatiAcDetailRepository {
  private readonly tableName = 'survey_master_ac';

  /**
   * Find AC detail by AC code
   */
  async findByAcCode(acCode: number): Promise<ICatiAcDetail | null> {
    try {
      const query = `
        SELECT 
          sma.zone_code_custom,
          sma.zone_name_custom,
          sma.zone_code,
          sma.zone_name,
          sma.district_code,
          sma.district_name,
          sma.pc_code,
          sma.pc_name,
          sma.ac_code,
          sma.ac_name,
          sma.mla_name,
          sma.electorate,
          sma.winner_2014,
          sma.tdp_2014,
          sma.bjp_2014,
          sma.ysrcp_2014,
          sma.inc_2014,
          sma.jsp_2014,
          sma.others_2014,
          sma.nota_2014,
          sma.total_count,
          sma.winner_2019_ae,
          sma.tdp_margin_2019_ae,
          sma.tdp_2019_ae,
          sma.ysrcp_2019_ae,
          sma.inc_2019_ae,
          sma.jsp_2019_ae,
          sma.bjp_2019_ae,
          sma.others_2019_ae,
          sma.nota_2019_ae,
          sma.agency_id,
          sma.calling_data,
          sma.total_data,
          sma.assigned_data,
          sma.pending_data,
          sma.complete_data,
          sma.call_status1,
          sma.call_status2,
          sma.call_status3,
          sma.call_status4,
          sma.data_maharastra1,
          sma.data_maharastra2,
          sma.reject_call,
          sma.incomplete_call,
          sma.success_interview,
          sma.success_interview_below_18,
          sma.data_in_file,
          sma.data_available,
          sma.date_of_election,
          sma.last_date_of_cati,
          sma.tdp_margin_weight,
          sma.tdp_margin_nonweight,
          sma.tdp_margin_weight_2019,
          sma.tdp_margin_nonweight_2019,
          COALESCE(COUNT(cmd.phone), 0) as pending_for_assign
        FROM ${this.tableName} sma
        LEFT JOIN caller_master_data cmd ON sma.ac_code = cmd.ac_code AND cmd.status = 0
        WHERE sma.ac_code = ?
        GROUP BY sma.ac_code, sma.zone_code_custom, sma.zone_name_custom, sma.zone_code, sma.zone_name, sma.district_code, sma.district_name, sma.pc_code, sma.pc_name, sma.ac_name, sma.mla_name, sma.electorate, sma.winner_2014, sma.tdp_2014, sma.bjp_2014, sma.ysrcp_2014, sma.inc_2014, sma.jsp_2014, sma.others_2014, sma.nota_2014, sma.total_count, sma.winner_2019_ae, sma.tdp_margin_2019_ae, sma.tdp_2019_ae, sma.ysrcp_2019_ae, sma.inc_2019_ae, sma.jsp_2019_ae, sma.bjp_2019_ae, sma.others_2019_ae, sma.nota_2019_ae, sma.agency_id, sma.calling_data, sma.total_data, sma.assigned_data, sma.pending_data, sma.complete_data, sma.call_status1, sma.call_status2, sma.call_status3, sma.call_status4, sma.data_maharastra1, sma.data_maharastra2, sma.reject_call, sma.incomplete_call, sma.success_interview, sma.success_interview_below_18, sma.data_in_file, sma.data_available, sma.date_of_election, sma.last_date_of_cati, sma.tdp_margin_weight, sma.tdp_margin_nonweight, sma.tdp_margin_weight_2019, sma.tdp_margin_nonweight_2019
        LIMIT 1
      `;

      const result = await executeCatiQueryOne<ICatiAcDetail>(query, [acCode]);
      
      if (result) {
        logger.info('AC detail found by AC code', { acCode, acName: result.ac_name });
      } else {
        logger.info('No AC detail found for AC code', { acCode });
      }

      return result;
    } catch (error) {
      logger.error('Error finding AC detail by AC code:', { acCode, error });
      throw error;
    }
  }

  /**
   * Find all AC details with filters, pagination, and sorting
   */
  async findAll(
    filters: ICatiAcDetailFilters = {},
    pagination: ICatiAcDetailPagination = { page: 1, limit: 10, offset: 0 },
    sortBy: string = 'ac_name',
    sortOrder: 'ASC' | 'DESC' = 'ASC',
    groupId?: number | null
  ): Promise<{ data: ICatiAcDetail[]; total: number }> {
    try {
      // Build WHERE clause
      const whereConditions: string[] = [];
      const queryParams: unknown[] = [];

      if (filters.zone_code_custom !== undefined) {
        whereConditions.push('zone_code_custom = ?');
        queryParams.push(filters.zone_code_custom);
      }

      if (filters.zone_name_custom) {
        whereConditions.push('zone_name_custom LIKE ?');
        queryParams.push(`%${filters.zone_name_custom}%`);
      }

      if (filters.zone_code !== undefined) {
        whereConditions.push('zone_code = ?');
        queryParams.push(filters.zone_code);
      }

      if (filters.zone_name) {
        whereConditions.push('zone_name LIKE ?');
        queryParams.push(`%${filters.zone_name}%`);
      }

      if (filters.district_code !== undefined) {
        whereConditions.push('district_code = ?');
        queryParams.push(filters.district_code);
      }

      if (filters.district_name) {
        whereConditions.push('district_name LIKE ?');
        queryParams.push(`%${filters.district_name}%`);
      }

      if (filters.pc_code !== undefined) {
        whereConditions.push('pc_code = ?');
        queryParams.push(filters.pc_code);
      }

      if (filters.pc_name) {
        whereConditions.push('pc_name LIKE ?');
        queryParams.push(`%${filters.pc_name}%`);
      }

      if (filters.ac_code !== undefined) {
        whereConditions.push('ac_code = ?');
        queryParams.push(filters.ac_code);
      }

      if (filters.ac_name) {
        whereConditions.push('ac_name LIKE ?');
        queryParams.push(`%${filters.ac_name}%`);
      }

      if (filters.mla_name) {
        whereConditions.push('mla_name LIKE ?');
        queryParams.push(`%${filters.mla_name}%`);
      }

      if (filters.winner_2014) {
        whereConditions.push('winner_2014 = ?');
        queryParams.push(filters.winner_2014);
      }

      if (filters.winner_2019_ae) {
        whereConditions.push('winner_2019_ae = ?');
        queryParams.push(filters.winner_2019_ae);
      }

      if (filters.agency_id !== undefined) {
        whereConditions.push('agency_id = ?');
        queryParams.push(filters.agency_id);
      }

      // Apply group filtering when groupId is provided
      // Group users can only see AC details for their assigned group
      if (groupId !== undefined && groupId !== null) {
        whereConditions.push(`ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ?
        )`);
        queryParams.push(groupId);
      }

      if (filters.min_electorate !== undefined) {
        whereConditions.push('electorate >= ?');
        queryParams.push(filters.min_electorate);
      }

      if (filters.max_electorate !== undefined) {
        whereConditions.push('electorate <= ?');
        queryParams.push(filters.max_electorate);
      }

      if (filters.min_total_data !== undefined) {
        whereConditions.push('total_data >= ?');
        queryParams.push(filters.min_total_data);
      }

      if (filters.max_total_data !== undefined) {
        whereConditions.push('total_data <= ?');
        queryParams.push(filters.max_total_data);
      }

      if (filters.min_complete_data !== undefined) {
        whereConditions.push('complete_data >= ?');
        queryParams.push(filters.min_complete_data);
      }

      if (filters.max_complete_data !== undefined) {
        whereConditions.push('complete_data <= ?');
        queryParams.push(filters.max_complete_data);
      }

      if (filters.min_success_interview !== undefined) {
        whereConditions.push('success_interview >= ?');
        queryParams.push(filters.min_success_interview);
      }

      if (filters.max_success_interview !== undefined) {
        whereConditions.push('success_interview <= ?');
        queryParams.push(filters.max_success_interview);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Get total count
      const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
      const countResult = await executeCatiQueryOne<{ total: number }>(countQuery, queryParams);
      const total = countResult?.total || 0;

      // Build main query with pagination and sorting
      const query = `
        SELECT 
          sma.zone_code_custom,
          sma.zone_name_custom,
          sma.zone_code,
          sma.zone_name,
          sma.district_code,
          sma.district_name,
          sma.pc_code,
          sma.pc_name,
          sma.ac_code,
          sma.ac_name,
          sma.mla_name,
          sma.electorate,
          sma.winner_2014,
          sma.tdp_2014,
          sma.bjp_2014,
          sma.ysrcp_2014,
          sma.inc_2014,
          sma.jsp_2014,
          sma.others_2014,
          sma.nota_2014,
          sma.total_count,
          sma.winner_2019_ae,
          sma.tdp_margin_2019_ae,
          sma.tdp_2019_ae,
          sma.ysrcp_2019_ae,
          sma.inc_2019_ae,
          sma.jsp_2019_ae,
          sma.bjp_2019_ae,
          sma.others_2019_ae,
          sma.nota_2019_ae,
          sma.agency_id,
          sma.calling_data,
          sma.total_data,
          sma.assigned_data,
          sma.pending_data as pending_for_assign,
          sma.complete_data,
          sma.call_status1,
          sma.call_status2,
          sma.call_status3,
          sma.call_status4,
          sma.data_maharastra1,
          sma.data_maharastra2,
          sma.reject_call,
          sma.incomplete_call,
          sma.success_interview,
          sma.success_interview_below_18,
          sma.data_in_file,
          sma.data_available,
          sma.date_of_election,
          sma.last_date_of_cati,
          sma.tdp_margin_weight,
          sma.tdp_margin_nonweight,
          sma.tdp_margin_weight_2019,
          sma.tdp_margin_nonweight_2019
        FROM ${this.tableName} sma
        ${whereClause}
        GROUP BY sma.ac_code, sma.zone_code_custom, sma.zone_name_custom, sma.zone_code, sma.zone_name, sma.district_code, sma.district_name, sma.pc_code, sma.pc_name, sma.ac_name, sma.mla_name, sma.electorate, sma.winner_2014, sma.tdp_2014, sma.bjp_2014, sma.ysrcp_2014, sma.inc_2014, sma.jsp_2014, sma.others_2014, sma.nota_2014, sma.total_count, sma.winner_2019_ae, sma.tdp_margin_2019_ae, sma.tdp_2019_ae, sma.ysrcp_2019_ae, sma.inc_2019_ae, sma.jsp_2019_ae, sma.bjp_2019_ae, sma.others_2019_ae, sma.nota_2019_ae, sma.agency_id, sma.calling_data, sma.total_data, sma.assigned_data, sma.pending_data, sma.complete_data, sma.call_status1, sma.call_status2, sma.call_status3, sma.call_status4, sma.data_maharastra1, sma.data_maharastra2, sma.reject_call, sma.incomplete_call, sma.success_interview, sma.success_interview_below_18, sma.data_in_file, sma.data_available, sma.date_of_election, sma.last_date_of_cati, sma.tdp_margin_weight, sma.tdp_margin_nonweight, sma.tdp_margin_weight_2019, sma.tdp_margin_nonweight_2019
        ORDER BY ${sortBy} ${sortOrder}
        LIMIT ? OFFSET ?
      `;

      const dataQueryParams = [...queryParams, pagination.limit, pagination.offset];
      const data = await executeCatiQuery<ICatiAcDetail>(query, dataQueryParams);

      logger.info('AC details retrieved with filters', {
        filters,
        pagination,
        total,
        returnedCount: data.length
      });

      return { data, total };
    } catch (error) {
      logger.error('Error finding AC details:', { filters, pagination, error });
      throw error;
    }
  }

  /**
   * Get AC details with data-entry specific statistics
   * Aggregates data_entry_total_data, data_entry_assigned_data, data_entry_complete_data per AC
   */
  async findAllWithDataEntry(
    filters: ICatiAcDetailFilters = {},
    pagination: ICatiAcDetailPagination = { page: 1, limit: 10, offset: 0 },
    sortBy: string = 'ac_name',
    sortOrder: 'ASC' | 'DESC' = 'ASC',
    groupId?: number | null
  ): Promise<{ data: ICatiAcDetail[]; total: number }> {
    try {
      // Build WHERE clause for survey_master_ac (same filters as findAll)
      const whereConditions: string[] = [];
      const queryParams: unknown[] = [];

      if (filters.zone_code_custom !== undefined) {
        whereConditions.push('zone_code_custom = ?');
        queryParams.push(filters.zone_code_custom);
      }
      if (filters.zone_name_custom) {
        whereConditions.push('zone_name_custom LIKE ?');
        queryParams.push(`%${filters.zone_name_custom}%`);
      }
      if (filters.zone_code !== undefined) {
        whereConditions.push('zone_code = ?');
        queryParams.push(filters.zone_code);
      }
      if (filters.zone_name) {
        whereConditions.push('zone_name LIKE ?');
        queryParams.push(`%${filters.zone_name}%`);
      }
      if (filters.district_code !== undefined) {
        whereConditions.push('district_code = ?');
        queryParams.push(filters.district_code);
      }
      if (filters.district_name) {
        whereConditions.push('district_name LIKE ?');
        queryParams.push(`%${filters.district_name}%`);
      }
      if (filters.pc_code !== undefined) {
        whereConditions.push('pc_code = ?');
        queryParams.push(filters.pc_code);
      }
      if (filters.pc_name) {
        whereConditions.push('pc_name LIKE ?');
        queryParams.push(`%${filters.pc_name}%`);
      }
      if (filters.ac_code !== undefined) {
        whereConditions.push('sma.ac_code = ?');
        queryParams.push(filters.ac_code);
      }
      if (filters.ac_name) {
        whereConditions.push('ac_name LIKE ?');
        queryParams.push(`%${filters.ac_name}%`);
      }
      if (filters.mla_name) {
        whereConditions.push('mla_name LIKE ?');
        queryParams.push(`%${filters.mla_name}%`);
      }
      if (filters.winner_2014) {
        whereConditions.push('winner_2014 = ?');
        queryParams.push(filters.winner_2014);
      }
      if (filters.winner_2019_ae) {
        whereConditions.push('winner_2019_ae = ?');
        queryParams.push(filters.winner_2019_ae);
      }
      if (filters.agency_id !== undefined) {
        whereConditions.push('agency_id = ?');
        queryParams.push(filters.agency_id);
      }

      // Apply group filtering when groupId is provided
      // Group users can only see AC details for their assigned group
      if (groupId !== undefined && groupId !== null) {
        whereConditions.push(`sma.ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ?
        )`);
        queryParams.push(groupId);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Count total ACs matching filters
      const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} sma ${whereClause}`;
      const countResult = await executeCatiQueryOne<{ total: number }>(countQuery, queryParams);
      const total = countResult?.total || 0;

      // Data query: left join cati_survey_calling_interview and call_reports for aggregation
      const query = `
        SELECT
          sma.zone_code_custom,
          sma.zone_name_custom,
          sma.zone_code,
          sma.zone_name,
          sma.district_code,
          sma.district_name,
          sma.pc_code,
          sma.pc_name,
          sma.ac_code,
          sma.ac_name,
          sma.mla_name,
          sma.electorate,
          sma.winner_2014,
          sma.tdp_2014,
          sma.bjp_2014,
          sma.ysrcp_2014,
          sma.inc_2014,
          sma.jsp_2014,
          sma.others_2014,
          sma.nota_2014,
          sma.total_count,
          sma.winner_2019_ae,
          sma.tdp_margin_2019_ae,
          sma.tdp_2019_ae,
          sma.ysrcp_2019_ae,
          sma.inc_2019_ae,
          sma.jsp_2019_ae,
          sma.bjp_2019_ae,
          sma.others_2019_ae,
          sma.nota_2019_ae,
          sma.agency_id,
          sma.calling_data,
          sma.total_data,
          sma.assigned_data,
          sma.pending_data,
          sma.complete_data,
          sma.call_status1,
          sma.call_status2,
          sma.call_status3,
          sma.call_status4,
          sma.data_maharastra1,
          sma.data_maharastra2,
          sma.reject_call,
          sma.incomplete_call,
          sma.success_interview,
          sma.success_interview_below_18,
          sma.data_in_file,
          sma.data_available,
          sma.date_of_election,
          sma.last_date_of_cati,
          sma.tdp_margin_weight,
          sma.tdp_margin_nonweight,
          sma.tdp_margin_weight_2019,
          sma.tdp_margin_nonweight_2019,
          -- Data-entry specific aggregates
          COALESCE(SUM(CASE WHEN csci.status = 4 AND ((cr.talk_duration > 180 AND DATE(csci.call_date) <= '2025-11-05') OR (cr.talk_duration > 60 AND DATE(csci.call_date) > '2025-11-05')) THEN 1 ELSE 0 END), 0) AS data_entry_total_data,
          COALESCE(SUM(CASE WHEN csci.status = 4 AND csci.data_entry_user IS NOT NULL AND csci.data_entry_assign_date IS NOT NULL THEN 1 ELSE 0 END), 0) AS data_entry_assigned_data,
          COALESCE(SUM(CASE WHEN csci.status = 2 AND csci.data_entry_status = 1 AND csci.data_entry_user IS NOT NULL AND csci.data_entry_complete_date IS NOT NULL THEN 1 ELSE 0 END), 0) AS data_entry_complete_data
        FROM ${this.tableName} sma
        LEFT JOIN cati_survey_calling_interview csci ON csci.ac_code = sma.ac_code
        LEFT JOIN call_reports cr ON cr.call_id = csci.callid
        ${whereClause}
        GROUP BY sma.ac_code
        ORDER BY ${sortBy} ${sortOrder}
        LIMIT ? OFFSET ?
      `;

      const dataQueryParams = [...queryParams, pagination.limit, pagination.offset];
      const data = await executeCatiQuery<ICatiAcDetail>(query, dataQueryParams);

      logger.info('AC details (data-entry) retrieved with filters', {
        filters,
        pagination,
        total,
        returnedCount: data.length
      });

      return { data, total };
    } catch (error) {
      logger.error('Error finding AC details (data-entry):', { filters, pagination, error });
      throw error;
    }
  }

  /**
   * Get AC detail summary statistics
   */
  async getSummary(groupId?: number | null): Promise<ICatiAcDetailSummary> {
    try {
      // Build group filter condition if groupId is provided
      const groupFilterClause = (groupId !== undefined && groupId !== null)
        ? ` WHERE ac_code IN (
            SELECT DISTINCT csci.ac_code 
            FROM cati_survey_calling_interview csci 
            JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
            WHERE tu.telecalling_group_id = ${groupId}
          )`
        : '';

      // Get basic counts
      const basicStatsQuery = `
        SELECT 
          COUNT(*) as total_ac,
          SUM(COALESCE(electorate, 0)) as total_electorate,
          SUM(COALESCE(total_data, 0)) as total_data,
          SUM(COALESCE(complete_data, 0)) as total_complete_data,
          SUM(COALESCE(success_interview, 0)) as total_success_interview
        FROM ${this.tableName}
        ${groupFilterClause}
      `;

      const basicStats = await executeCatiQueryOne<{
        total_ac: number;
        total_electorate: number;
        total_data: number;
        total_complete_data: number;
        total_success_interview: number;
      }>(basicStatsQuery);

      // Get ACs by winner 2014
      const winner2014StatsQuery = `
        SELECT 
          winner_2014,
          COUNT(*) as count
        FROM ${this.tableName}
        WHERE winner_2014 IS NOT NULL
        ${groupFilterClause ? `AND ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ${groupId}
        )` : ''}
        GROUP BY winner_2014
        ORDER BY count DESC
      `;

      const winner2014Stats = await executeCatiQuery<{ winner_2014: string; count: number }>(winner2014StatsQuery);

      // Get ACs by winner 2019 AE
      const winner2019StatsQuery = `
        SELECT 
          winner_2019_ae,
          COUNT(*) as count
        FROM ${this.tableName}
        WHERE winner_2019_ae IS NOT NULL
        ${groupFilterClause ? `AND ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ${groupId}
        )` : ''}
        GROUP BY winner_2019_ae
        ORDER BY count DESC
      `;

      const winner2019Stats = await executeCatiQuery<{ winner_2019_ae: string; count: number }>(winner2019StatsQuery);

      // Get ACs by agency ID
      const agencyStatsQuery = `
        SELECT 
          agency_id,
          COUNT(*) as count
        FROM ${this.tableName}
        WHERE agency_id IS NOT NULL
        ${groupFilterClause ? `AND ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ${groupId}
        )` : ''}
        GROUP BY agency_id
        ORDER BY count DESC
      `;

      const agencyStats = await executeCatiQuery<{ agency_id: number; count: number }>(agencyStatsQuery);

      // Get top ACs by electorate
      const topElectorateQuery = `
        SELECT 
          ac_code,
          ac_name,
          electorate
        FROM ${this.tableName}
        WHERE electorate IS NOT NULL
        ${groupFilterClause ? `AND ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ${groupId}
        )` : ''}
        ORDER BY electorate DESC
        LIMIT 10
      `;

      const topElectorateStats = await executeCatiQuery<{
        ac_code: number;
        ac_name: string | null;
        electorate: number | null;
      }>(topElectorateQuery);

      // Get top ACs by success interview
      const topSuccessQuery = `
        SELECT 
          ac_code,
          ac_name,
          success_interview
        FROM ${this.tableName}
        WHERE success_interview IS NOT NULL
        ${groupFilterClause ? `AND ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ${groupId}
        )` : ''}
        ORDER BY success_interview DESC
        LIMIT 10
      `;

      const topSuccessStats = await executeCatiQuery<{
        ac_code: number;
        ac_name: string | null;
        success_interview: number | null;
      }>(topSuccessQuery);

      // Transform data
      const acByWinner2014: { [key: string]: number } = {};
      winner2014Stats.forEach(stat => {
        acByWinner2014[stat.winner_2014] = stat.count;
      });

      const acByWinner2019: { [key: string]: number } = {};
      winner2019Stats.forEach(stat => {
        acByWinner2019[stat.winner_2019_ae] = stat.count;
      });

      const acByAgency: { [key: string]: number } = {};
      agencyStats.forEach(stat => {
        acByAgency[stat.agency_id.toString()] = stat.count;
      });

      const summary: ICatiAcDetailSummary = {
        total_ac: basicStats?.total_ac || 0,
        total_electorate: basicStats?.total_electorate || 0,
        total_data: basicStats?.total_data || 0,
        total_complete_data: basicStats?.total_complete_data || 0,
        total_success_interview: basicStats?.total_success_interview || 0,
        ac_by_winner_2014: acByWinner2014,
        ac_by_winner_2019_ae: acByWinner2019,
        ac_by_agency: acByAgency,
        top_ac_by_electorate: topElectorateStats,
        top_ac_by_success_interview: topSuccessStats
      };

      logger.info('AC detail summary retrieved', {
        totalAc: summary.total_ac,
        totalElectorate: summary.total_electorate,
        totalData: summary.total_data
      });

      return summary;
    } catch (error) {
      logger.error('Error getting AC detail summary:', { error });
      throw error;
    }
  }

  /**
   * Check if AC code exists
   */
  async existsByAcCode(acCode: number): Promise<boolean> {
    try {
      const query = `SELECT 1 FROM ${this.tableName} WHERE ac_code = ? LIMIT 1`;
      const result = await executeCatiQueryOne<{ '1': number }>(query, [acCode]);
      return !!result;
    } catch (error) {
      logger.error('Error checking AC code existence:', { acCode, error });
      throw error;
    }
  }

  /**
   * Get AC details by district code
   */
  async findByDistrict(districtCode: number, groupId?: number | null): Promise<ICatiAcDetail[]> {
    try {
      const query = `
        SELECT 
          zone_code_custom,
          zone_name_custom,
          zone_code,
          zone_name,
          district_code,
          district_name,
          pc_code,
          pc_name,
          ac_code,
          ac_name,
          mla_name,
          electorate,
          winner_2014,
          tdp_2014,
          bjp_2014,
          ysrcp_2014,
          inc_2014,
          jsp_2014,
          others_2014,
          nota_2014,
          total_count,
          winner_2019_ae,
          tdp_margin_2019_ae,
          tdp_2019_ae,
          ysrcp_2019_ae,
          inc_2019_ae,
          jsp_2019_ae,
          bjp_2019_ae,
          others_2019_ae,
          nota_2019_ae,
          agency_id,
          calling_data,
          total_data,
          assigned_data,
          pending_data,
          complete_data,
          call_status1,
          call_status2,
          call_status3,
          call_status4,
          data_maharastra1,
          data_maharastra2,
          reject_call,
          incomplete_call,
          success_interview,
          success_interview_below_18,
          data_in_file,
          data_available,
          date_of_election,
          last_date_of_cati,
          tdp_margin_weight,
          tdp_margin_nonweight,
          tdp_margin_weight_2019,
          tdp_margin_nonweight_2019
        FROM ${this.tableName}
        WHERE district_code = ?
        ${groupId !== undefined && groupId !== null ? `AND ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ?
        )` : ''}
        ORDER BY ac_name ASC
      `;

      const params = [districtCode];
      if (groupId !== undefined && groupId !== null) {
        params.push(groupId);
      }

      const data = await executeCatiQuery<ICatiAcDetail>(query, params);

      logger.info('AC details retrieved by district', {
        districtCode,
        count: data.length
      });

      return data;
    } catch (error) {
      logger.error('Error finding AC details by district:', { districtCode, error });
      throw error;
    }
  }

  /**
   * Get AC details by zone code
   */
  async findByZone(zoneCode: number, groupId?: number | null): Promise<ICatiAcDetail[]> {
    try {
      const query = `
        SELECT 
          zone_code_custom,
          zone_name_custom,
          zone_code,
          zone_name,
          district_code,
          district_name,
          pc_code,
          pc_name,
          ac_code,
          ac_name,
          mla_name,
          electorate,
          winner_2014,
          tdp_2014,
          bjp_2014,
          ysrcp_2014,
          inc_2014,
          jsp_2014,
          others_2014,
          nota_2014,
          total_count,
          winner_2019_ae,
          tdp_margin_2019_ae,
          tdp_2019_ae,
          ysrcp_2019_ae,
          inc_2019_ae,
          jsp_2019_ae,
          bjp_2019_ae,
          others_2019_ae,
          nota_2019_ae,
          agency_id,
          calling_data,
          total_data,
          assigned_data,
          pending_data,
          complete_data,
          call_status1,
          call_status2,
          call_status3,
          call_status4,
          data_maharastra1,
          data_maharastra2,
          reject_call,
          incomplete_call,
          success_interview,
          success_interview_below_18,
          data_in_file,
          data_available,
          date_of_election,
          last_date_of_cati,
          tdp_margin_weight,
          tdp_margin_nonweight,
          tdp_margin_weight_2019,
          tdp_margin_nonweight_2019
        FROM ${this.tableName}
        WHERE zone_code = ?
        ${groupId !== undefined && groupId !== null ? `AND ac_code IN (
          SELECT DISTINCT csci.ac_code 
          FROM cati_survey_calling_interview csci 
          JOIN teleform_user tu ON csci.teleform_user_id = tu.teleform_user_id 
          WHERE tu.telecalling_group_id = ?
        )` : ''}
        ORDER BY ac_name ASC
      `;

      const params = [zoneCode];
      if (groupId !== undefined && groupId !== null) {
        params.push(groupId);
      }

      const data = await executeCatiQuery<ICatiAcDetail>(query, params);

      logger.info('AC details retrieved by zone', {
        zoneCode,
        count: data.length
      });

      return data;
    } catch (error) {
      logger.error('Error finding AC details by zone:', { zoneCode, error });
      throw error;
    }
  }
}