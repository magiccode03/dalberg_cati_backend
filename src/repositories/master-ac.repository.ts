/**
 * Master AC Repository
 * Database operations for Master AC system
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { executeQuery, executeQueryOne } from '@/database/mysql';
import { 
  IMasterAC, 
  IMasterACSearch, 
  IMasterACList, 
  IMasterACFilter, 
  IMasterACStats, 
  IMasterACDemographics,
  IMasterACRepository 
} from '@/interfaces/master-ac.interfaces';
import { logger } from '@/utils/logger';

export class MasterACRepository implements IMasterACRepository {
  
  /**
   * Get Master AC list with filtering and pagination
   */
  async getMasterACList(search: IMasterACSearch, page: number = 1, limit: number = 20): Promise<IMasterACList> {
    try {
      const offset = (page - 1) * limit;
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Build WHERE conditions based on search criteria
      if (search.ac_code) {
        whereConditions.push('ma.ac_code = ?');
        queryParams.push(search.ac_code);
      }

      if (search.ac_name) {
        whereConditions.push('ma.ac_name LIKE ?');
        queryParams.push(`%${search.ac_name}%`);
      }

      if (search.district_code) {
        whereConditions.push('ma.district_code = ?');
        queryParams.push(search.district_code);
      }

      if (search.district_name) {
        whereConditions.push('ma.district_name LIKE ?');
        queryParams.push(`%${search.district_name}%`);
      }

      if (search.pc_code) {
        whereConditions.push('ma.pc_code = ?');
        queryParams.push(search.pc_code);
      }

      if (search.pc_name) {
        whereConditions.push('ma.pc_name LIKE ?');
        queryParams.push(`%${search.pc_name}%`);
      }

      if (search.agency_id) {
        whereConditions.push('ma.agency_id = ?');
        queryParams.push(search.agency_id);
      }

      if (search.zone_code) {
        whereConditions.push('ma.zone_code = ?');
        queryParams.push(search.zone_code);
      }

      if (search.zone_name) {
        whereConditions.push('ma.zone_name LIKE ?');
        queryParams.push(`%${search.zone_name}%`);
      }

      if (search.total_electorate) {
        whereConditions.push('ma.total_electorate = ?');
        queryParams.push(search.total_electorate);
      }

      if (search.male) {
        whereConditions.push('ma.male = ?');
        queryParams.push(search.male);
      }

      if (search.female) {
        whereConditions.push('ma.female = ?');
        queryParams.push(search.female);
      }

      if (search.rural) {
        whereConditions.push('ma.rural = ?');
        queryParams.push(search.rural);
      }

      if (search.urban) {
        whereConditions.push('ma.urban = ?');
        queryParams.push(search.urban);
      }

      if (search.sc) {
        whereConditions.push('ma.sc = ?');
        queryParams.push(search.sc);
      }

      if (search.st) {
        whereConditions.push('ma.st = ?');
        queryParams.push(search.st);
      }

      if (search.general_obc) {
        whereConditions.push('ma.general_obc = ?');
        queryParams.push(search.general_obc);
      }

      if (search.hindu) {
        whereConditions.push('ma.hindu = ?');
        queryParams.push(search.hindu);
      }

      if (search.muslim) {
        whereConditions.push('ma.muslim = ?');
        queryParams.push(search.muslim);
      }

      if (search.christian) {
        whereConditions.push('ma.christian = ?');
        queryParams.push(search.christian);
      }

      if (search.sikh) {
        whereConditions.push('ma.sikh = ?');
        queryParams.push(search.sikh);
      }

      if (search.buddhist) {
        whereConditions.push('ma.buddhist = ?');
        queryParams.push(search.buddhist);
      }

      if (search.jain) {
        whereConditions.push('ma.jain = ?');
        queryParams.push(search.jain);
      }

      if (search.religion_others) {
        whereConditions.push('ma.religion_others = ?');
        queryParams.push(search.religion_others);
      }

      if (search.religion_not_stated) {
        whereConditions.push('ma.religion_not_stated = ?');
        queryParams.push(search.religion_not_stated);
      }

      if (search.age_18_24) {
        whereConditions.push('ma.age_18_24 = ?');
        queryParams.push(search.age_18_24);
      }

      if (search.age_25_34) {
        whereConditions.push('ma.age_25_34 = ?');
        queryParams.push(search.age_25_34);
      }

      if (search.age_35_50) {
        whereConditions.push('ma.age_35_50 = ?');
        queryParams.push(search.age_35_50);
      }

      if (search.age_50_above) {
        whereConditions.push('ma.age_50_above = ?');
        queryParams.push(search.age_50_above);
      }

      if (search.current_mla) {
        whereConditions.push('ma.current_mla LIKE ?');
        queryParams.push(`%${search.current_mla}%`);
      }

      if (search.current_mp) {
        whereConditions.push('ma.current_mp LIKE ?');
        queryParams.push(`%${search.current_mp}%`);
      }

      if (search.ac_target) {
        whereConditions.push('ma.ac_target = ?');
        queryParams.push(search.ac_target);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Main query with only required columns
      const listQuery = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.district_code,
          ma.district_name,
          ma.pc_code,
          ma.pc_name,
          ma.zone_code,
          ma.zone_name,
          ma.current_mla,
          a.agency_name
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
        ORDER BY ma.ac_code ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(*) as total_count
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
      `;

      const [acs, countResult] = await Promise.all([
        executeAnalyticsQuery<IMasterAC>(listQuery, queryParams),
        executeAnalyticsQueryOne<{total_count: number}>(countQuery, queryParams)
      ]);

      const totalCount = countResult.total_count;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        acs,
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master AC list:', { error, search, page, limit });
      throw error;
    }
  }

  /**
   * Get Master AC by ID
   */
  async getMasterACById(ac_code: number): Promise<IMasterAC | null> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.district_code,
          ma.district_name,
          ma.pc_code,
          ma.pc_name,
          ma.zone_code,
          ma.zone_name,
          ma.current_mla,
          a.agency_name,
          CONCAT(ma.ac_name, ' (', ma.ac_code, ')') as acnameandcode
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        WHERE ma.ac_code = ?
      `;

      const result = await executeAnalyticsQueryOne<IMasterAC>(query, [ac_code]);
      return result;

    } catch (error) {
      logger.error('Error fetching master AC by ID:', { error, ac_code });
      throw error;
    }
  }

  /**
   * Get Master AC by AC Name
   */
  async getMasterACByName(ac_name: string): Promise<IMasterAC | null> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.district_code,
          ma.district_name,
          ma.pc_code,
          ma.pc_name,
          ma.zone_code,
          ma.zone_name,
          ma.current_mla,
          a.agency_name,
          CONCAT(ma.ac_name, ' (', ma.ac_code, ')') as acnameandcode
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        WHERE ma.ac_name = ?
      `;

      const result = await executeAnalyticsQueryOne<IMasterAC>(query, [ac_name]);
      return result;

    } catch (error) {
      logger.error('Error fetching master AC by name:', { error, ac_name });
      throw error;
    }
  }

  /**
   * Get Master AC filters
   */
  async getMasterACFilters(): Promise<IMasterACFilter> {
    try {
      const [acCodes, districtCodes, pcCodes, agencyIds, zoneCodes] = await Promise.all([
        executeAnalyticsQuery<{ac_code: number, ac_name: string}>(
          'SELECT DISTINCT ac_code, ac_name FROM master_ac ORDER BY ac_name ASC'
        ),
        executeAnalyticsQuery<{district_code: number, district_name: string}>(
          'SELECT DISTINCT district_code, district_name FROM master_ac ORDER BY district_name ASC'
        ),
        executeAnalyticsQuery<{pc_code: number, pc_name: string}>(
          'SELECT DISTINCT pc_code, pc_name FROM master_ac ORDER BY pc_name ASC'
        ),
        executeAnalyticsQuery<{agency_id: number, agency_name: string}>(
          'SELECT DISTINCT agency_id, CONCAT("Agency ", agency_id) as agency_name FROM master_ac WHERE agency_id IS NOT NULL ORDER BY agency_id ASC'
        ),
        executeAnalyticsQuery<{zone_code: number, zone_name: string}>(
          'SELECT DISTINCT zone_code, zone_name FROM master_ac ORDER BY zone_name ASC'
        )
      ]);

      return {
        ac_codes: acCodes,
        district_codes: districtCodes,
        pc_codes: pcCodes,
        agency_ids: agencyIds.map(agency => ({ id: agency.agency_id, agency_name: agency.agency_name })),
        zone_codes: zoneCodes
      };

    } catch (error) {
      logger.error('Error fetching master AC filters:', { error });
      throw error;
    }
  }

  /**
   * Get Master AC statistics
   */
  async getMasterACStats(ac_code: number): Promise<IMasterACStats> {
    try {
      const query = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          COUNT(i.server_id) as total_interviews,
          COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
          COUNT(CASE WHEN i.status = 20 THEN 1 END) as rejected_interviews,
          COUNT(CASE WHEN i.status = 40 THEN 1 END) as under_qc_interviews,
          COUNT(CASE WHEN i.status = 60 THEN 1 END) as qc_completed_interviews,
          COUNT(CASE WHEN i.status = 70 THEN 1 END) as under_reqc_interviews,
          COUNT(CASE WHEN i.status = 80 THEN 1 END) as reqc_completed_interviews,
          COUNT(CASE WHEN i.status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) as sample_achieved,
          ROUND(
            (COUNT(CASE WHEN i.status IN (10, 30, 40, 50, 60, 70, 80) THEN 1 END) * 100.0 / 
             NULLIF(ma.ac_target, 0)), 2
          ) as sample_achieved_percentage
        FROM master_ac ma
        LEFT JOIN interview i ON ma.ac_code = i.ac_code
        WHERE ma.ac_code = ?
        GROUP BY ma.ac_code, ma.ac_name, ma.ac_target
      `;

      const result = await executeAnalyticsQueryOne<IMasterACStats>(query, [ac_code]);
      return result;

    } catch (error) {
      logger.error('Error fetching master AC stats:', { error, ac_code });
      throw error;
    }
  }

  /**
   * Get Master AC demographics
   */
  async getMasterACDemographics(ac_code: number): Promise<IMasterACDemographics> {
    try {
      const query = `
        SELECT 
          ac_code,
          ac_name,
          male,
          female,
          rural,
          urban,
          sc,
          st,
          general_obc,
          hindu,
          muslim,
          christian,
          sikh,
          buddhist,
          jain,
          religion_others,
          age_18_24,
          age_25_34,
          age_35_50,
          age_50_above
        FROM master_ac
        WHERE ac_code = ?
      `;

      const result = await executeAnalyticsQueryOne<IMasterACDemographics>(query, [ac_code]);
      return result;

    } catch (error) {
      logger.error('Error fetching master AC demographics:', { error, ac_code });
      throw error;
    }
  }

  /**
   * Get Master AC by Agency
   */
  async getMasterACByAgency(agency_id: number): Promise<IMasterAC[]> {
    try {
      const query = `
        SELECT 
          ma.*,
          a.agency_name,
          CONCAT(ma.ac_name, ' (', ma.ac_code, ')') as acnameandcode
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        WHERE ma.agency_id = ?
        ORDER BY ma.ac_name ASC
      `;

      const result = await executeAnalyticsQuery<IMasterAC>(query, [agency_id]);
      return result;

    } catch (error) {
      logger.error('Error fetching master AC by agency:', { error, agency_id });
      throw error;
    }
  }

  /**
   * Get Agency List
   */
  async getAgencyList(): Promise<Array<{id: number, agency_name: string}>> {
    try {
      const query = `
        SELECT id, agency_name 
        FROM agency 
        WHERE status = 1 
        ORDER BY agency_name ASC
      `;

      const result = await executeQuery<{id: number, agency_name: string}>(query, []);
      return result;

    } catch (error) {
      logger.error('Error fetching agency list:', { error });
      throw error;
    }
  }


  /**
   * Get Master AC with Interview Stats
   */
  async getMasterACWithInterviewStats(search: IMasterACSearch, page: number = 1, limit: number = 20): Promise<IMasterACList> {
    try {
      const offset = (page - 1) * limit;
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      // Build WHERE conditions (same as getMasterACList)
      if (search.ac_code) {
        whereConditions.push('ma.ac_code = ?');
        queryParams.push(search.ac_code);
      }

      if (search.ac_name) {
        whereConditions.push('ma.ac_name LIKE ?');
        queryParams.push(`%${search.ac_name}%`);
      }

      if (search.district_code) {
        whereConditions.push('ma.district_code = ?');
        queryParams.push(search.district_code);
      }

      if (search.agency_id) {
        whereConditions.push('ma.agency_id = ?');
        queryParams.push(search.agency_id);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const listQuery = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.district_code,
          ma.district_name,
          ma.zone_code,
          ma.zone_name,
          ma.pc_code,
          ma.pc_name,
          ma.agency_id,
          ma.ac_priority,
          ma.male,
          ma.female,
          ma.total_electorate,
          ma.rural,
          ma.urban,
          ma.sc,
          ma.st,
          ma.general_obc,
          ma.hindu,
          ma.muslim,
          ma.christian,
          ma.current_mla,
          ma.ac_target,
          ma.created_at,
          ma.updated_at,
          a.agency_name,
          CONCAT(ma.ac_name, ' (', ma.ac_code, ')') as acnameandcode,
          COUNT(i.server_id) as total_interviews,
          COUNT(CASE WHEN i.status = 10 THEN 1 END) as valid_interviews,
          COUNT(CASE WHEN i.status = 20 THEN 1 END) as rejected_interviews,
          COUNT(CASE WHEN i.status = 40 THEN 1 END) as under_qc_interviews
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        LEFT JOIN interview i ON ma.ac_code = i.ac_code
        ${whereClause}
        GROUP BY ma.ac_code, ma.ac_name, ma.district_code, ma.district_name, 
                 ma.zone_code, ma.zone_name, ma.pc_code, ma.pc_name, ma.agency_id,
                 ma.ac_priority, ma.male, ma.female, ma.total_electorate, ma.rural, ma.urban,
                 ma.sc, ma.st, ma.general_obc, ma.hindu, ma.muslim, ma.christian,
                 ma.current_mla, ma.ac_target, ma.created_at, ma.updated_at, a.agency_name
        ORDER BY ma.ac_code ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const countQuery = `
        SELECT COUNT(DISTINCT ma.ac_code) as total_count
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        LEFT JOIN interview i ON ma.ac_code = i.ac_code
        ${whereClause}
      `;

      const [acs, countResult] = await Promise.all([
        executeAnalyticsQuery<IMasterAC>(listQuery, queryParams),
        executeAnalyticsQueryOne<{total_count: number}>(countQuery, queryParams)
      ]);

      const totalCount = countResult.total_count;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        acs,
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master AC with interview stats:', { error, search, page, limit });
      throw error;
    }
  }

  async getMasterACSearch(searchParams: { ac_code?: number, ac_name?: string, page: number, limit: number }): Promise<IMasterACList> {
    try {
      const { ac_code, ac_name, page, limit } = searchParams;
      const offset = (page - 1) * limit;

      // Build WHERE conditions for simple search
      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      if (ac_code) {
        whereConditions.push('ma.ac_code = ?');
        queryParams.push(ac_code);
      }

      if (ac_name) {
        whereConditions.push('ma.ac_name LIKE ?');
        queryParams.push(`%${ac_name}%`);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Count query
      const countQuery = `
        SELECT COUNT(*) as total
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
      `;

      // Data query
      const dataQuery = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.district_code,
          ma.district_name,
          ma.pc_code,
          ma.pc_name,
          ma.zone_code,
          ma.zone_name,
          ma.current_mla,
          COALESCE(a.agency_name, '') as agency_name
        FROM master_ac ma
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
        ORDER BY ma.ac_name ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams),
        executeAnalyticsQuery<IMasterAC>(dataQuery, queryParams)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        master_ac: dataResult || [],
        acs: dataResult || [],
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master AC search results:', { error, searchParams });
      throw error;
    }
  }

  /**
   * Update Master AC demographic data
   */
  async updateMasterAC(ac_code: number, updateData: any): Promise<boolean> {
    try {
      // First check if AC exists
      const existingAC = await this.getMasterACById(ac_code);
      if (!existingAC) {
        throw new Error(`Master AC with code ${ac_code} not found`);
      }

      // Build dynamic UPDATE query based on provided fields
      const updateFields: string[] = [];
      const queryParams: any[] = [];

      // Note: updated_at column doesn't exist in master_ac table
      // updateFields.push('updated_at = NOW()');

      // Add fields that are provided in updateData
      const allowedFields = [
        'ac_name', 'total_electorate', 'male', 'female', 'rural', 'urban',
        'sc', 'st', 'general_obc', 'hindu', 'muslim', 'christian', 'sikh',
        'buddhist', 'jain', 'religion_others', 'religion_not_stated',
        'age_18_24', 'age_25_34', 'age_35_50', 'age_50_above'
      ];

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          updateFields.push(`${field} = ?`);
          queryParams.push(updateData[field]);
        }
      }

      if (updateFields.length === 0) { // No fields to update
        throw new Error('No valid fields provided for update');
      }

      const updateQuery = `
        UPDATE master_ac 
        SET ${updateFields.join(', ')}
        WHERE ac_code = ?
      `;

      queryParams.push(ac_code);

      await executeAnalyticsQuery(updateQuery, queryParams);
      
      // If no error was thrown, the update was successful
      return true;

    } catch (error) {
      logger.error('Error updating master AC:', { error, ac_code, updateData });
      throw error;
    }
  }
}
