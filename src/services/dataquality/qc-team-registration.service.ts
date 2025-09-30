/**
 * QC Team Registration Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for QC team registration functionality
 */

import { 
  IQCTeamRegistrationService,
  IQCTeamRegistrationResponse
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
}
