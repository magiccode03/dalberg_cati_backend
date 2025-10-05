/**
 * Master AC Index Interfaces - Simplified Version
 * Only 6 fields as requested: ac_code, ac_name, agency_id, agency_name, total_interview, valid_interview
 */

export interface IMasterACIndex {
  ac_code: number;
  ac_name: string;
  agency_id?: number;
  agency_name?: string;
  total_interview: number;
  valid_interview: number;
}

export interface IMasterACIndexSearch {
  ac_code?: number;
  ac_name?: string;
  agency_id?: number;
  page?: number;
  limit?: number;
}

export interface IMasterACIndexList {
  master_acs: IMasterACIndex[];
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  filters?: IMasterACIndexFilters; // Optional filters for search API
}

export interface IMasterACIndexFilters {
  agencies: Array<{id: number, agency_name: string}>;
  ac_codes: Array<{ac_code: number, ac_name: string, display_name: string}>;
}

// Interview Status Constants (matching PHP system)
export const INTERVIEW_STATUS = {
  VALID: 10,           // Valid Interview
  RECEIVED: 30,        // Just Received (GPS Check Pending)
  UNDER_QC: 40,        // Under QC (Tele/Audio)
  GPS_PASS: 50,        // GPS Passed (Tele/Audio Pending)
  QC_COMPLETED: 60,    // QC Completed
  UNDER_REQC: 70,      // Under Re-QC
  REQC_COMPLETED: 80   // Re-QC Completed
} as const;

// Valid interview status codes (matching PHP getSampleachived logic)
export const VALID_INTERVIEW_STATUSES = [10, 30, 40, 50, 60, 70, 80] as const;

export interface IMasterACIndexRepository {
  getMasterACIndexList(searchParams: IMasterACIndexSearch): Promise<IMasterACIndexList>;
  getMasterACIndexFilters(): Promise<IMasterACIndexFilters>;
  getMasterACIndexSearch(searchParams: { agency_id?: number, ac_code?: number, page: number, limit: number }): Promise<IMasterACIndexList>;
  getMasterACForUpdate(ac_code: number): Promise<IMasterACIndex | null>;
  updateMasterAC(ac_code: number, agency_id: number): Promise<boolean>;
  updateMasterACIndexAgency(ac_code: number, agency_id: number): Promise<boolean>;
}

export interface IMasterACIndexService {
  getMasterACIndexList(searchParams: IMasterACIndexSearch): Promise<IMasterACIndexList>;
  getMasterACIndexFilters(): Promise<IMasterACIndexFilters>;
  getMasterACIndexSearch(searchParams: { agency_id?: number, ac_code?: number, page: number, limit: number }): Promise<IMasterACIndexList>;
  getMasterACForUpdate(ac_code: number): Promise<IMasterACIndex | null>;
  updateMasterAC(ac_code: number, agency_id: number): Promise<boolean>;
  updateMasterACIndexAgency(ac_code: number, agency_id: number): Promise<boolean>;
}
