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
  IQCUserCreateResult,
  IQCAssignmentDropdownOptions,
  IQCAssignment,
  IQCAssignmentResult,
  IQCUserVerifyRequest,
  IQCUserVerifyResult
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

  /**
   * Get QC user assignment dropdown options
   */
  async getQCAssignmentDropdownOptions(qcUserId: number): Promise<IQCAssignmentDropdownOptions> {
    try {
      if (!qcUserId || qcUserId <= 0) {
        throw new Error('Invalid QC user ID');
      }

      this.logInfo('QCUserRegistrationService: Getting QC assignment dropdown options', { qcUserId });
      
      const result = await this.qcUserRegistrationRepository.getQCAssignmentDropdownOptions(qcUserId);
      
      this.logInfo('QCUserRegistrationService: QC assignment dropdown options retrieved successfully', { 
        qcUserId,
        acCodesCount: result.ac_codes.length,
        interviewersCount: result.interviewers.length,
        currentAcCodesCount: result.current_assignments.ac_codes.length,
        currentInterviewersCount: result.current_assignments.interviewers.length
      });

      return result;
    } catch (error) {
      this.logError('Error getting QC assignment dropdown options:', error);
      
      // Return empty data structure on error to prevent API failure
      return {
        ac_codes: [],
        interviewers: [],
        current_assignments: {
          ac_codes: [],
          interviewers: []
        }
      };
    }
  }

  /**
   * Assign AC and interviewer to QC user
   */
  async assignACInterviewer(assignmentData: IQCAssignment): Promise<IQCAssignmentResult> {
    try {
      if (!assignmentData.qc_user_id || isNaN(assignmentData.qc_user_id) || assignmentData.qc_user_id < 1) {
        throw new Error('Invalid QC user ID');
      }

      if (!assignmentData.ac_codes || assignmentData.ac_codes.length === 0) {
        throw new Error('At least one AC code is required');
      }

      this.logInfo('QCUserRegistrationService: Assigning AC and interviewer to QC user', { 
        qc_user_id: assignmentData.qc_user_id,
        ac_codes_count: assignmentData.ac_codes.length,
        interviewer_ids_count: assignmentData.interviewer_ids.length
      });
      
      const result = await this.qcUserRegistrationRepository.assignACInterviewer(assignmentData);
      
      this.logInfo('QCUserRegistrationService: AC and interviewer assignment completed successfully', { 
        qc_user_id: assignmentData.qc_user_id,
        assigned_count: result.assigned_count,
        assignments_count: result.assignments.length
      });

      return result;
    } catch (error) {
      this.logError('Error assigning AC and interviewer:', error);
      throw error;
    }
  }

  /**
   * Verify QC user by QC ID and mobile number combination
   */
  async verifyQCUser(verifyData: IQCUserVerifyRequest): Promise<IQCUserVerifyResult> {
    try {
      this.logInfo('QCUserRegistrationService: Verifying QC user', { 
        qc_id: verifyData.qc_id, 
        mobile_number: verifyData.mobile_number 
      });

      // Validate input data
      if (!verifyData.qc_id || verifyData.qc_id <= 0) {
        return {
          success: false,
          message: 'Invalid QC ID provided'
        };
      }

      if (!verifyData.mobile_number || !/^\d{10}$/.test(verifyData.mobile_number)) {
        return {
          success: false,
          message: 'Invalid mobile number. Must be exactly 10 digits'
        };
      }

      const result = await this.qcUserRegistrationRepository.verifyQCUser(verifyData);
      
      this.logInfo('QCUserRegistrationService: QC user verification completed', { 
        qc_id: verifyData.qc_id,
        success: result.success,
        message: result.message
      });

      return result;
    } catch (error) {
      this.handleServiceError(error, 'Error verifying QC user:');
      return {
        success: false,
        message: 'Internal server error occurred while verifying QC user'
      };
    }
  }
}
