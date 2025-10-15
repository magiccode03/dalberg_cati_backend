/**
 * CATI QC User Statistics Interfaces
 */

/**
 * AC-wise statistics for a QC user
 */
export interface ICatiQcUserAcStatisticsItem {
  ac_code: number;
  ac_name: string;
  total_assigned: number;
  total_pass: number;    // qc_status = 1 AND consent = 1 AND thanks_future > 0 AND status = 2
  total_fail: number;    // qc_status = 2
  total_pending: number; // qc_status = 3
}

/**
 * Overall QC user statistics
 */
export interface ICatiQcUserStatistics {
  teleform_user_id: number;
  total_assigned: number;
  total_pass: number;
  total_fail: number;
  total_pending: number;
  ac_wise_statistics: ICatiQcUserAcStatisticsItem[];
}

/**
 * CATI QC User Statistics response
 */
export interface ICatiQcUserStatisticsResponse {
  success: boolean;
  data: ICatiQcUserStatistics;
  message: string;
  timestamp: string;
}

/**
 * CATI QC User Statistics repository interface
 */
export interface ICatiQcUserStatisticsRepository {
  getQcUserStatistics(teleformUserId: number): Promise<ICatiQcUserStatistics>;
}

/**
 * CATI QC User Statistics service interface
 */
export interface ICatiQcUserStatisticsService {
  getQcUserStatistics(teleformUserId: number): Promise<ICatiQcUserStatistics>;
}

