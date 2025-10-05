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
  IQCUser,
  IQCUserCreateResult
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

  async createQCUser(createData: IQCUserUpdate): Promise<IQCUserCreateResult> {
    try {
      // Validate required fields
      if (!createData.qc_id || !createData.name || !createData.mobile_number || !createData.status) {
        return {
          success: false,
          message: 'QC ID, name, mobile number, and status are required'
        };
      }

      // Validate status value
      if (![1, 2].includes(createData.status)) {
        return {
          success: false,
          message: 'Status must be 1 (Active) or 2 (Inactive)'
        };
      }

      // Validate mobile number format (10 digits)
      if (!/^\d{10}$/.test(createData.mobile_number)) {
        return {
          success: false,
          message: 'Mobile number must be exactly 10 digits'
        };
      }

      // Validate optional fields
      if (createData.audio !== undefined && ![0, 1].includes(createData.audio)) {
        return {
          success: false,
          message: 'Audio permission must be 0 (Disabled) or 1 (Enabled)'
        };
      }

      if (createData.gps !== undefined && ![0, 1].includes(createData.gps)) {
        return {
          success: false,
          message: 'GPS permission must be 0 (Disabled) or 1 (Enabled)'
        };
      }

      if (createData.tele !== undefined && ![0, 1].includes(createData.tele)) {
        return {
          success: false,
          message: 'Tele permission must be 0 (Disabled) or 1 (Enabled)'
        };
      }

      if (createData.clientaudiocheck !== undefined && ![0, 1].includes(createData.clientaudiocheck)) {
        return {
          success: false,
          message: 'Client audio check permission must be 0 (Disabled) or 1 (Enabled)'
        };
      }

      this.logInfo('QCUserRegistrationService: Creating QC user', { createData });

      const result = await this.qcUserRegistrationRepository.createQCUser(createData);

      this.logInfo('QCUserRegistrationService: QC user creation completed', { 
        success: result.success, 
        message: result.message 
      });

      return result;
    } catch (error) {
      this.handleServiceError(error, 'Error creating QC user:');
      return {
        success: false,
        message: 'Internal server error occurred while creating QC user'
      };
    }
  }
}
