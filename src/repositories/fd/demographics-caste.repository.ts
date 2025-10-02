import { executeAnalyticsQuery } from '@/database/analytics';
import {
  ACCasteRecord,
  PCCasteRecord,
  DistrictCasteRecord,
  ZoneCasteRecord,
  ACCasteTableRecord,
  PCCasteTableRecord,
  DistrictCasteTableRecord,
  RegionCasteTableRecord,
  CasteRepositoryResponse,
  CasteCountsResponse,
  CasteQueryParams
} from '@/interfaces/fd/demographics-caste.interfaces';

/**
 * Demographics Caste Repository
 * Handles data access for caste-wise demographic analysis across all administrative levels
 */
export class DemographicsCasteRepository {

  /**
   * Get navigation counts for all administrative levels
   */
  async getNavigationCounts(): Promise<CasteCountsResponse> {
    const [acCountResult, pcCountResult, districtCountResult, zoneCountResult] = await Promise.all([
      executeAnalyticsQuery('SELECT COUNT(*) as count FROM master_ac WHERE ac_code != 0'),
      executeAnalyticsQuery('SELECT COUNT(*) as count FROM master_pc WHERE pc_code != 0'),
      executeAnalyticsQuery('SELECT COUNT(*) as count FROM master_district WHERE district_code != 0'),
      executeAnalyticsQuery('SELECT COUNT(*) as count FROM master_region WHERE region_code != 0')
    ]);

    return {
      total_ac_count: (acCountResult as any[])[0]?.count || 0,
      total_pc_count: (pcCountResult as any[])[0]?.count || 0,
      total_district_count: (districtCountResult as any[])[0]?.count || 0,
      total_zone_count: (zoneCountResult as any[])[0]?.count || 0
    };
  }

  /**
   * Get AC level caste data with optional filters
   */
  async getACCasteData(params: CasteQueryParams): Promise<CasteRepositoryResponse<ACCasteRecord>> {
    let query = `
      SELECT DISTINCT master_ac.ac_code, master_ac.ac_name, 
             master_ac.sample_target, master_ac.valid_underqc_achived
      FROM master_ac
    `;
    
    const queryParams: any[] = [];
    const conditions: string[] = ['master_ac.ac_code != 0'];

    // Add caste filter if specified
    if (params.psu_caste_met && [1, 2, 3].includes(params.psu_caste_met)) {
      query += ` INNER JOIN master_ac_caste ON master_ac.ac_code = master_ac_caste.ac_code`;
      conditions.push(`master_ac_caste.\`rank\` = ?`);
      conditions.push(`master_ac_caste.difference <= 0`);
      conditions.push(`master_ac_caste.achievement_count > 0`);
      queryParams.push(params.psu_caste_met);
    }

    // Add search filters
    if (params.psu_code) {
      conditions.push('master_ac.ac_code = ?');
      queryParams.push(params.psu_code);
    }

    if (params.psu_name) {
      conditions.push('master_ac.ac_name LIKE ?');
      queryParams.push(`%${params.psu_name}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY master_ac.ac_code ASC`;

    const results = await executeAnalyticsQuery(query, queryParams) as ACCasteRecord[];
    
    return {
      data: results,
      total_count: results.length
    };
  }

  /**
   * Get PC level caste data with optional filters
   */
  async getPCCasteData(params: CasteQueryParams): Promise<CasteRepositoryResponse<PCCasteRecord>> {
    let query = `
      SELECT DISTINCT master_pc.pc_code, master_pc.pc_name, 
             master_pc.district as district_name,
             master_pc.sample_target, master_pc.valid_underqc_achived
      FROM master_pc
    `;
    
    const queryParams: any[] = [];
    const conditions: string[] = ['master_pc.pc_code != 0'];

    // Add caste filter if specified
    if (params.psu_caste_met && [1, 2, 3].includes(params.psu_caste_met)) {
      query += ` INNER JOIN master_pc_caste ON master_pc.pc_code = master_pc_caste.pc_code`;
      conditions.push(`master_pc_caste.\`rank\` = ?`);
      conditions.push(`master_pc_caste.difference <= 0`);
      conditions.push(`master_pc_caste.achievement_count > 0`);
      queryParams.push(params.psu_caste_met);
    }

    // Add search filters
    if (params.psu_code) {
      conditions.push('master_pc.pc_code = ?');
      queryParams.push(params.psu_code);
    }

    if (params.psu_name) {
      conditions.push('master_pc.pc_name LIKE ?');
      queryParams.push(`%${params.psu_name}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY master_pc.pc_code ASC`;

    const results = await executeAnalyticsQuery(query, queryParams) as PCCasteRecord[];
    
    return {
      data: results,
      total_count: results.length
    };
  }

  /**
   * Get District level caste data with optional filters
   */
  async getDistrictCasteData(params: CasteQueryParams): Promise<CasteRepositoryResponse<DistrictCasteRecord>> {
    let query = `
      SELECT DISTINCT master_district.district_code, master_district.district as district_name,
             master_district.sample_target, master_district.valid_underqc_achived
      FROM master_district
    `;
    
    const queryParams: any[] = [];
    const conditions: string[] = ['master_district.district_code != 0'];

    // Add caste filter if specified
    if (params.psu_caste_met && [1, 2, 3].includes(params.psu_caste_met)) {
      query += ` INNER JOIN master_district_caste ON master_district.district_code = master_district_caste.district_code`;
      conditions.push(`master_district_caste.\`rank\` = ?`);
      conditions.push(`master_district_caste.difference <= 0`);
      conditions.push(`master_district_caste.achievement_count > 0`);
      queryParams.push(params.psu_caste_met);
    }

    // Add search filters
    if (params.psu_code) {
      conditions.push('master_district.district_code = ?');
      queryParams.push(params.psu_code);
    }

    if (params.psu_name) {
      conditions.push('master_district.district LIKE ?');
      queryParams.push(`%${params.psu_name}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY master_district.district_code ASC`;

    const results = await executeAnalyticsQuery(query, queryParams) as DistrictCasteRecord[];
    
    return {
      data: results,
      total_count: results.length
    };
  }

  /**
   * Get Zone/Region level caste data with optional filters
   */
  async getZoneCasteData(params: CasteQueryParams): Promise<CasteRepositoryResponse<ZoneCasteRecord>> {
    let query = `
      SELECT DISTINCT master_region.region_code, master_region.region_name,
             master_region.sample_target, master_region.valid_underqc_achived
      FROM master_region
    `;
    
    const queryParams: any[] = [];
    const conditions: string[] = ['master_region.region_code != 0'];

    // Add caste filter if specified
    if (params.psu_caste_met && [1, 2, 3].includes(params.psu_caste_met)) {
      query += ` INNER JOIN master_region_caste ON master_region.region_code = master_region_caste.region_code`;
      conditions.push(`master_region_caste.\`rank\` = ?`);
      conditions.push(`master_region_caste.difference <= 0`);
      conditions.push(`master_region_caste.achievement_count > 0`);
      queryParams.push(params.psu_caste_met);
    }

    // Add search filters
    if (params.psu_code) {
      conditions.push('master_region.region_code = ?');
      queryParams.push(params.psu_code);
    }

    if (params.psu_name) {
      conditions.push('master_region.region_name LIKE ?');
      queryParams.push(`%${params.psu_name}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY master_region.region_code ASC`;

    const results = await executeAnalyticsQuery(query, queryParams) as ZoneCasteRecord[];
    
    return {
      data: results,
      total_count: results.length
    };
  }

  /**
   * Get caste breakdown for specific AC
   */
  async getACCasteBreakdown(acCode: number): Promise<ACCasteTableRecord[]> {
    const query = `
      SELECT id, ac_code, caste_name, castecode, caste, \`rank\`, 
             minsample, achievement_count, achievement, difference
      FROM master_ac_caste 
      WHERE ac_code = ? 
      ORDER BY \`rank\` ASC
    `;
    
    return await executeAnalyticsQuery(query, [acCode]) as ACCasteTableRecord[];
  }

  /**
   * Get caste breakdown for specific PC
   */
  async getPCCasteBreakdown(pcCode: number): Promise<PCCasteTableRecord[]> {
    const query = `
      SELECT id, pc_code, caste_name, castecode, caste, \`rank\`, 
             minsample, achievement_count, achievement, difference
      FROM master_pc_caste 
      WHERE pc_code = ? 
      ORDER BY \`rank\` ASC
    `;
    
    return await executeAnalyticsQuery(query, [pcCode]) as PCCasteTableRecord[];
  }

  /**
   * Get caste breakdown for specific District
   */
  async getDistrictCasteBreakdown(districtCode: number): Promise<DistrictCasteTableRecord[]> {
    const query = `
      SELECT id, district_code, caste_name, castecode, caste, \`rank\`, 
             minsample, achievement_count, achievement, difference
      FROM master_district_caste 
      WHERE district_code = ? 
      ORDER BY \`rank\` ASC
    `;
    
    return await executeAnalyticsQuery(query, [districtCode]) as DistrictCasteTableRecord[];
  }

  /**
   * Get caste breakdown for specific Zone/Region
   */
  async getRegionCasteBreakdown(regionCode: number): Promise<RegionCasteTableRecord[]> {
    const query = `
      SELECT id, region_code, caste_name, castecode, caste, \`rank\`, 
             minsample, achievement_count, achievement, difference
      FROM master_region_caste 
      WHERE region_code = ? 
      ORDER BY \`rank\` ASC
    `;
    
    return await executeAnalyticsQuery(query, [regionCode]) as RegionCasteTableRecord[];
  }

  /**
   * Get entities by caste filter (for filtered views)
   */
  async getEntitiesBycasteFilter(progressType: number, casteRank: number): Promise<any[]> {
    let query = '';
    let tableName = '';
    let casteTableName = '';
    let codeField = '';
    let nameField = '';

    switch (progressType) {
      case 1: // PC
        tableName = 'master_pc';
        casteTableName = 'master_pc_caste';
        codeField = 'pc_code';
        nameField = 'pc_name';
        break;
      case 2: // District
        tableName = 'master_district';
        casteTableName = 'master_district_caste';
        codeField = 'district_code';
        nameField = 'district';
        break;
      case 3: // Zone
        tableName = 'master_region';
        casteTableName = 'master_region_caste';
        codeField = 'region_code';
        nameField = 'region_name';
        break;
      case 4: // AC
      default:
        tableName = 'master_ac';
        casteTableName = 'master_ac_caste';
        codeField = 'ac_code';
        nameField = 'ac_name';
        break;
    }

    query = `
      SELECT DISTINCT m.${codeField}, m.${nameField}, 
             m.sample_target, m.valid_underqc_achived,
             c.caste_name, c.castecode, c.caste, c.achievement, c.difference
      FROM ${tableName} m
      INNER JOIN ${casteTableName} c ON m.${codeField} = c.${codeField}
      WHERE m.${codeField} != 0 
        AND c.\`rank\` = ? 
        AND c.difference <= 0 
        AND c.achievement_count > 0
      ORDER BY m.${codeField} ASC
    `;

    return await executeAnalyticsQuery(query, [casteRank]) as any[];
  }

}
