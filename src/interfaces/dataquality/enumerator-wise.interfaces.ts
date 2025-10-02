export interface IEnumeratorWiseFilters {
  user_id?: string;
  interview_date?: string;
  device_id?: string;
  progress_phase?: number;
  tele_qc_id?: string;
}

export interface IQcUser {
  qc_id: number;
  name: string;
  qcnameandid: string;
}

export interface IEnumeratorWiseRecord {
  id: number;
  user_id: number;
  interview_date: string;
  device_id: string;
  interviewerids: string;
  total_interview: number;
  total_interview_without_phone: number;
  valid_interview: number;
  invalid_interview: number;
  reject_interview: number;
  reject_interview_system: number;
  underqc_interview: number;
  progress_phase: number;
  progressphase: string;
  teleqcstatus: string;
  audioqcstatus: string;
  qcuser: IQcUser;
}

export interface IPagination {
  page: number;
  pageSize: number | false;
  totalCount: number;
  pageCount: number;
}

export interface IEnumeratorWiseResponse {
  data: IEnumeratorWiseRecord[];
  pagination: IPagination;
}

export interface IEnumeratorWiseRepository {
  getEnumeratorWiseReport(filters: IEnumeratorWiseFilters): Promise<IEnumeratorWiseResponse>;
}

export interface IEnumeratorWiseService {
  getEnumeratorWiseReport(filters: IEnumeratorWiseFilters): Promise<IEnumeratorWiseResponse>;
}
