/**
 * QC User Progress Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for QC User Progress functionality
 */

import { 
  IQCUserProgressService,
  IQCUserProgressResponse,
  IQCUserProgressFilters
} from '@/interfaces/dataquality/qc-user-progress.interfaces';
import { QCUserProgressRepository } from '@/repositories/dataquality/qc-user-progress.repository';
import { logger } from '@/utils/logger';

export class QCUserProgressService implements IQCUserProgressService {
  private qcUserProgressRepository: QCUserProgressRepository;

  constructor() {
    this.qcUserProgressRepository = new QCUserProgressRepository();
  }

  async getQCUserProgress(filters: IQCUserProgressFilters): Promise<IQCUserProgressResponse> {
    try {
      logger.info('QCUserProgressService: Getting QC user progress information', {
        filters: {
          report_type: filters.report_type,
          qc_id: filters.qc_id,
          telecaller_status: filters.telecaller_status
        }
      });

      const result = await this.qcUserProgressRepository.getQCUserProgress(filters);

      logger.info('QCUserProgressService: Successfully retrieved QC user progress data', {
        report_type: result.report_type,
        total_records: result.data.length,
        pagination: result.pagination
      });

      return result;
    } catch (error) {
      logger.error('Service Error in getQCUserProgress:', error);
      throw error;
    }
  }
}
