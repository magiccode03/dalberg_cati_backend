/**
 * Team Registration Repository
 * 
 * Handles database operations for Team Registration API
 * Complex queries joining agency, users, qc_agency, master_ac, and interview tables
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { logger } from '@/utils/logger';
import { 
  ITeamRegistration, 
  ITeamRegistrationSearch, 
  ITeamRegistrationList,
  ITeamRegistrationFilters,
  ITeamRegistrationRepository,
  VALID_INTERVIEW_STATUSES,
  REJECTED_INTERVIEW_STATUSES,
  UNDER_QC_INTERVIEW_STATUSES
} from '@/interfaces/team-registration.interfaces';

export class TeamRegistrationRepository implements ITeamRegistrationRepository {

  async getTeamRegistrationList(searchParams: ITeamRegistrationSearch): Promise<ITeamRegistrationList> {
    try {
      const { agency_id, agency_name, username, status, page, limit } = searchParams;
      const offset = (page - 1) * limit;

      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Build WHERE conditions for filtering
      if (agency_id) {
        whereConditions.push('a.id = ?');
        queryParams.push(agency_id);
      }

      if (agency_name) {
        whereConditions.push('a.agency_name LIKE ?');
        queryParams.push(`%${agency_name}%`);
      }

      if (username) {
        whereConditions.push('a.username LIKE ?');
        queryParams.push(`%${username}%`);
      }

      if (status !== undefined) {
        whereConditions.push('a.status = ?');
        queryParams.push(status);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(*) as total
        FROM agency a
        LEFT JOIN qc_agency qa ON a.qc_agency_id = qa.id
        ${whereClause}
      `;

      // Main data query with all 11 required fields
      const dataQuery = `
        SELECT 
          a.id as agency_id,
          a.agency_name,
          a.username,
          
          -- QC Agency (combine name and username like PHP logic)
          CASE 
            WHEN qa.agency_name IS NOT NULL AND qa.username IS NOT NULL 
            THEN CONCAT(qa.agency_name, ' (', qa.username, ')')
            WHEN qa.agency_name IS NOT NULL 
            THEN qa.agency_name
            ELSE 'No QC Agency'
          END as qc_agency,
          
          -- Total AC assigned to this agency
          COALESCE((
            SELECT COUNT(DISTINCT ac_code) 
            FROM master_ac mac 
            WHERE mac.agency_id = a.id
          ), 0) as total_ac,
          
          -- Total interviews conducted by this agency
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.agency_id = a.id
          ), 0) as total_interviews_conducted,
          
          -- Valid interviews count (status = 10)
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.agency_id = a.id 
            AND i.status IN (${VALID_INTERVIEW_STATUSES.join(',')})
          ), 0) as valid,
          
          -- Rejected interviews count (status IN (20, 0))
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.agency_id = a.id 
            AND i.status IN (${REJECTED_INTERVIEW_STATUSES.join(',')})
          ), 0) as rejected,
          
          -- Under QC interviews count (status IN (40, 30, 50, 60, 70, 80))
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.agency_id = a.id 
            AND i.status IN (${UNDER_QC_INTERVIEW_STATUSES.join(',')})
          ), 0) as under_qc,
          
          -- Show second level column (boolean field)
          COALESCE(a.show_second_level_column, 0) as show_second_level_column,
          
          -- Status (convert 1/0 to Active/Inactive)
          CASE 
            WHEN a.status = 1 THEN 'Active'
            ELSE 'Inactive'
          END as status
          
        FROM agency a
        LEFT JOIN qc_agency qa ON a.qc_agency_id = qa.id
        ${whereClause}
        ORDER BY a.id ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams),
        executeAnalyticsQuery<ITeamRegistration>(dataQuery, queryParams)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      // Convert show_second_level_column to boolean
      const processedData = (dataResult || []).map(item => ({
        ...item,
        show_second_level_column: Boolean(item.show_second_level_column)
      }));

      return {
        team_registrations: processedData,
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching team registration list:', { error, searchParams });
      throw error;
    }
  }

  async getTeamRegistrationFilters(): Promise<ITeamRegistrationFilters> {
    try {
      // Get all filter options in parallel
      const [agenciesResult, qcAgenciesResult] = await Promise.all([
        // Active agencies for dropdown
        executeAnalyticsQuery<{id: number, agency_name: string}>(
          'SELECT id, agency_name FROM agency WHERE status = 1 ORDER BY agency_name ASC'
        ),
        
        // QC agencies for dropdown
        executeAnalyticsQuery<{id: number, agency_name: string, username: string}>(
          'SELECT id, agency_name, username FROM qc_agency WHERE status = 1 ORDER BY agency_name ASC'
        )
      ]);

      // Static status options
      const statuses = [
        { value: 1, label: 'Active' },
        { value: 0, label: 'Inactive' }
      ];

      return {
        agencies: agenciesResult || [],
        qc_agencies: qcAgenciesResult || [],
        statuses: statuses
      };

    } catch (error) {
      logger.error('Error fetching team registration filters:', { error });
      throw error;
    }
  }

  /**
   * Get total interview statistics across all agencies
   */
  async getTeamRegistrationTotals(): Promise<{
    total_interview: number;
    valid_interview: number;
    reject_interview: number;
    interview_under_qc: number;
  }> {
    try {
      const totalsQuery = `
        SELECT 
          COUNT(server_id) as total_interview,
          SUM(CASE WHEN status IN (${VALID_INTERVIEW_STATUSES.join(',')}) THEN 1 ELSE 0 END) as valid_interview,
          SUM(CASE WHEN status IN (${REJECTED_INTERVIEW_STATUSES.join(',')}) THEN 1 ELSE 0 END) as reject_interview,
          SUM(CASE WHEN status IN (${UNDER_QC_INTERVIEW_STATUSES.join(',')}) THEN 1 ELSE 0 END) as interview_under_qc
        FROM interview
      `;

      const result = await executeAnalyticsQueryOne<{
        total_interview: number;
        valid_interview: number;
        reject_interview: number;
        interview_under_qc: number;
      }>(totalsQuery, []);

      return {
        total_interview: result?.total_interview || 0,
        valid_interview: result?.valid_interview || 0,
        reject_interview: result?.reject_interview || 0,
        interview_under_qc: result?.interview_under_qc || 0
      };

    } catch (error) {
      logger.error('Error fetching team registration totals:', { error });
      throw error;
    }
  }
}
