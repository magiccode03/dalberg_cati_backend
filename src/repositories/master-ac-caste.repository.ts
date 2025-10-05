/**
 * Master AC Caste Repository
 * Database operations for Master AC Caste management
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { logger } from '@/utils/logger';
import { IMasterACCasteRepository, IMasterACCaste, IMasterACCasteList, IMasterACCasteFilter, IMasterACCasteSearch } from '@/interfaces/master-ac-caste.interfaces';

export class MasterACCasteRepository implements IMasterACCasteRepository {
  
  async getMasterACCasteList(searchParams: IMasterACCasteSearch): Promise<IMasterACCasteList> {
    const {
      id,
      ac_code,
      caste_name,
      absoulte_caste,
      caste,
      rank,
      caste_code,
      castecode,
      minsample,
      page = 1,
      limit = 20
    } = searchParams;

    // Build WHERE conditions
    const whereConditions: string[] = [];
    const queryParams: any[] = [];

    if (id) {
      whereConditions.push('id = ?');
      queryParams.push(id);
    }

    if (ac_code) {
      whereConditions.push('ac_code = ?');
      queryParams.push(ac_code);
    }

    if (caste_name) {
      whereConditions.push('caste_name LIKE ?');
      queryParams.push(`%${caste_name}%`);
    }

    if (absoulte_caste) {
      whereConditions.push('absoulte_caste LIKE ?');
      queryParams.push(`%${absoulte_caste}%`);
    }

    if (caste) {
      whereConditions.push('caste LIKE ?');
      queryParams.push(`%${caste}%`);
    }

    if (rank) {
      whereConditions.push('rank = ?');
      queryParams.push(rank);
    }

    if (caste_code) {
      whereConditions.push('caste_code = ?');
      queryParams.push(caste_code);
    }

    if (castecode) {
      whereConditions.push('castecode = ?');
      queryParams.push(castecode);
    }

    if (minsample) {
      whereConditions.push('minsample = ?');
      queryParams.push(minsample);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total_count
      FROM master_ac_caste
      ${whereClause}
    `;

    const countResult = await executeAnalyticsQueryOne<{total_count: number}>(countQuery, queryParams);
    const totalCount = countResult?.total_count || 0;

    // Calculate pagination
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(totalCount / limit);

    // Get caste list with pagination
    const listQuery = `
      SELECT 
        id,
        ac_code,
        caste_name,
        absoulte_caste,
        caste,
        \`rank\`,
        caste_code,
        \`castecode\`,
        minsample
      FROM master_ac_caste
      ${whereClause}
      ORDER BY ac_code ASC, \`rank\` ASC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const castes = await executeAnalyticsQuery<IMasterACCaste>(listQuery, queryParams);

    return {
      castes,
      total_count: totalCount,
      current_page: page,
      total_pages: totalPages,
      has_next: page < totalPages,
      has_previous: page > 1
    };
  }

  async getMasterACCasteById(id: number): Promise<IMasterACCaste | null> {
    const query = `
      SELECT 
        id,
        ac_code,
        caste_name,
        absoulte_caste,
        caste,
        \`rank\`,
        caste_code,
        \`castecode\`,
        minsample
      FROM master_ac_caste
      WHERE id = ?
    `;

    const result = await executeAnalyticsQueryOne<IMasterACCaste>(query, [id]);
    return result || null;
  }

  async getMasterACCasteFilters(): Promise<IMasterACCasteFilter> {
    // Get distinct AC codes with names
    const acCodesQuery = `
      SELECT DISTINCT 
        mac.ac_code,
        ma.ac_name
      FROM master_ac_caste mac
      LEFT JOIN master_ac ma ON mac.ac_code = ma.ac_code
      ORDER BY mac.ac_code ASC
    `;

    // Get distinct caste names
    const casteNamesQuery = `
      SELECT DISTINCT caste_name
      FROM master_ac_caste
      WHERE caste_name IS NOT NULL
      ORDER BY caste_name ASC
    `;

    // Get distinct caste codes
    const casteCodesQuery = `
      SELECT DISTINCT caste_code
      FROM master_ac_caste
      WHERE caste_code IS NOT NULL
      ORDER BY caste_code ASC
    `;

    // Get distinct ranks
    const ranksQuery = `
      SELECT DISTINCT \`rank\`
      FROM master_ac_caste
      WHERE \`rank\` IS NOT NULL
      ORDER BY \`rank\` ASC
    `;

    const [acCodes, casteNames, casteCodes, ranks] = await Promise.all([
      executeAnalyticsQuery<{ac_code: number, ac_name: string}>(acCodesQuery),
      executeAnalyticsQuery<{caste_name: string}>(casteNamesQuery),
      executeAnalyticsQuery<{caste_code: string}>(casteCodesQuery),
      executeAnalyticsQuery<{rank: number}>(ranksQuery)
    ]);

    return {
      ac_codes: acCodes || [],
      caste_names: casteNames?.map(c => c.caste_name) || [],
      caste_codes: casteCodes?.map(c => c.caste_code) || [],
      ranks: ranks?.map(r => r.rank) || []
    };
  }

  async getMasterACCasteByACCode(ac_code: number): Promise<IMasterACCaste[]> {
    const query = `
      SELECT 
        id,
        ac_code,
        caste_name,
        absoulte_caste,
        caste,
        \`rank\`,
        caste_code,
        \`castecode\`,
        minsample
      FROM master_ac_caste
      WHERE ac_code = ?
      ORDER BY \`rank\` ASC
    `;

    const result = await executeAnalyticsQuery<IMasterACCaste>(query, [ac_code]);
    return result || [];
  }

  async getMasterACCasteByCasteName(caste_name: string): Promise<IMasterACCaste[]> {
    const query = `
      SELECT 
        id,
        ac_code,
        caste_name,
        absoulte_caste,
        caste,
        \`rank\`,
        caste_code,
        \`castecode\`,
        minsample
      FROM master_ac_caste
      WHERE caste_name = ?
      ORDER BY \`rank\` ASC
    `;

    const result = await executeAnalyticsQuery<IMasterACCaste>(query, [caste_name]);
    return result || [];
  }

  async getMasterACCasteByCasteCode(caste_code: string): Promise<IMasterACCaste[]> {
    const query = `
      SELECT 
        id,
        ac_code,
        caste_name,
        absoulte_caste,
        caste,
        \`rank\`,
        caste_code,
        \`castecode\`,
        minsample
      FROM master_ac_caste
      WHERE caste_code = ?
      ORDER BY \`rank\` ASC
    `;

    const result = await executeAnalyticsQuery<IMasterACCaste>(query, [caste_code]);
    return result || [];
  }

  async getMasterACCasteSearch(searchParams: { ac_code?: number, caste_name?: string, caste_code?: string, page: number, limit: number }): Promise<IMasterACCasteList> {
    try {
      const { ac_code, caste_name, caste_code, page, limit } = searchParams;
      const offset = (page - 1) * limit;

      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      if (ac_code) {
        whereConditions.push('mac.ac_code = ?');
        queryParams.push(ac_code);
      }

      if (caste_name) {
        whereConditions.push('mac.caste_name LIKE ?');
        queryParams.push(`%${caste_name}%`);
      }

      if (caste_code) {
        whereConditions.push('mac.caste_code LIKE ?');
        queryParams.push(`%${caste_code}%`);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const countQuery = `
        SELECT COUNT(*) as total
        FROM master_ac_caste mac
        ${whereClause}
      `;

      const dataQuery = `
        SELECT 
          mac.id,
          mac.ac_code,
          mac.caste_name,
          mac.absoulte_caste,
          mac.caste,
          mac.\`rank\`,
          mac.caste_code,
          mac.\`castecode\`,
          mac.minsample
        FROM master_ac_caste mac
        ${whereClause}
        ORDER BY mac.\`rank\` ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams),
        executeAnalyticsQuery<IMasterACCaste>(dataQuery, queryParams)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        castes: dataResult || [],
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master AC caste search results:', { error, searchParams });
      throw error;
    }
  }

  /**
   * Update Master AC Caste data
   */
  async updateMasterACCaste(id: number, updateData: any): Promise<boolean> {
    try {
      // First check if caste record exists
      const existingCaste = await this.getMasterACCasteById(id);
      if (!existingCaste) {
        throw new Error(`Master AC Caste with ID ${id} not found`);
      }

      // Build dynamic UPDATE query based on provided fields
      const updateFields: string[] = [];
      const queryParams: any[] = [];

      // Add fields that are provided in updateData
      const allowedFields = [
        'caste_name', 'absoulte_caste', 'caste', 'caste_code', 'castecode', 'minsample'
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
        UPDATE master_ac_caste 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `;

      queryParams.push(id);

      await executeAnalyticsQuery(updateQuery, queryParams);
      
      // If no error was thrown, the update was successful
      return true;

    } catch (error) {
      logger.error('Error updating master AC caste:', { error, id, updateData });
      throw error;
    }
  }
}
