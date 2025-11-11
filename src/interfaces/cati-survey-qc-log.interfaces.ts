/**
 * Interface for CATI Survey QC Log
 */
export interface ICatiSurveyQcLog {
  id?: number;
  survey_id: number;
  qc_teleform_user_id: number;
  qc_data: any; // JSON data
  save_type: number; // 1=onChange/onClick auto-save, 2=Submit button click
  created_at?: Date;
}

/**
 * Interface for creating QC log entry
 */
export interface ICatiSurveyQcLogRequest {
  survey_id: number;
  qc_teleform_user_id: number;
  qc_data: any;
  save_type: number;
}

/**
 * Interface for QC log repository operations
 */
export interface ICatiSurveyQcLogRepository {
  createQcLog(request: ICatiSurveyQcLogRequest): Promise<ICatiSurveyQcLog>;
  getQcLogsBySurveyId(surveyId: number): Promise<ICatiSurveyQcLog[]>;
  getQcLogsByUserId(userId: number, limit?: number): Promise<ICatiSurveyQcLog[]>;
}

/**
 * QC Save type constants
 */
export enum QcSaveType {
  AUTO_SAVE = 1,      // onChange/onClick auto-save
  SUBMIT = 2          // Submit button click
}

