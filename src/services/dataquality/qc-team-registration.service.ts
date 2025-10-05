/**
 * QC Team Registration Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for QC team registration functionality
 */

import { 
  IQCTeamRegistrationService,
  IQCTeamRegistrationResponse,
  IQCTeamRegistrationCreate,
  IQCTeamRegistrationCreateResult,
  IQCTeamRegistrationUpdate,
  IQCTeamRegistrationUpdateResult,
  IQCTeamRegistrationGetById
} from '@/interfaces/dataquality/qc-team-registration.interfaces';
import { QCTeamRegistrationRepository } from '@/repositories/dataquality/qc-team-registration.repository';
import { BaseService } from '../base.service';
import { MessageHelper } from '@/constants/messages';

export class QCTeamRegistrationService extends BaseService implements IQCTeamRegistrationService {
  private qcTeamRegistrationRepository: QCTeamRegistrationRepository;

  constructor() {
    super();
    this.qcTeamRegistrationRepository = new QCTeamRegistrationRepository();
  }

  async getQCTeamRegistration(): Promise<IQCTeamRegistrationResponse> {
    try {
      this.logInfo('QCTeamRegistrationService: Getting QC team registration information');
      
      const qcTeamRegistration = await this.qcTeamRegistrationRepository.getQCTeamRegistration();
      
      this.logInfo('QCTeamRegistrationService: QC team registration information retrieved successfully', {
        totalAgencies: qcTeamRegistration.agencies.length,
        activeAgencies: qcTeamRegistration.agencies.filter(agency => agency.status === 'Active').length,
        inactiveAgencies: qcTeamRegistration.agencies.filter(agency => agency.status === 'Inactive').length,
        totalUsers: qcTeamRegistration.agencies.reduce((sum, agency) => sum + agency.total_users, 0)
      });

      return qcTeamRegistration;
    } catch (error) {
      this.handleServiceError(error, 'Error getting QC team registration information:');
    }
  }

  async createQCTeamRegistration(createData: IQCTeamRegistrationCreate): Promise<IQCTeamRegistrationCreateResult> {
    try {
      // Validate required fields
      if (!createData.agency_name || !createData.unique_id || !createData.password) {
        return {
          success: false,
          message: 'Agency name, unique ID, and password are required'
        };
      }

      // Validate status value
      if (![0, 1].includes(createData.status)) {
        return {
          success: false,
          message: 'Status must be 0 (Inactive) or 1 (Active)'
        };
      }

      this.logInfo('QCTeamRegistrationService: Creating QC team registration', { createData });

      const result = await this.qcTeamRegistrationRepository.createQCTeamRegistration(createData);

      this.logInfo('QCTeamRegistrationService: QC team registration creation completed', { 
        success: result.success, 
        message: result.message 
      });

      return result;
    } catch (error) {
      this.handleServiceError(error, 'Error creating QC team registration:');
      return {
        success: false,
        message: 'Internal server error occurred while creating QC team registration'
      };
    }
  }

  async updateQCTeamRegistration(agencyId: number, updateData: IQCTeamRegistrationUpdate): Promise<IQCTeamRegistrationUpdateResult> {
    try {
      // Validate agency ID
      if (!agencyId || agencyId <= 0) {
        return {
          success: false,
          message: 'Invalid agency ID'
        };
      }

      // Validate required fields
      if (!updateData.agency_name || !updateData.unique_id) {
        return {
          success: false,
          message: 'Agency name and unique ID are required'
        };
      }

      // Validate status value
      if (![0, 1].includes(updateData.status)) {
        return {
          success: false,
          message: 'Status must be 0 (Inactive) or 1 (Active)'
        };
      }

      this.logInfo('QCTeamRegistrationService: Updating QC team registration', { agencyId, updateData });

      const result = await this.qcTeamRegistrationRepository.updateQCTeamRegistration(agencyId, updateData);

      this.logInfo('QCTeamRegistrationService: QC team registration update completed', { 
        agencyId,
        success: result.success, 
        message: result.message 
      });

      return result;
    } catch (error) {
      this.handleServiceError(error, 'Error updating QC team registration:');
      return {
        success: false,
        message: 'Internal server error occurred while updating QC team registration'
      };
    }
  }

  /**
   * Get QC team registration by agency ID
   */
  async getQCTeamRegistrationById(agencyId: number): Promise<IQCTeamRegistrationGetById | null> {
    try {
      if (!agencyId || agencyId <= 0) {
        throw new Error('Invalid agency ID');
      }

      this.logInfo('QCTeamRegistrationService: Getting QC team registration by ID', { agencyId });
      
      const result = await this.qcTeamRegistrationRepository.getQCTeamRegistrationById(agencyId);
      
      this.logInfo('QCTeamRegistrationService: QC team registration fetch completed', { 
        agencyId,
        found: result !== null
      });

      return result;
    } catch (error) {
      this.handleServiceError(error, 'Error fetching QC team registration by ID:');
      throw error;
    }
  }
}
