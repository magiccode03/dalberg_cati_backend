/**
 * Dropdown Interfaces
 * Based on interview_log_related_api.md specifications
 */

// Generic dropdown response interface
export interface DropdownResponse<T = string> {
  status: string;
  data: Record<string, T>;
}

// Dropdown query parameters
export interface DropdownQueryParams {
  agency_id?: number;
  ac_code?: number;
}

// Agency dropdown response
export interface AgencyDropdownResponse extends DropdownResponse<string> {}

// AC list dropdown response  
export interface ACListDropdownResponse extends DropdownResponse<string> {}

// Polling station dropdown response
export interface PollingStationDropdownResponse extends DropdownResponse<string> {}

// User dropdown response
export interface UserDropdownResponse extends DropdownResponse<string> {}

// Interviewer dropdown response
export interface InterviewerDropdownResponse extends DropdownResponse<string> {}

// QC Agency dropdown response
export interface QCAgencyDropdownResponse extends DropdownResponse<string> {}

// QC User dropdown response
export interface QCUserDropdownResponse extends DropdownResponse<string> {}

// Database result interfaces
export interface AgencyDBResult {
  id: number;
  agency_name: string;
}

export interface ACDBResult {
  ac_code: number;
  ac_name: string;
}

export interface PollingStationDBResult {
  polling_station_no: number;
  polling_station_name: string;
}

export interface UserDBResult {
  user_id: string;
}

export interface InterviewerDBResult {
  interviewer_id: string;
}

export interface QCAgencyDBResult {
  id: number;
  agency_name: string;
  username: string | null;
}

export interface QCUserDBResult {
  qc_id: number;
  name: string;
}
