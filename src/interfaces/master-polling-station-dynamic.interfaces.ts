/**
 * Master Polling Station Dynamic Interfaces
 * 
 * This file defines TypeScript interfaces for the Master Polling Station Dynamic API
 * which provides polling station data with interview limits and search functionality.
 */

// Master Polling Station Dynamic entity for download (including id)
export interface IMasterPollingStationDynamic {
  id: number;
  ac_code: number;
  lot_no: number;
  ac_lot: string;
  polling_station_no: string;
  polling_station_name: string;
  polling_station_name_l2?: string | null;
  valid_interview?: number;
  valid_interview_limit: number;
  gps?: string;
  gps_lat?: string;
  gps_lng?: string;
  booster?: number;
  round_code: number;
  round_name: string;
}

export interface IMasterPollingStationDynamicLogs {
  id: number;
  log_id: number;
  file_id: number;
  log_status: number;
  logger: string;
  execute_start_at: string;
  execute_end_at: string;
  file_name: string;
  created_at: string;
  updated_at: string;
  uploaded_by: number | null;
  uploader_name: string | null;
}

// Search/Filter parameters for Master Polling Station Dynamic
export interface IMasterPollingStationDynamicSearch {
  polling_station_name?: string; // LIKE search
  polling_station_no?: string;   // LIKE search
  ac_code?: number;              // exact match filter
  page?: number;
  limit?: number;
}

export interface IMasterPollingStationDynamicLogsSearch {
  page?: number;
  limit?: number;
}

// Paginated list response
export interface IMasterPollingStationDynamicList {
  polling_stations: IMasterPollingStationDynamic[];
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface IMasterPollingStationDynamicListLogs {
  logs: IMasterPollingStationDynamicLogs[];
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

// Filter options for dropdowns
export interface IMasterPollingStationDynamicFilters {
  ac_codes: Array<{ ac_code: number, count: number }>;
}

export interface ICapiFileResponse {
  success: boolean;
  message: string;
  filePath?: string;
  downloadName?: string;
}

// Repository interface
export interface IMasterPollingStationDynamicRepository {
  getMasterPollingStationDynamicList(searchParams: IMasterPollingStationDynamicSearch): Promise<IMasterPollingStationDynamicList>;
  getMasterPollingStationDynamicFilters(): Promise<IMasterPollingStationDynamicFilters>;
  getMasterPollingStationDynamicSearch(searchParams: { polling_station_no?: string, polling_station_name?: string, ac_code?: number, page: number, limit: number }): Promise<IMasterPollingStationDynamicList>;
  getMasterPollingStationDynamicForUpdate(id: number): Promise<IMasterPollingStationDynamic & { id: number } | null>;
  updateMasterPollingStationDynamic(id: number, updateData: {
    polling_station_name?: string;
    polling_station_name_l2?: string;
    valid_interview_limit?: number;
  }): Promise<boolean>;
  getAllMasterPollingStationDynamicRecords(): Promise<IMasterPollingStationDynamic[]>;
  calculateValidInterview(): Promise<{ affectedRows: number }>;
  // Upload helpers (repository level)
  getDatabaseColumnNames(): Promise<string[]>;
  validateAndMapHeaders(csvHeaders: string[], dbColumns: string[]): { validColumns: string[], unmappedCsvColumns: string[], missingDbColumns: string[] };
  insertUploadFile(fileName: string, fileType?: string, uploadedBy?: number | null, fileSize?: number | null, rowCount?: number | null): Promise<number>;
  updateUploadFileStatus(fileId: number, status: number, rowCount?: number | null, fileSize?: number | null): Promise<void>;
  insertUploadFileLog(fileId: number, loggerObj: any, logStatus?: number, executeStartAt?: Date, executeEndAt?: Date): Promise<number>;
  processUploadRows(fileId: number, rows: any[], options?: { validColumns?: string[] }): Promise<{ inserted: number; updated: number; skipped: number; errors: string[]; logs: any[] }>;
}

// Service interface
export interface IMasterPollingStationDynamicService {
  getMasterPollingStationDynamicList(searchParams: IMasterPollingStationDynamicSearch): Promise<IMasterPollingStationDynamicList>;
  getMasterPollingStationDynamicFilters(): Promise<IMasterPollingStationDynamicFilters>;
  getMasterPollingStationDynamicSearch(searchParams: { polling_station_no?: string, polling_station_name?: string, ac_code?: number, page: number, limit: number }): Promise<IMasterPollingStationDynamicList>;
  getMasterPollingStationDynamicForUpdate(id: number): Promise<IMasterPollingStationDynamic & { id: number } | null>;
  updateMasterPollingStationDynamic(id: number, updateData: {
    polling_station_name?: string;
    polling_station_name_l2?: string;
    valid_interview_limit?: number;
  }): Promise<boolean>;
  getAllMasterPollingStationDynamicRecords(): Promise<IMasterPollingStationDynamic[]>;
  calculateValidInterview(): Promise<{ affectedRows: number; message: string }>;
  uploadPSList(data: { file_path: string; original_filename?: string; uploaded_by?: number | null }): Promise<{ imported: number; skipped: number; errors: string[] }>;
}

// Add upload helper signatures to repository interface
export interface IMasterPollingStationDynamicRepositoryUploadHelpers {
  getDatabaseColumnNames(): Promise<string[]>;
  validateAndMapHeaders(csvHeaders: string[], dbColumns: string[]): { validColumns: string[], unmappedCsvColumns: string[], missingDbColumns: string[] };
  insertUploadFile(fileName: string, fileType?: string, uploadedBy?: number | null, fileSize?: number | null, rowCount?: number | null): Promise<number>;
  updateUploadFileStatus(fileId: number, status: number, rowCount?: number | null, fileSize?: number | null): Promise<void>;
  insertUploadFileLog(fileId: number, loggerObj: any, logStatus?: number, executeStartAt?: Date, executeEndAt?: Date): Promise<number>;
  processUploadRows(fileId: number, rows: any[], options?: { validColumns?: string[] }): Promise<{ inserted: number; updated: number; skipped: number; errors: string[]; logs: any[] }>;
}
