/**
 * Basic Demographics API Interfaces
 * Based on basic_demographic.md documentation
 */

// Core filter parameters
export interface IBasicDemographicsFilters {
  progress_type?: number; // 1=PC, 2=District, 3=Zone, 4=AC (default: 4)
  progress_sub_type?: string; // For drill-down navigation
  psu_code?: string; // Search by specific code or name (AC/PC/District/Zone)
  psu_name?: string; // Search by name
  progress_sub_type_label?: string; // Auto-generated label
  progress_page?: string; // Auto-generated page identifier
  
  // Demographic filter parameters
  gender_met?: number; // 1=Low Female Coverage
  locality_met?: number; // 1=Low Urban Coverage
  religion_met?: number; // 1=Low Muslim Coverage
  social_category_met?: number; // 1=Low G+O+E, 2=Low SC, 3=Low ST
  age_met?: number; // 1=Low 18-24, 2=Low 25-34, 3=Low 35-50, 4=Low 50+
  psu_caste_met?: number; // PSU caste meeting criteria
  
}

// Demographic data structure
export interface IDemographicData {
  // Gender demographics
  male: number;
  female: number;
  male_achievement: number;
  female_achievement: number;
  male_difference: number;
  female_difference: number;
  
  // Age demographics
  age_18_24: number;
  age_25_34: number;
  age_35_50: number;
  age_50_above: number;
  age_18_24_achievement: number;
  age_25_34_achievement: number;
  age_35_50_achievement: number;
  age_50_above_achievement: number;
  age_18_24_difference: number;
  age_25_34_difference: number;
  age_35_50_difference: number;
  age_50_above_difference: number;
  
  // Locality demographics
  urban: number;
  rural: number;
  urban_achievement: number;
  rural_achievement: number;
  urban_difference: number;
  rural_difference: number;
  
  // Religion demographics
  hindu: number;
  muslim: number;
  sikh: number;
  christian: number;
  religion_others: number;
  hindu_achievement: number;
  muslim_achievement: number;
  sikh_achievement: number;
  christian_achievement: number;
  religion_others_achievement: number;
  hindu_difference: number;
  muslim_difference: number;
  sikh_difference: number;
  christian_difference: number;
  religion_others_difference: number;
  
  // Social category demographics
  general: number;
  obc: number;
  sc: number;
  st: number;
  general_achievement: number;
  obc_achievement: number;
  sc_achievement: number;
  st_achievement: number;
  general_difference: number;
  obc_difference: number;
  sc_difference: number;
  st_difference: number;
  general_obc_achievement: number; // Combined G+O+E achievement
  general_obc_difference: number; // Combined G+O+E
}

// AC level record
export interface IACDemographicsRecord {
  ac_code: number;
  ac_name: string;
  pc_code: number;
  pc_name: string;
  district_code: number;
  district_name: string;
  region_code: number;
  region_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  demographics: IDemographicData;
}

// PC level record
export interface IPCDemographicsRecord {
  pc_code: number;
  pc_name: string;
  district_code: number;
  district_name: string;
  region_code: number;
  region_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  demographics: IDemographicData;
}

// District level record
export interface IDistrictDemographicsRecord {
  district_code: number;
  district_name: string;
  region_code: number;
  region_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  demographics: IDemographicData;
}

// Zone level record
export interface IZoneDemographicsRecord {
  region_code: number;
  region_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  demographics: IDemographicData;
}

// Caste data structure
export interface ICasteData {
  caste_name: string;
  population_percentage: number;
  achievement_percentage: number;
  difference: number;
  minsample: number;
  achievement_count: number;
  rank: number;
}

// Caste record with caste data
export interface ICasteDemographicsRecord {
  ac_code: number;
  ac_name: string;
  pc_code: number;
  pc_name: string;
  district_code: number;
  district_name: string;
  region_code: number;
  region_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  caste_data: ICasteData[];
}

// Main dashboard demographic charts
export interface IDemographicCharts {
  gender_coverage: {
    male: number;
    female: number;
    male_achievement: number;
    female_achievement: number;
    male_difference: number;
    female_difference: number;
  };
  locality_coverage: {
    urban: number;
    rural: number;
    urban_achievement: number;
    rural_achievement: number;
    urban_difference: number;
    rural_difference: number;
  };
  social_category_coverage: {
    general: number;
    obc: number;
    sc: number;
    st: number;
    general_achievement: number;
    obc_achievement: number;
    sc_achievement: number;
    st_achievement: number;
    general_obc_achievement: number;
  };
  age_coverage: {
    age_18_24: number;
    age_25_34: number;
    age_35_50: number;
    age_50_above: number;
    age_18_24_achievement: number;
    age_25_34_achievement: number;
    age_35_50_achievement: number;
    age_50_above_achievement: number;
    age_18_24_difference: number;
    age_25_34_difference: number;
    age_35_50_difference: number;
    age_50_above_difference: number;
  };
  religion_coverage: {
    hindu: number;
    muslim: number;
    sikh: number;
    christian: number;
    other: number;
    hindu_achievement: number;
    muslim_achievement: number;
    sikh_achievement: number;
    christian_achievement: number;
    other_achievement: number;
  };
}

// Navigation tiles for main dashboard
export interface INavigationTiles {
  total_ac_count: number;
  total_pc_count: number;
  total_district_count: number;
  total_zone_count: number;
}

// Main dashboard response
export interface IMainDashboardResponse {
  view_type: 'main_dashboard';
  demographic_charts: IDemographicCharts;
  navigation_tiles: INavigationTiles;
}

// Progress response (AC/PC/District/Zone level)
export interface IProgressResponse {
  view_type: 'ac_progress' | 'pc_progress' | 'district_progress' | 'zone_progress' | 'ac_progress_filtered' | 'pc_progress_filtered' | 'district_progress_filtered' | 'zone_progress_filtered';
  progress_type: number;
  progress_page: string;
  filter_applied?: string;
  filter_description?: string;
  data_provider: IACDemographicsRecord[] | IPCDemographicsRecord[] | IDistrictDemographicsRecord[] | IZoneDemographicsRecord[];
  sub_model?: IACDemographicsRecord | IPCDemographicsRecord | IDistrictDemographicsRecord | IZoneDemographicsRecord;
}

// Caste response
export interface ICasteResponse {
  view_type: 'caste_progress';
  progress_type: number;
  progress_page: string;
  caste_filter: string;
  data_provider: ICasteDemographicsRecord[];
}

// Main response union type
export type IBasicDemographicsResponse = IMainDashboardResponse | IProgressResponse | ICasteResponse;

// Survey configuration
export interface ISurveyConfig {
  totalAcSample: number;
  totalPsSample: number;
  totalSample: number;
  userAccessUrl: string;
  socialcategorySC: string;
  socialcategoryST: string;
  socialcategoryGeneralOBC: string;
  socialcategoryGeneral: string;
  socialcategoryOBC: string;
}

// Social category options
export interface ISocialCategoryOption {
  label: string;
  coverage_column: string;
  demo_columns: string;
}

// Religion options
export interface IReligionOption {
  label: string;
  coverage_column: string;
  demo_columns: string;
}
