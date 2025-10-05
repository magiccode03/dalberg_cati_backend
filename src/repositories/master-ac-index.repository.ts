/**
 * Master AC Index Repository - Simplified Version
 * Database operations for Master AC Index management with interview statistics
 * Returns only 6 fields: ac_code, ac_name, agency_id, agency_name, total_interview, valid_interview
 */

import { 
  IMasterACIndexRepository, 
  IMasterACIndex, 
  IMasterACIndexSearch, 
  IMasterACIndexList, 
  IMasterACIndexFilters,
  VALID_INTERVIEW_STATUSES 
} from '@/interfaces/master-ac-index.interfaces';
import { executeAnalyticsQuery, executeAnalyticsQueryOne, executeAnalyticsUpdate } from '@/database/analytics';
import { logger } from '@/utils/logger';

export class MasterACIndexRepository implements IMasterACIndexRepository {

  async getMasterACIndexList(searchParams: IMasterACIndexSearch): Promise<IMasterACIndexList> {
    try {
      const { 
        ac_code, 
        ac_name, 
        agency_id, 
        page = 1, 
        limit = 20
      } = searchParams;

      const offset = (page - 1) * limit;
      const whereConditions: string[] = ['ma.ac_code != 0']; // Exclude invalid AC codes
      const queryParams: any[] = [];

      // Build WHERE conditions dynamically
      if (ac_code) {
        whereConditions.push('ma.ac_code = ?');
        queryParams.push(ac_code);
      }

      if (ac_name) {
        whereConditions.push('ma.ac_name LIKE ?');
        queryParams.push(`%${ac_name}%`);
      }

      if (agency_id) {
        whereConditions.push('ma.agency_id = ?');
        queryParams.push(agency_id);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Count query
      const countQuery = `
        SELECT COUNT(*) as total
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
      `;

      // Main data query with interview statistics - ONLY 6 FIELDS
      const dataQuery = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.agency_id,
          a.agency_name,
          
          -- Total interviews count (all statuses)
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.ac_code = ma.ac_code
          ), 0) as total_interview,
          
          -- Valid interviews count (specific statuses: 10,30,40,50,60,70,80)
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.ac_code = ma.ac_code 
            AND i.status IN (10, 30, 40, 50, 60, 70, 80)
          ), 0) as valid_interview
          
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
        ORDER BY ma.ac_code ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams),
        executeAnalyticsQuery<IMasterACIndex>(dataQuery, queryParams)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        master_acs: dataResult || [],
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master AC index list:', { error, searchParams });
      throw error;
    }
  }

  async getMasterACIndexFilters(): Promise<IMasterACIndexFilters> {
    try {
      // Get all filter options in parallel
      const [agenciesResult, acCodesResult] = await Promise.all([
        // Active agencies for dropdown
        executeAnalyticsQuery<{id: number, agency_name: string}>(
          'SELECT id, agency_name FROM agency WHERE status = 1 ORDER BY agency_name ASC'
        ),
        
        // AC codes with names for dropdown (excluding ac_code = 0) - formatted as "AC Name (AC Code)"
        executeAnalyticsQuery<{ac_code: number, ac_name: string, display_name: string}>(
          'SELECT ac_code, ac_name, CONCAT(ac_name, " (", ac_code, ")") as display_name FROM master_ac WHERE ac_code != 0 ORDER BY ac_code ASC'
        )
      ]);

      return {
        agencies: agenciesResult || [],
        ac_codes: acCodesResult || []
      };

    } catch (error) {
      logger.error('Error fetching master AC index filters:', { error });
      throw error;
    }
  }

  async getMasterACIndexSearch(searchParams: { agency_id?: number, ac_code?: number, page: number, limit: number }): Promise<IMasterACIndexList> {
    try {
      const { agency_id, ac_code, page, limit } = searchParams;
      const offset = (page - 1) * limit;
      
      const whereConditions: string[] = ['ma.ac_code != 0']; // Exclude invalid AC codes
      const queryParams: any[] = [];

      // Build WHERE conditions for search filters only
      if (agency_id) {
        whereConditions.push('ma.agency_id = ?');
        queryParams.push(agency_id);
      }

      if (ac_code) {
        whereConditions.push('ma.ac_code = ?');
        queryParams.push(ac_code);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Count query
      const countQuery = `
        SELECT COUNT(*) as total
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
      `;

      // Main data query with interview statistics - ONLY 6 FIELDS (same as list API)
      const dataQuery = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.agency_id,
          a.agency_name,
          
          -- Total interviews count (all statuses)
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.ac_code = ma.ac_code
          ), 0) as total_interview,
          
          -- Valid interviews count (specific statuses: 10,30,40,50,60,70,80)
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.ac_code = ma.ac_code 
            AND i.status IN (10, 30, 40, 50, 60, 70, 80)
          ), 0) as valid_interview
          
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
        ORDER BY ma.ac_code ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      // Get filter options for dropdowns
      const agenciesQuery = `
        SELECT id, agency_name 
        FROM agency 
        WHERE status = 1 
        ORDER BY agency_name ASC
      `;

      const acCodesQuery = `
        SELECT 
          ac_code, 
          ac_name,
          CONCAT(ac_name, " (", ac_code, ")") as display_name
        FROM master_ac 
        WHERE ac_code != 0
        ORDER BY ac_code ASC
      `;

      const [countResult, dataResult, agenciesResult, acCodesResult] = await Promise.all([
        executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams),
        executeAnalyticsQuery<IMasterACIndex>(dataQuery, queryParams),
        executeAnalyticsQuery<{id: number, agency_name: string}>(agenciesQuery),
        executeAnalyticsQuery<{ac_code: number, ac_name: string, display_name: string}>(acCodesQuery)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        master_acs: dataResult || [],
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1,
        filters: {
          agencies: agenciesResult || [],
          ac_codes: acCodesResult || []
        }
      };

    } catch (error) {
      logger.error('Error fetching master AC index search results:', { error, searchParams });
      throw error;
    }
  }

  /**
   * Get Master AC data for update form
   * Returns AC basic data and current agency assignment
   */
  async getMasterACForUpdate(ac_code: number): Promise<IMasterACIndex | null> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.agency_id,
          a.agency_name,
          
          -- Total interviews count (all statuses)
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.ac_code = ma.ac_code
          ), 0) as total_interview,
          
          -- Valid interviews count (specific statuses: 10,30,40,50,60,70,80)
          COALESCE((
            SELECT COUNT(server_id) 
            FROM interview i 
            WHERE i.ac_code = ma.ac_code 
            AND i.status IN (10, 30, 40, 50, 60, 70, 80)
          ), 0) as valid_interview
          
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        WHERE ma.ac_code = ?
      `;

      const result = await executeAnalyticsQueryOne<IMasterACIndex>(query, [ac_code]);
      return result || null;

    } catch (error) {
      logger.error('Error fetching master AC for update:', { error, ac_code });
      throw error;
    }
  }

  /**
   * Update Master AC agency assignment
   * Updates the agency_id for a specific AC
   */
  async updateMasterAC(ac_code: number, agency_id: number): Promise<boolean> {
    try {
      // First check if AC exists
      const existingAC = await this.getMasterACForUpdate(ac_code);
      if (!existingAC) {
        throw new Error('Master AC not found');
      }

      // Update the agency_id
      const updateQuery = `
        UPDATE master_ac 
        SET agency_id = ?
        WHERE ac_code = ?
      `;

      const result = await executeAnalyticsUpdate(updateQuery, [agency_id, ac_code]);
      
      if (result.affectedRows === 0) {
        throw new Error('Master AC not found');
      }

      logger.info('Master AC agency updated successfully', { 
        ac_code, 
        old_agency_id: existingAC.agency_id,
        new_agency_id: agency_id,
        affectedRows: result.affectedRows 
      });

      return result.affectedRows > 0;

    } catch (error) {
      logger.error('Error updating master AC agency:', { error, ac_code, agency_id });
      throw error;
    }
  }

  /**
   * Update agency assignment for a specific AC
   */
  async updateMasterACIndexAgency(ac_code: number, agency_id: number): Promise<boolean> {
    try {
      // First, verify that the AC exists
      const acExistsQuery = `
        SELECT ac_code FROM master_ac WHERE ac_code = ?
      `;
      const acExists = await executeAnalyticsQueryOne<{ac_code: number}>(acExistsQuery, [ac_code]);
      
      if (!acExists) {
        throw new Error(`AC with code ${ac_code} does not exist`);
      }

      // Verify that the agency exists
      const agencyExistsQuery = `
        SELECT id FROM agency WHERE id = ? AND status = 1
      `;
      const agencyExists = await executeAnalyticsQueryOne<{id: number}>(agencyExistsQuery, [agency_id]);
      
      if (!agencyExists) {
        throw new Error(`Agency with ID ${agency_id} does not exist or is inactive`);
      }

      // Update the agency assignment
      const updateQuery = `
        UPDATE master_ac 
        SET agency_id = ?
        WHERE ac_code = ?
      `;
      
      const result = await executeAnalyticsUpdate(updateQuery, [agency_id, ac_code]);
      
      // Check if the update was successful
      const affectedRows = result.affectedRows;
      
      if (affectedRows === 0) {
        throw new Error(`Failed to update AC ${ac_code} with agency ${agency_id}`);
      }

      logger.info('Master AC agency updated successfully', { ac_code, agency_id });
      return true;

    } catch (error) {
      logger.error('Error updating master AC agency:', { error, ac_code, agency_id });
      throw error;
    }
  }
}
