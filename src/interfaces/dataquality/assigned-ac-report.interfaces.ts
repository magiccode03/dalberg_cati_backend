export interface IAssignedAcReportFilters {
  // No filters needed as per MD file - only active QC users from agency
  _?: any; // Placeholder for validation middleware
}

export interface IAcAssignment {
  ac_code: number;
  ac_name: string;
  interviewer_id: number;
}

export interface IQcUser {
  qc_id: number;
  name: string;
  mobile_number: string;
  audio: number;
  tele: number;
  gps: number;
  clientaudiocheck: number;
  status: number;
  agency_id: number;
}

export interface IAssignedAcReportRecord {
  qc_id: number;
  qc_user_name: string;
  mobile_number: string;
  audio: number;
  tele: number;
  gps: number;
  clientaudiocheck: number;
  status: number;
  agency_id: number;
  assignments: IAcAssignment[];
}

export interface IAssignedAcReportResponse {
  data: IAssignedAcReportRecord[];
}

export interface IAssignedAcReportRepository {
  getAssignedAcReport(filters: IAssignedAcReportFilters): Promise<IAssignedAcReportResponse>;
}

export interface IAssignedAcReportService {
  getAssignedAcReport(filters: IAssignedAcReportFilters): Promise<IAssignedAcReportResponse>;
}
