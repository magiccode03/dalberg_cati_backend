/**
 * Team Registration New Repository
 * Database operations for creating new team registrations
 */

import { executeAnalyticsInsert, executeAnalyticsQuery, executeAnalyticsUpdate } from '@/database/analytics';
import { executeInsert, executeQuery, executeUpdate } from '@/database/mysql';
import { logger } from '@/utils/logger';
import { ITeamRegistrationNewRepository, ITeamRegistrationNew, ITeamRegistrationUpdate, ITeamRegistrationUpdateResult, IReQCToggleResult } from '@/interfaces/team-registration-new.interfaces';
import bcrypt from 'bcrypt';

export class TeamRegistrationNewRepository implements ITeamRegistrationNewRepository {

  /**
   * Create new team registration
   * Creates both agency record (analytics DB) and user record (main DB)
   */
  async createNewRegistration(registration: ITeamRegistrationNew): Promise<{ agencyId: number; userId: number }> {
    try {
      const {
        agency_name,
        qc_agency_id,
        show_second_level_column,
        status,
        qa_id,
        unique_id,
        first_name,
        last_name,
        email,
        password
      } = registration;

      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      // First, create user in main database
      const userInsertQuery = `
        INSERT INTO users (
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
        first_name,
        last_name,
        email,
        hashedPassword,
        13, // Hardcoded role_id for team members
        true, // is_active
        unique_id, // portal_slug (using unique_id as portal_slug)
      ]);

      const userId = userResult.insertId;

      // Then, create agency in analytics database
      const agencyInsertQuery = `
        INSERT INTO agency (
          agency_name,
          user_id,
          username,
          status,
          qc_agency_id,
          qa_id,
          show_second_level_column
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      const agencyResult = await executeAnalyticsInsert(agencyInsertQuery, [
        agency_name,
        userId,
        unique_id, // username
        status,
        qc_agency_id,
        qa_id,
        show_second_level_column
      ]);

      const agencyId = agencyResult.insertId;

      logger.info('New team registration created successfully', { 
        agencyId, 
        userId, 
        agency_name,
        unique_id 
      });

      return { agencyId, userId };

    } catch (error) {
      logger.error('Error creating new team registration:', { error, registration });
      throw error;
    }
  }

  /**
   * Get QC agencies for dropdown
   */
  async getQCAgencies(): Promise<Array<{ id: number; agency_name: string; username: string }>> {
    try {
      const query = `
        SELECT 
          id,
          agency_name,
          username
        FROM qc_agency 
        WHERE status = 1
        ORDER BY agency_name
      `;

      const result = await executeAnalyticsQuery<{ id: number; agency_name: string; username: string }>(query, []);
      return result;

    } catch (error) {
      logger.error('Error fetching QC agencies:', { error });
      throw error;
    }
  }

  /**
   * Get team registration by agency ID
   */
  async getTeamRegistrationById(agencyId: number): Promise<ITeamRegistrationUpdate | null> {
    try {
      const query = `
        SELECT 
          a.agency_name,
          a.qc_agency_id,
          a.show_second_level_column,
          a.status,
          a.qa_id,
          a.user_id,
          u.unique_id,
          u.first_name,
          u.last_name,
          u.email
        FROM agency a
        LEFT JOIN users u ON a.user_id = u.id
        WHERE a.id = ?
      `;

      const result = await executeAnalyticsQuery<ITeamRegistrationUpdate>(query, [agencyId]);
      
      if (result.length === 0) {
        return null;
      }

      return result[0];

    } catch (error) {
      logger.error('Error fetching team registration by ID:', { error, agencyId });
      throw error;
    }
  }

  /**
   * Update team registration
   */
  async updateTeamRegistration(agencyId: number, registration: ITeamRegistrationUpdate): Promise<ITeamRegistrationUpdateResult> {
    try {
      const {
        agency_name,
        qc_agency_id,
        show_second_level_column,
        status,
        qa_id,
        unique_id,
        first_name,
        last_name,
        email,
        password
      } = registration;

      // First, get the user_id from agency table
      const agencyQuery = `
        SELECT user_id FROM agency WHERE id = ?
      `;
      const agencyResult = await executeAnalyticsQuery<{ user_id: number }>(agencyQuery, [agencyId]);
      
      if (agencyResult.length === 0) {
        throw new Error('Agency not found');
      }

      const userId = agencyResult[0].user_id;

      // Update user in main database
      let userUpdateQuery: string;
      let userParams: any[];

      if (password) {
        // If password is provided, hash it and include in update
        const hashedPassword = await bcrypt.hash(password, 10);
        userUpdateQuery = `
          UPDATE users SET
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
          first_name,
          last_name,
          email,
          hashedPassword,
          unique_id, // portal_slug
          userId
        ];
      } else {
        // Update without password
        userUpdateQuery = `
          UPDATE users SET
            unique_id = ?,
            first_name = ?,
            last_name = ?,
            email = ?,
            portal_slug = ?
          WHERE id = ?
        `;
        userParams = [
          unique_id,
          first_name,
          last_name,
          email,
          unique_id, // portal_slug
          userId
        ];
      }

      await executeUpdate(userUpdateQuery, userParams);

      // Update agency in analytics database
      const agencyUpdateQuery = `
        UPDATE agency SET
          agency_name = ?,
          qc_agency_id = ?,
          show_second_level_column = ?,
          status = ?,
          qa_id = ?,
          username = ?
        WHERE id = ?
      `;

      await executeAnalyticsUpdate(agencyUpdateQuery, [
        agency_name,
        qc_agency_id,
        show_second_level_column,
        status,
        qa_id,
        unique_id, // username
        agencyId
      ]);

      logger.info('Team registration updated successfully', { 
        agencyId, 
        userId, 
        agency_name,
        unique_id 
      });

      return {
        agencyId,
        userId,
        agency_name,
        unique_id,
        message: 'Team registration updated successfully'
      };

    } catch (error) {
      logger.error('Error updating team registration:', { error, agencyId, registration });
      throw error;
    }
  }

  /**
   * Toggle Re-QC status for agency
   */
  async toggleReQCStatus(agencyId: number, dataSendForReQC: number): Promise<IReQCToggleResult> {
    try {
      // First, check if agency exists
      const agencyCheckQuery = `
        SELECT id, agency_name FROM agency WHERE id = ?
      `;
      const agencyResult = await executeAnalyticsQuery<{ id: number; agency_name: string }>(agencyCheckQuery, [agencyId]);
      
      if (agencyResult.length === 0) {
        throw new Error('Agency not found');
      }

      const agencyName = agencyResult[0].agency_name;

      // Update Re-QC status
      const updateQuery = `
        UPDATE agency SET
          data_send_for_reqc = ?
        WHERE id = ?
      `;

      await executeAnalyticsUpdate(updateQuery, [dataSendForReQC, agencyId]);

      const statusText = dataSendForReQC === 1 ? 'enabled' : 'disabled';
      const message = `Re-QC status ${statusText} for agency: ${agencyName}`;

      logger.info('Re-QC status updated successfully', { 
        agencyId, 
        dataSendForReQC,
        agencyName,
        statusText
      });

      return {
        agencyId,
        data_send_for_reqc: dataSendForReQC,
        message
      };

    } catch (error) {
      logger.error('Error toggling Re-QC status:', { error, agencyId, dataSendForReQC });
      throw error;
    }
  }
}
