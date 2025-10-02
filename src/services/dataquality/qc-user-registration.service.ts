/**
 * QC User Registration Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for QC user registration functionality
 */

import { 
  IQCUserRegistrationService,
  IQCUserRegistrationResponse,
  IQCUserFilters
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
}
