/**
 * Master Polling Station Repository
 * Database operations for Master Polling Station management
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne, executeAnalyticsUpdate } from '@/database/analytics';
import { logger } from '@/utils/logger';
import { IMasterPollingStationRepository, IMasterPollingStation, IMasterPollingStationList, IMasterPollingStationFilter, IMasterPollingStationSearch } from '@/interfaces/master-polling-station.interfaces';

export class MasterPollingStationRepository implements IMasterPollingStationRepository {
  
  async getMasterPollingStationList(searchParams: IMasterPollingStationSearch): Promise<IMasterPollingStationList> {
    const {
      id,
      ac_code,
      polling_station_no,
      polling_station_name,
      district_name,
      zone_name,
      pc_name,
      agency_id,
      page = 1,
      limit = 20
    } = searchParams;

    // Build WHERE conditions
    const whereConditions: string[] = [];
    const queryParams: any[] = [];

    if (id) {
      whereConditions.push('mps.id = ?');
      queryParams.push(id);
    }

    if (ac_code) {
      whereConditions.push('mps.ac_code = ?');
      queryParams.push(ac_code);
    }

    if (polling_station_no) {
      whereConditions.push('mps.polling_station_no LIKE ?');
      queryParams.push(`%${polling_station_no}%`);
    }

    if (polling_station_name) {
      whereConditions.push('mps.polling_station_name LIKE ?');
      queryParams.push(`%${polling_station_name}%`);
    }

    if (district_name) {
      whereConditions.push('ma.district_name LIKE ?');
      queryParams.push(`%${district_name}%`);
    }

    if (zone_name) {
      whereConditions.push('ma.zone_name LIKE ?');
      queryParams.push(`%${zone_name}%`);
    }

    if (pc_name) {
      whereConditions.push('ma.pc_name LIKE ?');
      queryParams.push(`%${pc_name}%`);
    }

    if (agency_id) {
      whereConditions.push('ma.agency_id = ?');
      queryParams.push(agency_id);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total_count
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      LEFT JOIN agency a ON ma.agency_id = a.id
      ${whereClause}
    `;

    const countResult = await executeAnalyticsQueryOne<{total_count: number}>(countQuery, queryParams);
    const totalCount = countResult?.total_count || 0;

    // Calculate pagination
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(totalCount / limit);

    // Get polling station list with pagination
    const listQuery = `
      SELECT 
        mps.id,
        mps.pc_code,
        mps.ac_code,
        mps.polling_station_no,
        mps.polling_station_name,
        mps.polling_station_name_l2,
        mps.gps_lng,
        mps.gps_lat,
        mps.gps,
        ma.ac_name,
        ma.district_name,
        ma.zone_name,
        ma.pc_name,
        a.agency_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      LEFT JOIN agency a ON ma.agency_id = a.id
      ${whereClause}
      ORDER BY mps.ac_code ASC, mps.polling_station_no ASC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const pollingStations = await executeAnalyticsQuery<IMasterPollingStation>(listQuery, queryParams);

    return {
      polling_stations: pollingStations,
      total_count: totalCount,
      current_page: page,
      total_pages: totalPages,
      has_next: page < totalPages,
      has_previous: page > 1
    };
  }

  async getMasterPollingStationById(id: number): Promise<IMasterPollingStation | null> {
    const query = `
      SELECT 
        mps.id,
        mps.pc_code,
        mps.ac_code,
        mps.polling_station_no,
        mps.polling_station_name,
        mps.polling_station_name_l2,
        mps.gps_lng,
        mps.gps_lat,
        mps.gps,
        ma.ac_name,
        ma.district_name,
        ma.zone_name,
        ma.pc_name,
        a.agency_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      LEFT JOIN agency a ON ma.agency_id = a.id
      WHERE mps.id = ?
    `;

    const result = await executeAnalyticsQueryOne<IMasterPollingStation>(query, [id]);
    return result || null;
  }

  async getMasterPollingStationFilters(): Promise<IMasterPollingStationFilter> {
    // Get distinct AC codes with names
    const acCodesQuery = `
      SELECT DISTINCT 
        mps.ac_code,
        ma.ac_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      ORDER BY mps.ac_code ASC
    `;

    // Get distinct polling station numbers
    const pollingStationNosQuery = `
      SELECT DISTINCT polling_station_no
      FROM master_polling_station
      WHERE polling_station_no IS NOT NULL
      ORDER BY polling_station_no ASC
    `;

    // Get distinct district names
    const districtNamesQuery = `
      SELECT DISTINCT ma.district_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      WHERE ma.district_name IS NOT NULL
      ORDER BY ma.district_name ASC
    `;

    // Get distinct zone names
    const zoneNamesQuery = `
      SELECT DISTINCT ma.zone_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      WHERE ma.zone_name IS NOT NULL
      ORDER BY ma.zone_name ASC
    `;

    // Get distinct PC names
    const pcNamesQuery = `
      SELECT DISTINCT ma.pc_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      WHERE ma.pc_name IS NOT NULL
      ORDER BY ma.pc_name ASC
    `;

    const [acCodes, pollingStationNos, districtNames, zoneNames, pcNames] = await Promise.all([
      executeAnalyticsQuery<{ac_code: number, ac_name: string}>(acCodesQuery),
      executeAnalyticsQuery<{polling_station_no: string}>(pollingStationNosQuery),
      executeAnalyticsQuery<{district_name: string}>(districtNamesQuery),
      executeAnalyticsQuery<{zone_name: string}>(zoneNamesQuery),
      executeAnalyticsQuery<{pc_name: string}>(pcNamesQuery)
    ]);

    return {
      ac_codes: acCodes || [],
      polling_station_nos: pollingStationNos?.map(p => p.polling_station_no) || [],
      district_names: districtNames?.map(d => d.district_name) || [],
      zone_names: zoneNames?.map(z => z.zone_name) || [],
      pc_names: pcNames?.map(p => p.pc_name) || []
    };
  }

  async getMasterPollingStationByACCode(ac_code: number): Promise<IMasterPollingStation[]> {
    const query = `
      SELECT 
        mps.id,
        mps.pc_code,
        mps.ac_code,
        mps.polling_station_no,
        mps.polling_station_name,
        mps.polling_station_name_l2,
        mps.gps_lng,
        mps.gps_lat,
        mps.gps,
        ma.ac_name,
        ma.district_name,
        ma.zone_name,
        ma.pc_name,
        a.agency_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      LEFT JOIN agency a ON ma.agency_id = a.id
      WHERE mps.ac_code = ?
      ORDER BY mps.polling_station_no ASC
    `;

    const result = await executeAnalyticsQuery<IMasterPollingStation>(query, [ac_code]);
    return result || [];
  }

  async getMasterPollingStationByName(polling_station_name: string): Promise<IMasterPollingStation[]> {
    const query = `
      SELECT 
        mps.id,
        mps.pc_code,
        mps.ac_code,
        mps.polling_station_no,
        mps.polling_station_name,
        mps.polling_station_name_l2,
        mps.gps_lng,
        mps.gps_lat,
        mps.gps,
        ma.ac_name,
        ma.district_name,
        ma.zone_name,
        ma.pc_name,
        a.agency_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      LEFT JOIN agency a ON ma.agency_id = a.id
      WHERE mps.polling_station_name = ?
      ORDER BY mps.polling_station_no ASC
    `;

    const result = await executeAnalyticsQuery<IMasterPollingStation>(query, [polling_station_name]);
    return result || [];
  }

  async getMasterPollingStationByNo(polling_station_no: string): Promise<IMasterPollingStation[]> {
    const query = `
      SELECT 
        mps.id,
        mps.pc_code,
        mps.ac_code,
        mps.polling_station_no,
        mps.polling_station_name,
        mps.polling_station_name_l2,
        mps.gps_lng,
        mps.gps_lat,
        mps.gps,
        ma.ac_name,
        ma.district_name,
        ma.zone_name,
        ma.pc_name,
        a.agency_name
      FROM master_polling_station mps
      LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
      LEFT JOIN agency a ON ma.agency_id = a.id
      WHERE mps.polling_station_no = ?
      ORDER BY mps.polling_station_no ASC
    `;

    const result = await executeAnalyticsQuery<IMasterPollingStation>(query, [polling_station_no]);
    return result || [];
  }

  async getMasterPollingStationSearch(searchParams: { ac_code?: number, polling_station_no?: string, polling_station_name?: string, page: number, limit: number }): Promise<IMasterPollingStationList> {
    try {
      const { ac_code, polling_station_no, polling_station_name, page, limit } = searchParams;
      const offset = (page - 1) * limit;

      const whereConditions: string[] = [];
      const queryParams: any[] = [];

      if (ac_code) {
        whereConditions.push('mps.ac_code = ?');
        queryParams.push(ac_code);
      }

      if (polling_station_no) {
        whereConditions.push('mps.polling_station_no LIKE ?');
        queryParams.push(`%${polling_station_no}%`);
      }

      if (polling_station_name) {
        whereConditions.push('mps.polling_station_name LIKE ?');
        queryParams.push(`%${polling_station_name}%`);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const countQuery = `
        SELECT COUNT(*) as total
        FROM master_polling_station mps
        LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
      `;

      const dataQuery = `
        SELECT 
          mps.id,
          mps.pc_code,
          mps.ac_code,
          mps.polling_station_no,
          mps.polling_station_name,
          mps.polling_station_name_l2,
          mps.gps_lng,
          mps.gps_lat,
          mps.gps,
          ma.ac_name,
          ma.district_name,
          ma.zone_name,
          ma.pc_name,
          a.agency_name
        FROM master_polling_station mps
        LEFT JOIN master_ac ma ON mps.ac_code = ma.ac_code
        LEFT JOIN agency a ON ma.agency_id = a.id
        ${whereClause}
        ORDER BY mps.polling_station_no ASC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const [countResult, dataResult] = await Promise.all([
        executeAnalyticsQueryOne<{total: number}>(countQuery, queryParams),
        executeAnalyticsQuery<IMasterPollingStation>(dataQuery, queryParams)
      ]);

      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);

      return {
        polling_stations: dataResult || [],
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_previous: page > 1
      };

    } catch (error) {
      logger.error('Error fetching master polling station search results:', { error, searchParams });
      throw error;
    }
  }

  async updateMasterPollingStation(id: number, updateData: any): Promise<boolean> {
    try {
      // First check if the polling station exists
      const existingStation = await this.getMasterPollingStationById(id);
      if (!existingStation) {
        throw new Error('Master Polling Station not found');
      }

      // Build dynamic update query
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (updateData.polling_station_name !== undefined) {
        updateFields.push('polling_station_name = ?');
        updateValues.push(updateData.polling_station_name);
      }

      if (updateData.polling_station_name_l2 !== undefined) {
        updateFields.push('polling_station_name_l2 = ?');
        updateValues.push(updateData.polling_station_name_l2);
      }

      if (updateData.gps !== undefined) {
        updateFields.push('gps = ?');
        updateValues.push(updateData.gps);
      }

      if (updateData.gps_lat !== undefined) {
        updateFields.push('gps_lat = ?');
        updateValues.push(updateData.gps_lat);
      }

      if (updateData.gps_lng !== undefined) {
        updateFields.push('gps_lng = ?');
        updateValues.push(updateData.gps_lng);
      }

      if (updateFields.length === 0) {
        throw new Error('No valid fields to update');
      }

      // Add ID to the end of values array
      updateValues.push(id);

      const updateQuery = `
        UPDATE master_polling_station 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `;

      const result = await executeAnalyticsUpdate(updateQuery, updateValues);
      
      if (result.affectedRows === 0) {
        throw new Error('Master Polling Station not found');
      }
      
      logger.info('Master Polling Station updated successfully', { 
        id, 
        updatedFields: updateFields.length,
        affectedRows: result.affectedRows 
      });

      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error updating master polling station:', { error, id, updateData });
      throw error;
    }
  }
}
