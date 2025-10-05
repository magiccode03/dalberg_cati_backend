/**
 * QC Team Registration Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for QC team registration functionality
 */

import { 
  IQCTeamRegistrationRepository,
  IQCTeamRegistrationResponse,
  IQCAgency,
  ISupervisorDetails,
  IPagination,
  IQCTeamRegistrationCreate,
  IQCTeamRegistrationCreateResult,
  IQCTeamRegistrationUpdate,
  IQCTeamRegistrationUpdateResult,
  IQCTeamRegistrationGetById
} from '@/interfaces/dataquality/qc-team-registration.interfaces';
import { executeAnalyticsQuery, executeAnalyticsInsert, executeAnalyticsUpdate } from '@/database/analytics';
import { executeQuery, executeInsert, executeUpdate } from '@/database/mysql';
import bcrypt from 'bcrypt';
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

  async createQCTeamRegistration(createData: IQCTeamRegistrationCreate): Promise<IQCTeamRegistrationCreateResult> {
    try {
      const { agency_name, status, unique_id, password } = createData;

      // Check if unique_id already exists
      const checkUserQuery = `
        SELECT id FROM user WHERE unique_id = ?
      `;
      
      const existingUser = await executeQuery<any>(checkUserQuery, [unique_id]);
      
      if (existingUser.length > 0) {
        return {
          success: false,
          message: 'Unique ID already exists. Please choose a different unique ID.'
        };
      }

      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      // First, create user in main database (convergentview_portal)
      const userInsertQuery = `
        INSERT INTO user (
          unique_id,
          first_name,
          last_name,
          email,
          password,
          role_id,
          is_active,
          portal_slug,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;

      const userResult = await executeInsert(userInsertQuery, [
        unique_id,
        unique_id, // first_name
        unique_id, // last_name
        `${unique_id}@example.com`, // email
        hashedPassword,
        14, // hardcoded role_id = 14 for QC team users
        1, // is_active
        unique_id, // portal_slug
      ]);

      if (userResult.affectedRows === 0) {
        return {
          success: false,
          message: 'Failed to create user account'
        };
      }

      const userId = userResult.insertId;

      // Second, create qc_agency in analytics database (bh202504)
      const currentTimestamp = Math.floor(Date.now() / 1000); // Unix timestamp
      
      const qcAgencyInsertQuery = `
        INSERT INTO qc_agency (
          agency_name,
          user_id,
          username,
          status,
          created_at,
          created_by,
          updated_at,
          updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const qcAgencyResult = await executeAnalyticsInsert(qcAgencyInsertQuery, [
        agency_name,
        userId,
        unique_id,
        status,
        currentTimestamp, // created_at (Unix timestamp)
        userId, // created_by (using the user_id of the creator)
        currentTimestamp, // updated_at (Unix timestamp)
        userId  // updated_by (using the user_id of the creator)
      ]);

      if (qcAgencyResult.affectedRows === 0) {
        return {
          success: false,
          message: 'Failed to create qc_agency record'
        };
      }

      const qcAgencyId = qcAgencyResult.insertId;

      return {
        success: true,
        message: 'QC team registration created successfully',
        data: {
          agency_id: qcAgencyId,
          user_id: userId,
          agency_name,
          status,
          unique_id
        }
      };
    } catch (error) {
      this.logError('createQCTeamRegistration', error);
      throw error;
    }
  }

  async updateQCTeamRegistration(agencyId: number, updateData: IQCTeamRegistrationUpdate): Promise<IQCTeamRegistrationUpdateResult> {
    try {
      const { agency_name, status, unique_id, password } = updateData;

      // Get existing qc_agency to find user_id
      const getQCAgencyQuery = `
        SELECT user_id FROM qc_agency WHERE id = ?
      `;
      
      const qcAgency = await executeAnalyticsQuery<any>(getQCAgencyQuery, [agencyId]);
      
      if (qcAgency.length === 0) {
        return {
          success: false,
          message: 'QC Agency not found'
        };
      }

      const userId = qcAgency[0].user_id;

      // Check if new unique_id already exists (different from current user)
      const checkUserQuery = `
        SELECT id FROM user WHERE unique_id = ? AND id != ?
      `;
      
      const existingUser = await executeQuery<any>(checkUserQuery, [unique_id, userId]);
      
      if (existingUser.length > 0) {
        return {
          success: false,
          message: 'Unique ID already exists. Please choose a different unique ID.'
        };
      }

      // Update user in main database
      let userUpdateQuery: string;
      let userParams: any[];

      if (password) {
        // If password is provided, hash it and include in update
        const hashedPassword = await bcrypt.hash(password, 10);
        userUpdateQuery = `
          UPDATE user SET
            unique_id = ?,
            first_name = ?,
            last_name = ?,
            email = ?,
            password = ?,
            portal_slug = ?
          WHERE id = ?
        `;
        userParams = [
          unique_id,
          unique_id, // first_name
          unique_id, // last_name
          `${unique_id}@example.com`, // email
          hashedPassword,
          unique_id, // portal_slug
          userId
        ];
      } else {
        // Update without password
        userUpdateQuery = `
          UPDATE user SET
            unique_id = ?,
            first_name = ?,
            last_name = ?,
            email = ?,
            portal_slug = ?
          WHERE id = ?
        `;
        userParams = [
          unique_id,
          unique_id, // first_name
          unique_id, // last_name
          `${unique_id}@example.com`, // email
          unique_id, // portal_slug
          userId
        ];
      }

      const userResult = await executeUpdate(userUpdateQuery, userParams);

      if (userResult.affectedRows === 0) {
        return {
          success: false,
          message: 'Failed to update user account'
        };
      }

      // Update qc_agency in analytics database
      const currentTimestamp = Math.floor(Date.now() / 1000); // Unix timestamp
      
      const qcAgencyUpdateQuery = `
        UPDATE qc_agency SET
          agency_name = ?,
          username = ?,
          status = ?,
          updated_at = ?,
          updated_by = ?
        WHERE id = ?
      `;

      const qcAgencyResult = await executeAnalyticsUpdate(qcAgencyUpdateQuery, [
        agency_name,
        unique_id,
        status,
        currentTimestamp, // updated_at (Unix timestamp)
        userId, // updated_by (using the user_id of the updater)
        agencyId
      ]);

      if (qcAgencyResult.affectedRows === 0) {
        return {
          success: false,
          message: 'Failed to update qc_agency record'
        };
      }

      return {
        success: true,
        message: 'QC team registration updated successfully',
        data: {
          agency_id: agencyId,
          user_id: userId,
          agency_name,
          status,
          unique_id
        }
      };
    } catch (error) {
      this.logError('updateQCTeamRegistration', error);
      throw error;
    }
  }

  /**
   * Get QC team registration by agency ID
   */
  async getQCTeamRegistrationById(agencyId: number): Promise<IQCTeamRegistrationGetById | null> {
    try {
      // First, get agency data from analytics database
      const agencyQuery = `
        SELECT 
          id as agency_id,
          agency_name,
          status,
          user_id
        FROM qc_agency
        WHERE id = ?
      `;

      const agencyResult = await executeAnalyticsQuery<any>(agencyQuery, [agencyId]);
      
      if (agencyResult.length === 0) {
        return null;
      }

      const agency = agencyResult[0];

      // Then, get user data from main database
      const userQuery = `
        SELECT 
          unique_id
        FROM user
        WHERE id = ?
      `;

      const userResult = await executeQuery<any>(userQuery, [agency.user_id]);
      
      if (userResult.length === 0) {
        return null;
      }

      const user = userResult[0];

      // Combine the results
      return {
        agency_id: agency.agency_id,
        agency_name: agency.agency_name,
        status: agency.status,
        unique_id: user.unique_id,
        password: "" // Return blank password for security
      };

    } catch (error) {
      this.logError('getQCTeamRegistrationById', error);
      throw error;
    }
  }
}
