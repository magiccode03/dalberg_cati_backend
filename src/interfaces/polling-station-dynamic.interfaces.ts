/**
 * Master Polling Station Dynamic Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for polling station dynamic functionality
 */

// Core data interfaces
export interface IMasterPollingStationDynamic {
  id: number;
  pc_code?: number;
  ac_lot?: string;
  week_no?: number;
  lot_no?: number;
  ac_code?: number;
  polling_station_no?: string;
  polling_station_name?: string;
  gps_lng?: number;
  gps_lat?: number;
  gps?: string;
  polling_station_name_l2?: string;
  polling_station_name_l3?: string;
  polling_station_location?: string;
  booth_no?: number;
  ps_no_location?: string;
  valid_interview?: number;
  valid_interview_limit?: number;
  gps_qc_required?: boolean;
  booster?: boolean;
  created_at?: string;
  updated_at?: string;
}

// Enhanced response interface with computed fields
export interface IMasterPollingStationDynamicResponse extends IMasterPollingStationDynamic {
  polling_station_full_name?: string;
  ps_name_and_code?: string;
}

// Search/Filter interfaces
export interface IMasterPollingStationDynamicSearchFilters {
  ac_code?: number;
  lot_no?: number;
  ac_lot?: string;
  polling_station_no?: string;
  polling_station_name?: string;
  polling_station_name_l2?: string;
  polling_station_location?: string;
  booth_no?: number;
  ps_no_location?: string;
  valid_interview?: number;
  valid_interview_limit?: number;
  gps?: string;
  week_no?: number;
  pc_code?: number;
  gps_qc_required?: boolean;
  booster?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Pagination interface
export interface IPaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// List response interface
export interface IMasterPollingStationDynamicListResponse {
  data: IMasterPollingStationDynamicResponse[];
  pagination: IPaginationInfo;
  filters: IMasterPollingStationDynamicSearchFilters;
}

// Create/Update interfaces
export interface ICreateMasterPollingStationDynamic {
  pc_code?: number;
  ac_lot?: string;
  week_no?: number;
  lot_no?: number;
  ac_code?: number;
  polling_station_no?: string;
  polling_station_name?: string;
  gps_lng?: number;
  gps_lat?: number;
  gps?: string;
  polling_station_name_l2?: string;
  polling_station_name_l3?: string;
  polling_station_location?: string;
  booth_no?: number;
  ps_no_location?: string;
  valid_interview?: number;
  valid_interview_limit?: number;
  gps_qc_required?: boolean;
  booster?: boolean;
}

export interface IUpdateMasterPollingStationDynamic {
  pc_code?: number;
  ac_lot?: string;
  week_no?: number;
  lot_no?: number;
  ac_code?: number;
  polling_station_no?: string;
  polling_station_name?: string;
  gps_lng?: number;
  gps_lat?: number;
  gps?: string;
  polling_station_name_l2?: string;
  polling_station_name_l3?: string;
  polling_station_location?: string;
  booth_no?: number;
  ps_no_location?: string;
  valid_interview?: number;
  valid_interview_limit?: number;
  gps_qc_required?: boolean;
  booster?: boolean;
}

// Bulk operations interfaces
export interface IBulkUpdateMasterPollingStationDynamic {
  ids: number[];
  updateData: IUpdateMasterPollingStationDynamic;
}

export interface IBulkDeleteMasterPollingStationDynamic {
  ids: number[];
}

// Special operation interfaces
export interface ICalculateValidInterview {
  ac_code?: number;
  lot_no?: number;
}

export interface IDownloadPSList {
  ac_code?: number;
  lot_no?: number;
  format?: 'csv' | 'excel';
}

export interface IUploadPSList {
  file_path: string;
  skip_duplicates?: boolean;
  validate_gps?: boolean;
  uploaded_by?: number | null;
}

// Service interfaces
export interface IMasterPollingStationDynamicService {
  // CRUD operations
  findAll(filters: IMasterPollingStationDynamicSearchFilters): Promise<IMasterPollingStationDynamicListResponse>;
  findById(id: number): Promise<IMasterPollingStationDynamicResponse | null>;
  create(data: ICreateMasterPollingStationDynamic): Promise<IMasterPollingStationDynamicResponse>;
  update(id: number, data: IUpdateMasterPollingStationDynamic): Promise<IMasterPollingStationDynamicResponse>;
  delete(id: number): Promise<boolean>;
  
  // Bulk operations
  bulkUpdate(data: IBulkUpdateMasterPollingStationDynamic): Promise<{ updated: number; failed: number }>;
  bulkDelete(data: IBulkDeleteMasterPollingStationDynamic): Promise<{ deleted: number; failed: number }>;
  
  // Special operations
  calculateValidInterview(filters: ICalculateValidInterview): Promise<{ updated: number; message: string }>;
  downloadPSList(filters: IDownloadPSList): Promise<{ file_path: string; count: number }>;
  uploadPSList(data: IUploadPSList): Promise<{ imported: number; skipped: number; errors: string[] }>;
  
  // Utility methods
  getPollingStationFullName(record: IMasterPollingStationDynamic): string;
  getPSNameAndCode(record: IMasterPollingStationDynamic): string;
  validateGPS(gps: string): boolean;
}

// Repository interfaces
export interface IMasterPollingStationDynamicRepository {
  // CRUD operations
  findAll(filters: IMasterPollingStationDynamicSearchFilters): Promise<{
    data: IMasterPollingStationDynamic[];
    total: number;
  }>;
  findById(id: number): Promise<IMasterPollingStationDynamic | null>;
  create(data: ICreateMasterPollingStationDynamic): Promise<IMasterPollingStationDynamic>;
  update(id: number, data: IUpdateMasterPollingStationDynamic): Promise<IMasterPollingStationDynamic>;
  delete(id: number): Promise<boolean>;
  
  // Bulk operations
  bulkUpdate(ids: number[], data: IUpdateMasterPollingStationDynamic): Promise<number>;
  bulkDelete(ids: number[]): Promise<number>;
  
  // Special operations
  calculateValidInterview(filters: ICalculateValidInterview): Promise<number>;
  getPollingStationsForDownload(filters: IDownloadPSList): Promise<IMasterPollingStationDynamic[]>;
  bulkInsert(data: ICreateMasterPollingStationDynamic[]): Promise<{ inserted: number; skipped: number }>;
  // Upload helpers
  insertUploadFile(fileName: string, fileType?: string, uploadedBy?: number | null, fileSize?: number | null, rowCount?: number | null): Promise<number>;
  updateUploadFileStatus(fileId: number, status: number, rowCount?: number | null, fileSize?: number | null): Promise<void>;
  insertUploadFileLog(fileId: number, loggerObj: any, logStatus?: number): Promise<number>;
  processUploadRows(fileId: number, rows: any[]): Promise<{ inserted: number; updated: number; skipped: number; errors: string[] }>;
  
  // Utility methods
  exists(id: number): Promise<boolean>;
  count(filters: IMasterPollingStationDynamicSearchFilters): Promise<number>;
}

// Database result interfaces
export interface IMasterPollingStationDynamicDBResult {
  id: number;
  pc_code?: number;
  ac_lot?: string;
  week_no?: number;
  lot_no?: number;
  ac_code?: number;
  polling_station_no?: string;
  polling_station_name?: string;
  gps_lng?: number;
  gps_lat?: number;
  gps?: string;
  polling_station_name_l2?: string;
  polling_station_name_l3?: string;
  polling_station_location?: string;
  booth_no?: number;
  ps_no_location?: string;
  valid_interview?: number;
  valid_interview_limit?: number;
  gps_qc_required?: boolean;
  booster?: boolean;
  created_at?: string;
  updated_at?: string;
}

// Statistics interfaces
export interface IMasterPollingStationDynamicStats {
  total_records: number;
  total_ac_codes: number;
  total_lot_numbers: number;
  records_with_gps: number;
  records_without_gps: number;
  records_with_valid_interview: number;
  records_without_valid_interview: number;
  gps_qc_required_count: number;
  booster_count: number;
}

// Export interfaces
export interface IExportOptions {
  format: 'csv' | 'excel';
  include_gps: boolean;
  include_computed_fields: boolean;
  filters?: IMasterPollingStationDynamicSearchFilters;
}

export interface IExportResult {
  file_path: string;
  file_size: number;
  record_count: number;
  format: string;
  created_at: string;
}
