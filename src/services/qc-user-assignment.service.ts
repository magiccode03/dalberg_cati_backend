import { QcUserAssignmentRepository } from '@/repositories/qc-user-assignment.repository';
import {
  IQcUserAssignmentResponse,
  IQcUserAssignmentFilters,
  IQcUserAssignmentService
} from '@/interfaces/qc-user-assignment.interfaces';
import { logger } from '@/utils/logger';

export class QcUserAssignmentService implements IQcUserAssignmentService {
  private qcUserAssignmentRepository: QcUserAssignmentRepository;

  constructor() {
    this.qcUserAssignmentRepository = new QcUserAssignmentRepository();
  }

  /**
   * Get QC user assignments
   */
  async getQcUserAssignments(filters: IQcUserAssignmentFilters): Promise<IQcUserAssignmentResponse> {
    logger.debug('QC User Assignment Service: Getting assignments', { filters });

    try {
      const response = await this.qcUserAssignmentRepository.getQcUserAssignments(filters);

      logger.info('QC User Assignment Service: Assignments retrieved successfully', {
        total_qc_users: response.data.length,
        total_count: response.pagination.total_count,
        current_page: response.pagination.current_page,
        filters
      });

      return response;
    } catch (error) {
      logger.error('QC User Assignment Service: Error getting assignments', { filters, error });
      throw error;
    }
  }
}

