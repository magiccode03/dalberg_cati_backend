/**
 * QC User Registration Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for QC user registration functionality
 */

import { 
  IQCUserRegistrationService,
  IQCUserRegistrationResponse,
  IQCUserFilters,
  IQCUserUpdate,
  IQCUserUpdateResult,
  IQCUser
} from '@/interfaces/dataquality/qc-user-registration.interfaces';
import { QCUserRegistrationRepository } from '@/repositories/dataquality/qc-user-registration.repository';
import { BaseService } from '../base.service';

export class QCUserRegistrationService extends BaseService implements IQCUserRegistrationService {
  private qcUserRegistrationRepository: QCUserRegistrationRepository;

  constructor() {
    super();
    this.qcUserRegistrationRepository = new QCUserRegistrationRepository();
  }

  async getQCUserRegistration(filters?: IQCUserFilters): Promise<IQCUserRegistrationResponse> {
    try {
      this.logInfo('QCUserRegistrationService: Getting QC user registration information');
      
      const qcUserRegistration = await this.qcUserRegistrationRepository.getQCUserRegistration(filters);
      
      this.logInfo('QCUserRegistrationService: QC user registration retrieved successfully', {
        totalUsers: qcUserRegistration.qc_users.length,
        activeUsers: qcUserRegistration.statistics.active_users,
        filtersApplied: filters
      });

      return qcUserRegistration;
    } catch (error) {
      this.handleServiceError(error, 'Error getting QC user registration information:');
    }
  }

  async getQCUserById(qcUserId: number): Promise<IQCUser | null> {
    try {
      this.logInfo('QCUserRegistrationService: Getting QC user by ID', { qcUserId });
      
      // Validate QC user ID
      if (!qcUserId || qcUserId <= 0) {
        this.logError('Invalid QC user ID provided', { qcUserId });
        return null;
      }

      const qcUser = await this.qcUserRegistrationRepository.getQCUserById(qcUserId);
      
      if (!qcUser) {
        this.logInfo('QCUserRegistrationService: QC user not found', { qcUserId });
        return null;
      }

      this.logInfo('QCUserRegistrationService: QC user retrieved successfully', { 
        qcUserId,
        qcId: qcUser.qc_id,
        name: qcUser.name
      });

      return qcUser;
    } catch (error) {
      this.handleServiceError(error, 'Error getting QC user by ID:');
      return null;
    }
  }

  async updateQCUser(qcUserId: number, updateData: IQCUserUpdate): Promise<IQCUserUpdateResult> {
    try {
      this.logInfo('QCUserRegistrationService: Updating QC user', { qcUserId, updateData });
      
      // Validate QC user ID
      if (!qcUserId || qcUserId <= 0) {
        return {
          success: false,
          message: 'Invalid QC user ID'
        };
      }

      // Validate required fields
      if (!updateData.qc_id || !updateData.name || !updateData.mobile_number || !updateData.status) {
        return {
          success: false,
          message: 'Missing required fields: qc_id, name, mobile_number, and status are required'
        };
      }

      // Validate status value
      if (![1, 2].includes(updateData.status)) {
        return {
          success: false,
          message: 'Invalid status value. Must be 1 (Active) or 2 (Inactive)'
        };
      }

      // Validate mobile number format (should be 10 digits)
      if (!/^\d{10}$/.test(updateData.mobile_number)) {
        return {
          success: false,
          message: 'Mobile number must be exactly 10 digits'
        };
      }

      const result = await this.qcUserRegistrationRepository.updateQCUser(qcUserId, updateData);
      
      this.logInfo('QCUserRegistrationService: QC user update completed', { 
        qcUserId, 
        success: result.success,
        message: result.message
      });

      return result;
    } catch (error) {
      this.handleServiceError(error, 'Error updating QC user:');
      return {
        success: false,
        message: 'Internal server error occurred while updating QC user'
      };
    }
  }
}
