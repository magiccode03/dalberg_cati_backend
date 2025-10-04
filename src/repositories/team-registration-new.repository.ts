/**
 * Team Registration New Repository
 * Database operations for creating new team registrations
 */

import { executeAnalyticsInsert, executeAnalyticsQuery } from '@/database/analytics';
import { executeInsert, executeQuery } from '@/database/mysql';
import { logger } from '@/utils/logger';
import { ITeamRegistrationNewRepository, ITeamRegistrationNew } from '@/interfaces/team-registration-new.interfaces';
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
        1, // Default role_id for team members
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
}
