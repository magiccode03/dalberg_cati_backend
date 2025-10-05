/**
 * Master Polling Station Interfaces
 * Complete interface definitions for Master Polling Station management
 */

export interface IMasterPollingStation {
  id: number;
  pc_code: number;
  ac_code: number;
  polling_station_no: string;
  polling_station_name: string; 
  polling_station_name_l2: string;
  gps_lng: number;
  gps_lat: number;
  gps: string;
  ac_name?: string;
  district_name?: string;
  zone_name?: string;
  pc_name?: string;
  agency_name?: string;
}

export interface IMasterPollingStationSearch {
  id?: number;
  ac_code?: number;
  polling_station_no?: string;
  polling_station_name?: string;
  district_name?: string;
  zone_name?: string;
  pc_name?: string;
  agency_id?: number;
  page?: number;
  limit?: number;
}

export interface IMasterPollingStationFilter {
  ac_codes: Array<{ac_code: number, ac_name: string}>;
  polling_station_nos: string[];
  district_names: string[];
  zone_names: string[];
  pc_names: string[];
}

export interface IMasterPollingStationList {
  polling_stations: IMasterPollingStation[];
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface IMasterPollingStationRepository {
  getMasterPollingStationList(searchParams: IMasterPollingStationSearch): Promise<IMasterPollingStationList>;
  getMasterPollingStationById(id: number): Promise<IMasterPollingStation | null>;
  getMasterPollingStationFilters(): Promise<IMasterPollingStationFilter>;
  getMasterPollingStationByACCode(ac_code: number): Promise<IMasterPollingStation[]>;
  getMasterPollingStationByName(polling_station_name: string): Promise<IMasterPollingStation[]>;
  getMasterPollingStationByNo(polling_station_no: string): Promise<IMasterPollingStation[]>;
  getMasterPollingStationSearch(searchParams: { ac_code?: number, polling_station_no?: string, polling_station_name?: string, page: number, limit: number }): Promise<IMasterPollingStationList>;
  updateMasterPollingStation(id: number, updateData: any): Promise<boolean>;
}

export interface IMasterPollingStationService {
  getMasterPollingStationList(searchParams: IMasterPollingStationSearch): Promise<IMasterPollingStationList>;
  getMasterPollingStationById(id: number): Promise<IMasterPollingStation | null>;
  getMasterPollingStationFilters(): Promise<IMasterPollingStationFilter>;
  getMasterPollingStationByACCode(ac_code: number): Promise<IMasterPollingStation[]>;
  getMasterPollingStationByName(polling_station_name: string): Promise<IMasterPollingStation[]>;
  getMasterPollingStationByNo(polling_station_no: string): Promise<IMasterPollingStation[]>;
  getMasterPollingStationSearch(searchParams: { ac_code?: number, polling_station_no?: string, polling_station_name?: string, page: number, limit: number }): Promise<IMasterPollingStationList>;
  updateMasterPollingStation(id: number, updateData: any): Promise<boolean>;
}
