/**
 * Master AC System Interfaces
 * Complete interface definitions for Assembly Constituency management
 */

export interface IMasterAC {
  ac_code: number;
  ac_name: string;
  district_code: number;
  district_name: string;
  pc_code: number;
  pc_name: string;
  zone_code: number;
  zone_name: string;
  current_mla: string;
  agency_name?: string;
}

export interface IMasterACSearch {
  ac_code?: number;
  ac_name?: string;
  district_code?: number;
  district_name?: string;
  pc_code?: number;
  pc_name?: string;
  agency_id?: number;
  zone_code?: number;
  zone_name?: string;
  total_electorate?: number;
  male?: number;
  female?: number;
  rural?: number;
  urban?: number;
  sc?: number;
  st?: number;
  general_obc?: number;
  hindu?: number;
  muslim?: number;
  christian?: number;
  sikh?: number;
  buddhist?: number;
  jain?: number;
  religion_others?: number;
  religion_not_stated?: number;
  age_18_24?: number;
  age_25_34?: number;
  age_35_50?: number;
  age_50_above?: number;
  current_mla?: string;
  current_mp?: string;
  ac_target?: number;
}

export interface IMasterACFilter {
  ac_codes?: Array<{ac_code: number, ac_name: string}>;
  district_codes?: Array<{district_code: number, district_name: string}>;
  pc_codes?: Array<{pc_code: number, pc_name: string}>;
  agency_ids?: Array<{id: number, agency_name: string}>;
  zone_codes?: Array<{zone_code: number, zone_name: string}>;
}

export interface IMasterACList {
  acs: IMasterAC[];
  master_ac?: IMasterAC[]; // For search API compatibility
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface IMasterACStats {
  ac_code: number;
  ac_name: string;
  total_interviews: number;
  valid_interviews: number;
  rejected_interviews: number;
  under_qc_interviews: number;
  qc_completed_interviews: number;
  under_reqc_interviews: number;
  reqc_completed_interviews: number;
  sample_achieved: number;
  sample_achieved_percentage: number;
}

export interface IMasterACDemographics {
  ac_code: number;
  ac_name: string;
  total_electorate: number;
  male: number;
  female: number;
  rural: number;
  urban: number;
  sc: number;
  st: number;
  general_obc: number;
  hindu: number;
  muslim: number;
  christian: number;
  sikh: number;
  buddhist: number;
  jain: number;
  religion_others: number;
  age_18_24: number;
  age_25_34: number;
  age_35_50: number;
  age_50_above: number;
}

export interface IMasterACRepository {
  getMasterACList(search: IMasterACSearch, page: number, limit: number): Promise<IMasterACList>;
  getMasterACById(ac_code: number): Promise<IMasterAC | null>;
  getMasterACByName(ac_name: string): Promise<IMasterAC | null>;
  getMasterACFilters(): Promise<IMasterACFilter>;
  getMasterACStats(ac_code: number): Promise<IMasterACStats>;
  getMasterACDemographics(ac_code: number): Promise<IMasterACDemographics>;
  getMasterACByAgency(agency_id: number): Promise<IMasterAC[]>;
  getAgencyList(): Promise<Array<{id: number, agency_name: string}>>;
  getMasterACWithInterviewStats(search: IMasterACSearch, page: number, limit: number): Promise<IMasterACList>;
  getMasterACSearch(searchParams: { ac_code?: number, ac_name?: string, page: number, limit: number }): Promise<IMasterACList>;
}

export interface IMasterACService {
  getMasterACList(search: IMasterACSearch, page: number, limit: number): Promise<IMasterACList>;
  getMasterACById(ac_code: number): Promise<IMasterAC | null>;
  getMasterACByName(ac_name: string): Promise<IMasterAC | null>;
  getMasterACFilters(): Promise<IMasterACFilter>;
  getMasterACStats(ac_code: number): Promise<IMasterACStats>;
  getMasterACDemographics(ac_code: number): Promise<IMasterACDemographics>;
  getMasterACByAgency(agency_id: number): Promise<IMasterAC[]>;
  getAgencyList(): Promise<Array<{id: number, agency_name: string}>>;
  getMasterACWithInterviewStats(search: IMasterACSearch, page: number, limit: number): Promise<IMasterACList>;
  getMasterACSearch(searchParams: { ac_code?: number, ac_name?: string, page: number, limit: number }): Promise<IMasterACList>;
}
