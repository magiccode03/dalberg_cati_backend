/**
 * QC Team Registration Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for QC team registration functionality
 */

import { 
  IQCTeamRegistrationRepository,
  IQCTeamRegistrationResponse,
  IQCAgency,
  ISupervisorDetails,
  IPagination
} from '@/interfaces/dataquality/qc-team-registration.interfaces';
import { executeAnalyticsQuery } from '@/database/analytics';
import { executeQuery } from '@/database/mysql';
import { BaseRepository } from '../base.repository';

export class QCTeamRegistrationRepository extends BaseRepository implements IQCTeamRegistrationRepository {
  
  async getQCTeamRegistration(): Promise<IQCTeamRegistrationResponse> {
    try {
      // Main query to get all QC agencies with user count using JOIN approach
      // Reference: api_for_demographic/data quility/qc_team_registration.md
      // Uses qc_count subquery with COALESCE for accurate total_users calculation
      // This approach matches the documented SQL pattern:
      // LEFT JOIN (SELECT agency_id, COUNT(*) as user_count FROM qc_user GROUP BY agency_id) qc_count ON qa.id = qc_count.agency_id
      // COALESCE(qc_count.user_count, 0) as total_users
      // Note: Counts all QC users regardless of status
      const mainQuery = `
        SELECT 
          qa.id as agency_id,
          qa.agency_name,
          qa.username as supervisor_username,
          qa.status,
          COALESCE(qc_count.user_count, 0) as total_users,
          qa.created_at,
          qa.updated_at
        FROM qc_agency qa
        LEFT JOIN (
          SELECT 
            agency_id,
            COUNT(*) as user_count
          FROM qc_user 
          GROUP BY agency_id
        ) qc_count ON qa.id = qc_count.agency_id
        ORDER BY qa.id ASC
      `;

      const results = await executeAnalyticsQuery<any>(mainQuery);

      // Process the results to create QC agencies with supervisor details
      const agencies: IQCAgency[] = await Promise.all(
        results.map(async (row: any) => {
          // Get supervisor details from convergentview_portal.agency table
          let supervisorDetails = null;
          if (row.supervisor_username) {
            const supervisorQuery = `
              SELECT 
                id as agency_id,
                name as agency_name,
                username,
                status,
                created_at,
                updated_at
              FROM agency 
              WHERE username = ?
            `;
            const supervisorResults = await executeQuery<any>(supervisorQuery, [row.supervisor_username]);
            if (supervisorResults.length > 0) {
              const supervisor = supervisorResults[0];
              supervisorDetails = {
                agency_id: supervisor.agency_id,
                agency_name: supervisor.agency_name || '',
                username: supervisor.username || '',
                status: supervisor.status === 1 ? 'Active' : 'Inactive',
                created_at: supervisor.created_at || '',
                updated_at: supervisor.updated_at || ''
              };
            }
          }

          // Create QC agency with supervisor details
          const agency: IQCAgency = {
            agency_id: row.agency_id,
            agency_name: row.agency_name || '',
            supervisor_username: row.supervisor_username || '',
            status: row.status === 1 ? 'Active' : 'Inactive',
            total_users: row.total_users || 0,
            supervisor_details: supervisorDetails,
            created_at: row.created_at || '',
            updated_at: row.updated_at || ''
          };

          return agency;
        })
      );

      // Create pagination info (since we're not using actual pagination, we'll set defaults)
      const pagination: IPagination = {
        total_count: agencies.length,
        page_count: 1,
        current_page: 1,
        per_page: agencies.length
      };

      return {
        agencies,
        pagination
      };
    } catch (error) {
      this.logError('getQCTeamRegistration', error);
      throw error;
    }
  }
}
