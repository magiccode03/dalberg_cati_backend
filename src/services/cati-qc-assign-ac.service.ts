import {
  ICatiQcAssignAcRequest,
  ICatiQcAssignAcResult,
  ICatiQcAssignAcService
} from '@/interfaces/cati-qc-assign-ac.interfaces';
import { CatiQcAssignAcRepository } from '@/repositories/cati-qc-assign-ac.repository';
import { logger } from '@/utils/logger';

export class CatiQcAssignAcService implements ICatiQcAssignAcService {
  private repository: CatiQcAssignAcRepository;

  constructor() {
    this.repository = new CatiQcAssignAcRepository();
  }

  /**
   * Assign AC to QC user
   */
  async assignAcToQc(assignData: ICatiQcAssignAcRequest): Promise<ICatiQcAssignAcResult> {
    logger.info('Assigning AC to QC user', { assignData });

    try {
      // Validate input
      if (!assignData.teleform_user_id || assignData.teleform_user_id <= 0) {
        return {
          success: false,
          message: 'Invalid teleform user ID',
          data: {
            teleform_user_id: assignData.teleform_user_id,
            ac_code: assignData.ac_code,
            assigned_count: 0,
            available_count: 0,
            qc_assign_date: ''
          }
        };
      }

      if (!assignData.ac_code || assignData.ac_code <= 0) {
        return {
          success: false,
          message: 'Invalid AC code',
          data: {
            teleform_user_id: assignData.teleform_user_id,
            ac_code: assignData.ac_code,
            assigned_count: 0,
            available_count: 0,
            qc_assign_date: ''
          }
        };
      }

      const result = await this.repository.assignAcToQc(assignData);

      logger.info('AC assignment completed', {
        success: result.success,
        assigned_count: result.data.assigned_count,
        available_count: result.data.available_count
      });

      return result;
    } catch (error) {
      logger.error('Error in CATI QC assign AC service', { assignData, error });
      throw error;
    }
  }
}

