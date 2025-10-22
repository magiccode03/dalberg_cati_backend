/**
 * Basic Demographics Repository
 * Based on basic_demographic.md documentation
 */

import { executeQuery } from '@/database/mysql';
import { executeAnalyticsQuery } from '@/database/analytics';
import { 
  IBasicDemographicsFilters,
  IACDemographicsRecord,
  IPCDemographicsRecord,
  IDistrictDemographicsRecord,
  IZoneDemographicsRecord,
  ICasteDemographicsRecord,
  IDemographicCharts,
  INavigationTiles,
  ISurveyConfig
} from '@/interfaces/fd/basic-demographics.interfaces';

export class BasicDemographicsRepository {
  
  /**
   * Helper function to round numeric values to remove decimal places
   */
  private roundValue(value: any): number {
    if (value === null || value === undefined) return 0;
    return Math.round(Number(value));
  }

  /**
   * Helper function to round all numeric values in an object
   */
  private roundObjectValues(obj: any): any {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    const rounded: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'number' || (typeof value === 'string' && !isNaN(Number(value)))) {
        rounded[key] = this.roundValue(value);
      } else {
        rounded[key] = value;
      }
    }
    return rounded;
  }
  
  /**
   * Get survey configuration
   */
  async getSurveyConfig(): Promise<ISurveyConfig> {
    const query = `
      SELECT 
        ac_sample as totalAcSample,
        ps_sample as totalPsSample,
        total_sample as totalSample,
        user_access_url as userAccessUrl,
        socialcategory_sc as socialcategorySC,
        socialcategory_st as socialcategoryST,
        socialcategory_general_obc as socialcategoryGeneralOBC,
        socialcategory_general as socialcategoryGeneral,
        socialcategory_obc as socialcategoryOBC
      FROM survey_setting 
      LIMIT 1
    `;
    
    const result = await executeAnalyticsQuery<any>(query, []);
    return result[0] || {
      totalAcSample: 0,
      totalPsSample: 0,
      totalSample: 0,
      userAccessUrl: '',
      socialcategorySC: '1',
      socialcategoryST: '2',
      socialcategoryGeneralOBC: '3',
      socialcategoryGeneral: '1',
      socialcategoryOBC: '4'
    };
  }

  /**
   * Get main dashboard demographic charts
   */
  async getMainDashboardCharts(): Promise<IDemographicCharts> {
    // Get aggregated demographic data from all ACs
    const query = `
      SELECT 
        AVG(male) as male,
        AVG(female) as female,
        AVG(male_achievement) as male_achievement,
        AVG(female_achievement) as female_achievement,
        AVG(male_difference) as male_difference,
        AVG(female_difference) as female_difference,
        
        AVG(age_18_24) as age_18_24,
        AVG(age_25_34) as age_25_34,
        AVG(age_35_50) as age_35_50,
        AVG(age_50_above) as age_50_above,
        AVG(age_18_24_achievement) as age_18_24_achievement,
        AVG(age_25_34_achievement) as age_25_34_achievement,
        AVG(age_35_50_achievement) as age_35_50_achievement,
        AVG(age_50_above_achievement) as age_50_above_achievement,
        AVG(age_18_24_difference) as age_18_24_difference,
        AVG(age_25_34_difference) as age_25_34_difference,
        AVG(age_35_50_difference) as age_35_50_difference,
        AVG(age_50_above_difference) as age_50_above_difference,
        
        AVG(urban) as urban,
        AVG(rural) as rural,
        AVG(urban_achievement) as urban_achievement,
        AVG(rural_achievement) as rural_achievement,
        AVG(urban_difference) as urban_difference,
        AVG(rural_difference) as rural_difference,
        
        AVG(hindu) as hindu,
        AVG(muslim) as muslim,
        AVG(sikh) as sikh,
        AVG(christian) as christian,
        AVG(religion_others) as religion_others,
        AVG(hindu_achievement) as hindu_achievement,
        AVG(muslim_achievement) as muslim_achievement,
        AVG(religion_others_achievement) as religion_others_achievement,
        
        AVG(general) as general,
        AVG(general_obc) as general_obc,
        AVG(sc) as sc,
        AVG(st) as st,
        AVG(general_obc_achievement) as general_obc_achievement,
        AVG(sc_achievement) as sc_achievement,
        AVG(st_achievement) as st_achievement
      FROM master_ac 
      WHERE ac_code != 0 AND valid_underqc_achived > 0
    `;
    
    const result = await executeAnalyticsQuery<any>(query, []);
    const data = result[0] || {};
    
    return {
      gender_coverage: this.roundObjectValues({
        male: data.male || 0,
        female: data.female || 0,
        male_achievement: data.male_achievement || 0,
        female_achievement: data.female_achievement || 0,
        male_difference: data.male_difference || 0,
        female_difference: data.female_difference || 0
      }),
      locality_coverage: this.roundObjectValues({
        urban: data.urban || 0,
        rural: data.rural || 0,
        urban_achievement: data.urban_achievement || 0,
        rural_achievement: data.rural_achievement || 0,
        urban_difference: data.urban_difference || 0,
        rural_difference: data.rural_difference || 0
      }),
      social_category_coverage: this.roundObjectValues({
        general: data.general || 0,
        obc: data.general_obc || 0, // Use general_obc column from database
        sc: data.sc || 0,
        st: data.st || 0,
        // Note: Database only has general_obc_achievement (combined), not separate general_achievement and obc_achievement
        general_achievement: 0, // Set to 0 to avoid double counting in frontend
        obc_achievement: 0, // Set to 0 to avoid double counting in frontend
        sc_achievement: data.sc_achievement || 0,
        st_achievement: data.st_achievement || 0,
        general_obc_achievement: data.general_obc_achievement || 0 // Combined General+OBC achievement
      }),
      age_coverage: this.roundObjectValues({
        age_18_24: data.age_18_24 || 0,
        age_25_34: data.age_25_34 || 0,
        age_35_50: data.age_35_50 || 0,
        age_50_above: data.age_50_above || 0,
        age_18_24_achievement: data.age_18_24_achievement || 0,
        age_25_34_achievement: data.age_25_34_achievement || 0,
        age_35_50_achievement: data.age_35_50_achievement || 0,
        age_50_above_achievement: data.age_50_above_achievement || 0,
        age_18_24_difference: data.age_18_24_difference || 0,
        age_25_34_difference: data.age_25_34_difference || 0,
        age_35_50_difference: data.age_35_50_difference || 0,
        age_50_above_difference: data.age_50_above_difference || 0
      }),
      religion_coverage: this.roundObjectValues({
        hindu: data.hindu || 0,
        muslim: data.muslim || 0,
        sikh: data.sikh || 0,
        christian: data.christian || 0,
        other: data.religion_others || 0,
        hindu_achievement: data.hindu_achievement || 0,
        muslim_achievement: data.muslim_achievement || 0,
        sikh_achievement: 0, // Column doesn't exist in database
        christian_achievement: 0, // Column doesn't exist in database
        other_achievement: data.religion_others_achievement || 0
      })
    };
  }

  /**
   * Get navigation tiles count
   */
  async getNavigationTiles(): Promise<INavigationTiles> {
    const queries = [
      `SELECT COUNT(*) as count FROM master_ac WHERE ac_code != 0`,
      `SELECT COUNT(*) as count FROM master_pc WHERE pc_code != 0`,
      `SELECT COUNT(*) as count FROM master_district WHERE district_code != 0`,
      `SELECT COUNT(*) as count FROM master_region WHERE region_code != 0`
    ];
    
    const results = await Promise.all(queries.map(query => executeAnalyticsQuery<any>(query, [])));
    
    return {
      total_ac_count: results[0][0]?.count || 0,
      total_pc_count: results[1][0]?.count || 0,
      total_district_count: results[2][0]?.count || 0,
      total_zone_count: results[3][0]?.count || 0
    };
  }

  /**
   * Get AC level demographics
   */
  async getACDemographics(filters: IBasicDemographicsFilters): Promise<IACDemographicsRecord[]> {
    let whereConditions = ['ac_code != 0', 'valid_underqc_achived > 0'];
    const params: any[] = [];
    
    // Add drill-down filter for specific record
    if (filters.progress_sub_type) {
      whereConditions.push('ac_code = ?');
      params.push(parseInt(filters.progress_sub_type));
    }
    
    // Add search filters - psu_code can be either code or name
    if (filters.psu_code) {
      whereConditions.push('(ac_code = ? OR ac_name LIKE ?)');
      params.push(filters.psu_code, `%${filters.psu_code}%`);
    }
    
    if (filters.psu_name) {
      whereConditions.push('ac_name LIKE ?');
      params.push(`%${filters.psu_name}%`);
    }
    
    // Add demographic filters
    if (filters.gender_met === 1) {
      whereConditions.push('female_difference <= 0');
    }
    
    if (filters.locality_met === 1) {
      whereConditions.push('urban_difference <= 0');
    }
    
    if (filters.religion_met === 1) {
      whereConditions.push('muslim_difference <= 0');
    }
    
    if (filters.social_category_met === 1) {
      whereConditions.push('general_obc_difference <= 0');
    } else if (filters.social_category_met === 2) {
      whereConditions.push('sc_difference <= 0');
    } else if (filters.social_category_met === 3) {
      whereConditions.push('st_difference <= 0');
    }
    
    if (filters.age_met === 1) {
      whereConditions.push('age_18_24_difference <= 0');
    } else if (filters.age_met === 2) {
      whereConditions.push('age_25_34_difference <= 0');
    } else if (filters.age_met === 3) {
      whereConditions.push('age_35_50_difference <= 0');
    } else if (filters.age_met === 4) {
      whereConditions.push('age_50_above_difference <= 0');
    }
    
    const query = `
      SELECT 
        ac_code,
        ac_name,
        pc_code,
        pc_name,
        district_code,
        district_name,
        zone_code,
        zone_name,
        sample_target,
        valid_underqc_achived,
        male, female, male_achievement, female_achievement, male_difference, female_difference,
        age_18_24, age_25_34, age_35_50, age_50_above,
        age_18_24_achievement, age_25_34_achievement, age_35_50_achievement, age_50_above_achievement,
        age_18_24_difference, age_25_34_difference, age_35_50_difference, age_50_above_difference,
        urban, rural, urban_achievement, rural_achievement, urban_difference, rural_difference,
        hindu, muslim, sikh, christian, religion_others, buddhist,
        hindu_achievement, muslim_achievement, religion_others_achievement,
        hindu_difference, muslim_difference, religion_others_difference,
        general, general_obc, sc, st,
        general_obc_achievement, sc_achievement, st_achievement,
        general_obc_difference, sc_difference, st_difference
      FROM master_ac 
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY ac_code ASC
    `;
    
    const results = await executeAnalyticsQuery<any>(query, params);
    
    return results.map(row => ({
      ac_code: row.ac_code,
      ac_name: row.ac_name,
      pc_code: row.pc_code,
      pc_name: row.pc_name,
      district_code: row.district_code,
      district_name: row.district_name,
      region_code: null, // Column doesn't exist in master_ac table
      region_name: null, // Column doesn't exist in master_ac table
      sample_target: this.roundValue(row.sample_target),
      valid_underqc_achived: this.roundValue(row.valid_underqc_achived),
      demographics: this.roundObjectValues({
        male: row.male,
        female: row.female,
        male_achievement: row.male_achievement,
        female_achievement: row.female_achievement,
        male_difference: row.male_difference,
        female_difference: row.female_difference,
        age_18_24: row.age_18_24,
        age_25_34: row.age_25_34,
        age_35_50: row.age_35_50,
        age_50_above: row.age_50_above,
        age_18_24_achievement: row.age_18_24_achievement,
        age_25_34_achievement: row.age_25_34_achievement,
        age_35_50_achievement: row.age_35_50_achievement,
        age_50_above_achievement: row.age_50_above_achievement,
        age_18_24_difference: row.age_18_24_difference,
        age_25_34_difference: row.age_25_34_difference,
        age_35_50_difference: row.age_35_50_difference,
        age_50_above_difference: row.age_50_above_difference,
        urban: row.urban,
        rural: row.rural,
        urban_achievement: row.urban_achievement,
        rural_achievement: row.rural_achievement,
        urban_difference: row.urban_difference,
        rural_difference: row.rural_difference,
        hindu: row.hindu,
        muslim: row.muslim,
        sikh: row.sikh,
        christian: row.christian,
        religion_others: row.religion_others,
        hindu_achievement: row.hindu_achievement,
        muslim_achievement: row.muslim_achievement,
        sikh_achievement: 0, // Column doesn't exist in database
        christian_achievement: 0, // Column doesn't exist in database
        religion_others_achievement: row.religion_others_achievement,
        hindu_difference: row.hindu_difference,
        muslim_difference: row.muslim_difference,
        sikh_difference: 0, // Column doesn't exist in database
        christian_difference: 0, // Column doesn't exist in database
        religion_others_difference: row.religion_others_difference,
        general: row.general,
        obc: row.general_obc,
        sc: row.sc,
        st: row.st,
        general_achievement: 0, // Set to 0 to avoid double counting in frontend
        obc_achievement: 0, // Set to 0 to avoid double counting in frontend
        sc_achievement: row.sc_achievement,
        st_achievement: row.st_achievement,
        general_difference: 0, // Column doesn't exist in database
        obc_difference: 0, // Column doesn't exist in database
        sc_difference: row.sc_difference,
        st_difference: row.st_difference,
        general_obc_achievement: row.general_obc_achievement || 0, // Combined G+O+E achievement
        general_obc_difference: row.general_obc_difference
      })
    }));
  }

  /**
   * Get PC level demographics
   */
  async getPCDemographics(filters: IBasicDemographicsFilters): Promise<IPCDemographicsRecord[]> {
    let whereConditions = ['pc_code != 0', 'valid_underqc_achived > 0'];
    const params: any[] = [];
    
    // Add drill-down filter for specific record
    if (filters.progress_sub_type) {
      whereConditions.push('pc_code = ?');
      params.push(parseInt(filters.progress_sub_type));
    }
    
    // Add search filters - psu_code can be either code or name
    if (filters.psu_code) {
      whereConditions.push('(pc_code = ? OR pc_name LIKE ?)');
      params.push(filters.psu_code, `%${filters.psu_code}%`);
    }
    
    if (filters.psu_name) {
      whereConditions.push('pc_name LIKE ?');
      params.push(`%${filters.psu_name}%`);
    }
    
    // Add demographic filters (same logic as AC)
    if (filters.gender_met === 1) {
      whereConditions.push('female_difference <= 0');
    }
    
    if (filters.locality_met === 1) {
      whereConditions.push('urban_difference <= 0');
    }
    
    if (filters.religion_met === 1) {
      whereConditions.push('muslim_difference <= 0');
    }
    
    if (filters.social_category_met === 1) {
      whereConditions.push('general_obc_difference <= 0');
    } else if (filters.social_category_met === 2) {
      whereConditions.push('sc_difference <= 0');
    } else if (filters.social_category_met === 3) {
      whereConditions.push('st_difference <= 0');
    }
    
    if (filters.age_met === 1) {
      whereConditions.push('age_18_24_difference <= 0');
    } else if (filters.age_met === 2) {
      whereConditions.push('age_25_34_difference <= 0');
    } else if (filters.age_met === 3) {
      whereConditions.push('age_35_50_difference <= 0');
    } else if (filters.age_met === 4) {
      whereConditions.push('age_50_above_difference <= 0');
    }
    
    const query = `
      SELECT 
        pc_code,
        pc_name,
        district,
        sample_target,
        valid_underqc_achived,
        male, female, male_achievement, female_achievement, male_difference, female_difference,
        age_18_24, age_25_34, age_35_50, age_50_above,
        age_18_24_achievement, age_25_34_achievement, age_35_50_achievement, age_50_above_achievement,
        age_18_24_difference, age_25_34_difference, age_35_50_difference, age_50_above_difference,
        urban, rural, urban_achievement, rural_achievement, urban_difference, rural_difference,
        hindu, muslim, sikh, christian, religion_others, buddhist,
        hindu_achievement, muslim_achievement, religion_others_achievement,
        hindu_difference, muslim_difference, religion_others_difference,
        general, sc, st,
        general_obc_achievement, sc_achievement, st_achievement,
        general_obc_difference, sc_difference, st_difference
      FROM master_pc 
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY pc_code ASC
    `;
    
    const results = await executeAnalyticsQuery<any>(query, params);
    
    return results.map(row => ({
      pc_code: row.pc_code,
      pc_name: row.pc_name,
      district_code: null, // Column doesn't exist in master_pc table
      district_name: row.district, // Use 'district' column from master_pc
      region_code: null, // Column doesn't exist in master_pc table
      region_name: null, // Column doesn't exist in master_pc table
      sample_target: this.roundValue(row.sample_target),
      valid_underqc_achived: this.roundValue(row.valid_underqc_achived),
      demographics: this.roundObjectValues({
        male: row.male,
        female: row.female,
        male_achievement: row.male_achievement,
        female_achievement: row.female_achievement,
        male_difference: row.male_difference,
        female_difference: row.female_difference,
        age_18_24: row.age_18_24,
        age_25_34: row.age_25_34,
        age_35_50: row.age_35_50,
        age_50_above: row.age_50_above,
        age_18_24_achievement: row.age_18_24_achievement,
        age_25_34_achievement: row.age_25_34_achievement,
        age_35_50_achievement: row.age_35_50_achievement,
        age_50_above_achievement: row.age_50_above_achievement,
        age_18_24_difference: row.age_18_24_difference,
        age_25_34_difference: row.age_25_34_difference,
        age_35_50_difference: row.age_35_50_difference,
        age_50_above_difference: row.age_50_above_difference,
        urban: row.urban,
        rural: row.rural,
        urban_achievement: row.urban_achievement,
        rural_achievement: row.rural_achievement,
        urban_difference: row.urban_difference,
        rural_difference: row.rural_difference,
        hindu: row.hindu,
        muslim: row.muslim,
        sikh: row.sikh,
        christian: row.christian,
        religion_others: row.religion_others,
        hindu_achievement: row.hindu_achievement,
        muslim_achievement: row.muslim_achievement,
        sikh_achievement: 0, // Column doesn't exist in database
        christian_achievement: 0, // Column doesn't exist in database
        religion_others_achievement: row.religion_others_achievement,
        hindu_difference: row.hindu_difference,
        muslim_difference: row.muslim_difference,
        sikh_difference: 0, // Column doesn't exist in database
        christian_difference: 0, // Column doesn't exist in database
        religion_others_difference: row.religion_others_difference,
        general: row.general,
        obc: 0, // general_obc column doesn't exist in master_pc table
        sc: row.sc,
        st: row.st,
        general_achievement: 0, // Set to 0 to avoid double counting in frontend
        obc_achievement: 0, // Set to 0 to avoid double counting in frontend
        sc_achievement: row.sc_achievement,
        st_achievement: row.st_achievement,
        general_difference: 0, // Column doesn't exist in database
        obc_difference: 0, // Column doesn't exist in database
        sc_difference: row.sc_difference,
        st_difference: row.st_difference,
        general_obc_achievement: row.general_obc_achievement || 0, // Combined G+O+E achievement
        general_obc_difference: row.general_obc_difference
      })
    }));
  }

  /**
   * Get District level demographics
   */
  async getDistrictDemographics(filters: IBasicDemographicsFilters): Promise<IDistrictDemographicsRecord[]> {
    let whereConditions = ['district_code != 0', 'valid_underqc_achived > 0'];
    const params: any[] = [];
    
    // Add drill-down filter for specific record
    if (filters.progress_sub_type) {
      whereConditions.push('district_code = ?');
      params.push(parseInt(filters.progress_sub_type));
    }
    
    // Add search filters - psu_code can be either code or name
    if (filters.psu_code) {
      whereConditions.push('(district_code = ? OR district LIKE ?)');
      params.push(filters.psu_code, `%${filters.psu_code}%`);
    }
    
    if (filters.psu_name) {
      whereConditions.push('district LIKE ?');
      params.push(`%${filters.psu_name}%`);
    }
    
    // Add demographic filters (same logic as AC)
    if (filters.gender_met === 1) {
      whereConditions.push('female_difference <= 0');
    }
    
    if (filters.locality_met === 1) {
      whereConditions.push('urban_difference <= 0');
    }
    
    if (filters.religion_met === 1) {
      whereConditions.push('muslim_difference <= 0');
    }
    
    if (filters.social_category_met === 1) {
      whereConditions.push('general_obc_difference <= 0');
    } else if (filters.social_category_met === 2) {
      whereConditions.push('sc_difference <= 0');
    } else if (filters.social_category_met === 3) {
      whereConditions.push('st_difference <= 0');
    }
    
    if (filters.age_met === 1) {
      whereConditions.push('age_18_24_difference <= 0');
    } else if (filters.age_met === 2) {
      whereConditions.push('age_25_34_difference <= 0');
    } else if (filters.age_met === 3) {
      whereConditions.push('age_35_50_difference <= 0');
    } else if (filters.age_met === 4) {
      whereConditions.push('age_50_above_difference <= 0');
    }
    
    const query = `
      SELECT 
        district_code,
        district as district_name,
        sample_target,
        valid_underqc_achived,
        male, female, male_achievement, female_achievement, male_difference, female_difference,
        age_18_24, age_25_34, age_35_50, age_50_above,
        age_18_24_achievement, age_25_34_achievement, age_35_50_achievement, age_50_above_achievement,
        age_18_24_difference, age_25_34_difference, age_35_50_difference, age_50_above_difference,
        urban, rural, urban_achievement, rural_achievement, urban_difference, rural_difference,
        hindu, muslim, sikh, christian, religion_others, buddhist,
        hindu_achievement, muslim_achievement, religion_others_achievement,
        hindu_difference, muslim_difference, religion_others_difference,
        general, sc, st,
        general_obc_achievement, sc_achievement, st_achievement,
        general_obc_difference, sc_difference, st_difference
      FROM master_district 
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY district_code ASC
    `;
    
    const results = await executeAnalyticsQuery<any>(query, params);
    
    return results.map(row => ({
      district_code: row.district_code,
      district_name: row.district_name,
      region_code: null, // Column doesn't exist in master_district table
      region_name: null, // Column doesn't exist in master_district table
      sample_target: this.roundValue(row.sample_target),
      valid_underqc_achived: this.roundValue(row.valid_underqc_achived),
      demographics: this.roundObjectValues({
        male: row.male,
        female: row.female,
        male_achievement: row.male_achievement,
        female_achievement: row.female_achievement,
        male_difference: row.male_difference,
        female_difference: row.female_difference,
        age_18_24: row.age_18_24,
        age_25_34: row.age_25_34,
        age_35_50: row.age_35_50,
        age_50_above: row.age_50_above,
        age_18_24_achievement: row.age_18_24_achievement,
        age_25_34_achievement: row.age_25_34_achievement,
        age_35_50_achievement: row.age_35_50_achievement,
        age_50_above_achievement: row.age_50_above_achievement,
        age_18_24_difference: row.age_18_24_difference,
        age_25_34_difference: row.age_25_34_difference,
        age_35_50_difference: row.age_35_50_difference,
        age_50_above_difference: row.age_50_above_difference,
        urban: row.urban,
        rural: row.rural,
        urban_achievement: row.urban_achievement,
        rural_achievement: row.rural_achievement,
        urban_difference: row.urban_difference,
        rural_difference: row.rural_difference,
        hindu: row.hindu,
        muslim: row.muslim,
        sikh: row.sikh,
        christian: row.christian,
        religion_others: row.religion_others,
        hindu_achievement: row.hindu_achievement,
        muslim_achievement: row.muslim_achievement,
        sikh_achievement: 0, // Column doesn't exist in database
        christian_achievement: 0, // Column doesn't exist in database
        religion_others_achievement: row.religion_others_achievement,
        hindu_difference: row.hindu_difference,
        muslim_difference: row.muslim_difference,
        sikh_difference: 0, // Column doesn't exist in database
        christian_difference: 0, // Column doesn't exist in database
        religion_others_difference: row.religion_others_difference,
        general: row.general,
        obc: 0, // general_obc column doesn't exist in master_district table
        sc: row.sc,
        st: row.st,
        general_achievement: 0, // Set to 0 to avoid double counting in frontend
        obc_achievement: 0, // Set to 0 to avoid double counting in frontend
        sc_achievement: row.sc_achievement,
        st_achievement: row.st_achievement,
        general_difference: 0, // Column doesn't exist in database
        obc_difference: 0, // Column doesn't exist in database
        sc_difference: row.sc_difference,
        st_difference: row.st_difference,
        general_obc_achievement: row.general_obc_achievement || 0, // Combined G+O+E achievement
        general_obc_difference: row.general_obc_difference
      })
    }));
  }

  /**
   * Get Zone level demographics
   */
  async getZoneDemographics(filters: IBasicDemographicsFilters): Promise<IZoneDemographicsRecord[]> {
    let whereConditions = ['region_code != 0', 'valid_underqc_achived > 0'];
    const params: any[] = [];
    
    // Add drill-down filter for specific record
    if (filters.progress_sub_type) {
      whereConditions.push('region_code = ?');
      params.push(parseInt(filters.progress_sub_type));
    }
    
    // Add search filters - psu_code can be either code or name
    if (filters.psu_code) {
      whereConditions.push('(region_code = ? OR region_name LIKE ?)');
      params.push(filters.psu_code, `%${filters.psu_code}%`);
    }
    
    if (filters.psu_name) {
      whereConditions.push('region_name LIKE ?');
      params.push(`%${filters.psu_name}%`);
    }
    
    // Add demographic filters (same logic as AC)
    if (filters.gender_met === 1) {
      whereConditions.push('female_difference <= 0');
    }
    
    if (filters.locality_met === 1) {
      whereConditions.push('urban_difference <= 0');
    }
    
    if (filters.religion_met === 1) {
      whereConditions.push('muslim_difference <= 0');
    }
    
    if (filters.social_category_met === 1) {
      whereConditions.push('general_obc_difference <= 0');
    } else if (filters.social_category_met === 2) {
      whereConditions.push('sc_difference <= 0');
    } else if (filters.social_category_met === 3) {
      whereConditions.push('st_difference <= 0');
    }
    
    if (filters.age_met === 1) {
      whereConditions.push('age_18_24_difference <= 0');
    } else if (filters.age_met === 2) {
      whereConditions.push('age_25_34_difference <= 0');
    } else if (filters.age_met === 3) {
      whereConditions.push('age_35_50_difference <= 0');
    } else if (filters.age_met === 4) {
      whereConditions.push('age_50_above_difference <= 0');
    }
    
    const query = `
      SELECT 
        region_code,
        region_name,
        sample_target,
        valid_underqc_achived,
        male, female, male_achievement, female_achievement, male_difference, female_difference,
        age_18_24, age_25_34, age_35_50, age_50_above,
        age_18_24_achievement, age_25_34_achievement, age_35_50_achievement, age_50_above_achievement,
        age_18_24_difference, age_25_34_difference, age_35_50_difference, age_50_above_difference,
        urban, rural, urban_achievement, rural_achievement, urban_difference, rural_difference,
        hindu, muslim, sikh, christian, religion_others, buddhist,
        hindu_achievement, muslim_achievement, religion_others_achievement,
        hindu_difference, muslim_difference, religion_others_difference,
        general, sc, st,
        general_obc_achievement, sc_achievement, st_achievement,
        general_obc_difference, sc_difference, st_difference
      FROM master_region 
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY region_code ASC
    `;
    
    const results = await executeAnalyticsQuery<any>(query, params);
    
    return results.map(row => ({
      region_code: row.region_code,
      region_name: row.region_name,
      sample_target: this.roundValue(row.sample_target),
      valid_underqc_achived: this.roundValue(row.valid_underqc_achived),
      demographics: this.roundObjectValues({
        male: row.male,
        female: row.female,
        male_achievement: row.male_achievement,
        female_achievement: row.female_achievement,
        male_difference: row.male_difference,
        female_difference: row.female_difference,
        age_18_24: row.age_18_24,
        age_25_34: row.age_25_34,
        age_35_50: row.age_35_50,
        age_50_above: row.age_50_above,
        age_18_24_achievement: row.age_18_24_achievement,
        age_25_34_achievement: row.age_25_34_achievement,
        age_35_50_achievement: row.age_35_50_achievement,
        age_50_above_achievement: row.age_50_above_achievement,
        age_18_24_difference: row.age_18_24_difference,
        age_25_34_difference: row.age_25_34_difference,
        age_35_50_difference: row.age_35_50_difference,
        age_50_above_difference: row.age_50_above_difference,
        urban: row.urban,
        rural: row.rural,
        urban_achievement: row.urban_achievement,
        rural_achievement: row.rural_achievement,
        urban_difference: row.urban_difference,
        rural_difference: row.rural_difference,
        hindu: row.hindu,
        muslim: row.muslim,
        sikh: row.sikh,
        christian: row.christian,
        religion_others: row.religion_others,
        hindu_achievement: row.hindu_achievement,
        muslim_achievement: row.muslim_achievement,
        sikh_achievement: 0, // Column doesn't exist in database
        christian_achievement: 0, // Column doesn't exist in database
        religion_others_achievement: row.religion_others_achievement,
        hindu_difference: row.hindu_difference,
        muslim_difference: row.muslim_difference,
        sikh_difference: 0, // Column doesn't exist in database
        christian_difference: 0, // Column doesn't exist in database
        religion_others_difference: row.religion_others_difference,
        general: row.general,
        obc: 0, // general_obc column doesn't exist in master_region table
        sc: row.sc,
        st: row.st,
        general_achievement: 0, // Set to 0 to avoid double counting in frontend
        obc_achievement: 0, // Set to 0 to avoid double counting in frontend
        sc_achievement: row.sc_achievement,
        st_achievement: row.st_achievement,
        general_difference: 0, // Column doesn't exist in database
        obc_difference: 0, // Column doesn't exist in database
        sc_difference: row.sc_difference,
        st_difference: row.st_difference,
        general_obc_achievement: row.general_obc_achievement || 0, // Combined G+O+E achievement
        general_obc_difference: row.general_obc_difference
      })
    }));
  }

  /**
   * Get specific AC/PC/District/Zone for drill-down
   */
  async getSpecificRecord(progressType: number, progressSubType: string): Promise<any> {
    let query = '';
    let params = [parseInt(progressSubType)];
    
    switch (progressType) {
      case 1: // PC
        query = `SELECT * FROM master_pc WHERE pc_code = ? AND pc_code != 0`;
        break;
      case 2: // District
        query = `SELECT * FROM master_district WHERE district_code = ? AND district_code != 0`;
        break;
      case 3: // Zone
        query = `SELECT * FROM master_region WHERE region_code = ? AND region_code != 0`;
        break;
      case 4: // AC
        query = `SELECT * FROM master_ac WHERE ac_code = ? AND ac_code != 0`;
        break;
      default:
        throw new Error('Invalid progress type');
    }
    
    const results = await executeAnalyticsQuery<any>(query, params);
    const record = results[0] || null;
    
    // Apply rounding to all numeric values in the record
    if (record) {
      return this.roundObjectValues(record);
    }
    
    return null;
  }

  /**
   * Get caste demographics
   */
  async getCasteDemographics(filters: IBasicDemographicsFilters): Promise<ICasteDemographicsRecord[]> {
    let whereConditions = ['master_ac.ac_code != 0', 'master_ac.valid_underqc_achived > 0'];
    const params: any[] = [];
    
    // Add caste filter - removed psu_caste_met parameter
    
    // Add drill-down filter for specific record
    if (filters.progress_sub_type) {
      whereConditions.push('master_ac.ac_code = ?');
      params.push(parseInt(filters.progress_sub_type));
    }
    
    // Add search filters - psu_code can be either code or name
    if (filters.psu_code) {
      whereConditions.push('(master_ac.ac_code = ? OR master_ac.ac_name LIKE ?)');
      params.push(filters.psu_code, `%${filters.psu_code}%`);
    }
    
    if (filters.psu_name) {
      whereConditions.push('master_ac.ac_name LIKE ?');
      params.push(`%${filters.psu_name}%`);
    }
    
    const query = `
      SELECT DISTINCT
        master_ac.ac_code,
        master_ac.ac_name,
        master_ac.pc_code,
        master_ac.pc_name,
        master_ac.district_code,
        master_ac.district_name,
        master_ac.region_code,
        master_ac.region_name,
        master_ac.sample_target,
        master_ac.valid_underqc_achived
      FROM master_ac 
      LEFT JOIN master_ac_caste ON master_ac.ac_code = master_ac_caste.ac_code
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY master_ac.ac_code ASC
    `;
    
    const results = await executeAnalyticsQuery<any>(query, params);
    
    // Get caste data for each AC
    const recordsWithCasteData = await Promise.all(
      results.map(async (row) => {
        const casteQuery = `
          SELECT 
            caste_name,
            caste as population_percentage,
            achievement_percentage,
            difference,
            minsample,
            achievement_count,
            rank
          FROM master_ac_caste 
          WHERE ac_code = ?
          ORDER BY rank ASC
        `;
        
        const casteData = await executeAnalyticsQuery<any>(casteQuery, [row.ac_code]);
        
        return {
          ac_code: row.ac_code,
          ac_name: row.ac_name,
          pc_code: row.pc_code,
          pc_name: row.pc_name,
          district_code: row.district_code,
          district_name: row.district_name,
          region_code: row.region_code,
          region_name: row.region_name,
          sample_target: this.roundValue(row.sample_target),
          valid_underqc_achived: this.roundValue(row.valid_underqc_achived),
          caste_data: casteData.map(caste => this.roundObjectValues({
            caste_name: caste.caste_name,
            population_percentage: caste.population_percentage,
            achievement_percentage: caste.achievement_percentage,
            difference: caste.difference,
            minsample: caste.minsample,
            achievement_count: caste.achievement_count,
            rank: caste.rank
          }))
        };
      })
    );
    
    return recordsWithCasteData;
  }
}
