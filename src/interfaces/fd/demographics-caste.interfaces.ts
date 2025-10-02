/**
 * Demographics Caste API Interfaces
 * Provides detailed caste-wise demographic analysis across different administrative levels
 */

// Core caste data structure
export interface CasteData {
  rank: number;
  caste_name: string;
  castecode: string;
  caste: number; // Population percentage
  minsample: number;
  achievement_count: number;
  achievement: number; // Achievement percentage
  difference: number;
  status: 'met' | 'not_met';
  color_class: 'bg-castesuccess' | 'bg-castedanger';
}

// Detailed caste data for drill-down views
export interface DetailedCasteData extends CasteData {
  coverage_gap?: number;
  coverage_surplus?: number;
}

// Aggregated caste data for "Others" category
export interface AggregatedCasteData {
  caste_name: string;
  castecode: string;
  population_percentage: number;
  achievement_percentage: number;
}

// AC level caste response
export interface ACCasteData {
  ac_code: number;
  ac_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  completion_rate: string;
  castes: CasteData[];
}

// PC level caste response
export interface PCCasteData {
  pc_code: number;
  pc_name: string;
  district_code?: number;
  district_name?: string;
  sample_target: number;
  valid_underqc_achived: number;
  completion_rate: string;
  castes: CasteData[];
}

// District level caste response
export interface DistrictCasteData {
  district_code: number;
  district_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  completion_rate: string;
  castes: CasteData[];
}

// Zone/Region level caste response
export interface ZoneCasteData {
  region_code: number;
  region_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  completion_rate: string;
  castes: CasteData[];
}

// Navigation tiles for main dashboard
export interface NavigationTile {
  type: 'ac' | 'pc' | 'district' | 'zone';
  label: string;
  count: number;
  progress_type: number;
  active: boolean;
}

// Search filters applied
export interface SearchFilters {
  psu_code?: number;
  psu_name?: string;
  psu_caste_met?: number;
}

// Filter information
export interface FilterInfo {
  psu_caste_met: number;
  filter_label: string;
}

// Main caste dashboard response
export interface CasteDashboardResponse {
  navigation_tiles: NavigationTile[];
}

// Caste table response (AC/PC/District/Zone level)
export interface CasteTableResponse {
  progress_type: number;
  progress_page: 'ac' | 'pc' | 'district' | 'zone';
  total_records: number;
  search_filters: SearchFilters;
  data_list: (ACCasteData | PCCasteData | DistrictCasteData | ZoneCasteData)[];
  export_url: string;
}

// Filtered caste response
export interface FilteredCasteResponse extends CasteTableResponse {
  filter_applied: FilterInfo;
  message: string;
}

// Query parameters interface
export interface CasteQueryParams {
  progress_type?: number; // 1=PC, 2=District, 3=Zone, 4=AC (default)
  psu_code?: number; // Search by specific code
  psu_name?: string; // Search by name
  psu_caste_met?: number; // 1=First Caste Not Met, 2=Second Caste Not Met, 3=Third Caste Not Met
  progress_page?: string; // Auto-generated page identifier
}

// Database result interfaces
export interface ACCasteRecord {
  ac_code: number;
  ac_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  [key: string]: any;
}

export interface PCCasteRecord {
  pc_code: number;
  pc_name: string;
  district_code?: number;
  district_name?: string;
  sample_target: number;
  valid_underqc_achived: number;
  [key: string]: any;
}

export interface DistrictCasteRecord {
  district_code: number;
  district_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  [key: string]: any;
}

export interface ZoneCasteRecord {
  region_code: number;
  region_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  [key: string]: any;
}

// Caste table records from database
export interface ACCasteTableRecord {
  id: number;
  ac_code: number;
  caste_name: string;
  castecode: string;
  caste: number;
  rank: number;
  minsample: number;
  achievement_count: number;
  achievement: number;
  difference: number;
}

export interface PCCasteTableRecord {
  id: number;
  pc_code: number;
  caste_name: string;
  castecode: string;
  caste: number;
  rank: number;
  minsample: number;
  achievement_count: number;
  achievement: number;
  difference: number;
}

export interface DistrictCasteTableRecord {
  id: number;
  district_code: number;
  caste_name: string;
  castecode: string;
  caste: number;
  rank: number;
  minsample: number;
  achievement_count: number;
  achievement: number;
  difference: number;
}

export interface RegionCasteTableRecord {
  id: number;
  region_code: number;
  caste_name: string;
  castecode: string;
  caste: number;
  rank: number;
  minsample: number;
  achievement_count: number;
  achievement: number;
  difference: number;
}

// Caste mapping structure for view rendering
export interface CasteMapping {
  label: string;
  code: string;
  minsample: number;
  universal_per: number;
  achievement: number;
  difference: number;
  achievement_count: number;
}

// Caste slot configuration by level
export interface CasteSlotConfig {
  ac: number; // 4 slots (3 individual + 1 others)
  pc: number; // 6 slots (5 individual + 1 others)
  district: number; // 6 slots (5 individual + 1 others)
  zone: number; // 8 slots (7 individual + 1 others)
}

// Repository method return types
export interface CasteRepositoryResponse<T> {
  data: T[];
  total_count: number;
}

export interface CasteCountsResponse {
  total_ac_count: number;
  total_pc_count: number;
  total_district_count: number;
  total_zone_count: number;
}

// Service method return types
export type CasteServiceResponse = 
  | CasteDashboardResponse 
  | CasteTableResponse 
  | FilteredCasteResponse;

// Export utility types
export interface ExportParams extends CasteQueryParams {
  format?: 'csv' | 'excel';
}

// Error response interface
export interface CasteErrorResponse {
  success: false;
  message: string;
  error_code?: string;
  details?: any;
}

// Success response wrapper
export interface CasteSuccessResponse<T = any> {
  success: true;
  data: T;
  message: string;
  timestamp: string;
}

// Union type for all possible responses
export type CasteAPIResponse<T = any> = CasteSuccessResponse<T> | CasteErrorResponse;
