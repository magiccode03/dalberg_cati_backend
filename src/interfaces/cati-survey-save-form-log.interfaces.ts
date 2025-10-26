/**
 * Interface for CATI Survey Save Form Log
 */
export interface ICatiSurveySaveFormLog {
  id?: number;
  survey_id: number;
  teleform_user_id: number;
  form_data: any; // JSON data
  save_type: number; // 1=Draft, 2=Complete, 3=Update
  created_at?: Date;
}

/**
 * Interface for creating form log entry
 */
export interface ICatiSurveySaveFormLogRequest {
  survey_id: number;
  teleform_user_id: number;
  form_data: any;
  save_type: number;
}

/**
 * Interface for form log repository operations
 */
export interface ICatiSurveySaveFormLogRepository {
  createFormLog(request: ICatiSurveySaveFormLogRequest): Promise<ICatiSurveySaveFormLog>;
  getFormLogsBySurveyId(surveyId: number): Promise<ICatiSurveySaveFormLog[]>;
  getFormLogsByUserId(userId: number, limit?: number): Promise<ICatiSurveySaveFormLog[]>;
}

/**
 * Save type constants
 */
export enum SaveType {
  DRAFT = 1,
  COMPLETE = 2,
  UPDATE = 3
}
