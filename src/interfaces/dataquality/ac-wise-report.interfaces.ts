export interface IAcWiseReportFilters {
  // No filters needed as per user request
  _?: any; // Placeholder for validation middleware
}

export interface IAgency {
  id: number;
  agency_name: string;
}

export interface IAcWiseReportRecord {
  ac_code: number;
  ac_name: string;
  district_code: number;
  district_name: string;
  pc_code: number;
  pc_name: string;
  agency_id: number;
  agency: IAgency;
  acsample: number;
  QcCount: number;
  complete: number;
  achieved: number;
  reject: number;
  underqc: number;
  checker: string;
}

export interface IPagination {
  page: number;
  pageSize: number | false;
  totalCount: number;
  pageCount: number;
}

export interface IAcWiseReportResponse {
  data: IAcWiseReportRecord[];
  pagination: IPagination;
}

export interface IAcWiseReportRepository {
  getAcWiseReport(filters: IAcWiseReportFilters): Promise<IAcWiseReportResponse>;
}

export interface IAcWiseReportService {
  getAcWiseReport(filters: IAcWiseReportFilters): Promise<IAcWiseReportResponse>;
}
