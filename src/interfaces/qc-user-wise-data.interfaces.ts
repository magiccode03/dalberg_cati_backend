/**
 * Assigned AC details with QC statistics
 */
export interface IAssignedAc {
  ac_code: number;
  ac_name: string;
  audio_qc_total: number;
  audio_qc_completed: number;
  audio_qc_pass: number;
  audio_qc_fail: number;
  audio_qc_pending: number;
}

/**
 * QC User Wise Data item interface
 */
export interface IQcUserWiseDataItem {
  caller_name: string;
  qc_id: number;
  audio_qc_total: number;
  audio_qc_completed: number;
  audio_qc_pass: number;
  audio_qc_fail: number;
  audio_qc_pending: number;
  assigned_ac: IAssignedAc[];
}

/**
 * QC User Wise Data filters interface
 */
export interface IQcUserWiseDataFilters {
  qc_code?: number;
  ac_id?: number;
  qc_user_status?: number;
  date_from?: string;
  date_to?: string;
  audio_qc_assigned_date_from?: string;
  audio_qc_assigned_date_to?: string;
  audio_qc_complete_date_from?: string;
  audio_qc_complete_date_to?: string;
}

/**
 * QC User Wise Data repository interface
 */
export interface IQcUserWiseDataRepository {
  getQcUserWiseData(filters: IQcUserWiseDataFilters): Promise<IQcUserWiseDataItem[]>;
}

/**
 * QC User Wise Data service interface
 */
export interface IQcUserWiseDataService {
  getQcUserWiseData(filters: IQcUserWiseDataFilters): Promise<IQcUserWiseDataItem[]>;
}

