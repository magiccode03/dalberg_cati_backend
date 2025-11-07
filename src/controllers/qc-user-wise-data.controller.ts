import { Request, Response } from 'express';
import { QcUserWiseDataService } from '@/services/qc-user-wise-data.service';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { IQcUserWiseDataFilters } from '@/interfaces/qc-user-wise-data.interfaces';

export class QcUserWiseDataController {
  private qcUserWiseDataService: QcUserWiseDataService;

  constructor() {
    this.qcUserWiseDataService = new QcUserWiseDataService();
  }

  /**
   * Get QC user wise data
   */
  getQcUserWiseData = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters: IQcUserWiseDataFilters = {
        qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string, 10) : undefined,
        ac_id: req.query.ac_id ? parseInt(req.query.ac_id as string, 10) : undefined,
        qc_user_status: req.query.qc_user_status ? parseInt(req.query.qc_user_status as string, 10) : undefined,
        date_from: req.query.date_from as string,
        date_to: req.query.date_to as string,
        audio_qc_assigned_date_from: req.query.audio_qc_assigned_date_from as string,
        audio_qc_assigned_date_to: req.query.audio_qc_assigned_date_to as string,
        audio_qc_complete_date_from: req.query.audio_qc_complete_date_from as string,
        audio_qc_complete_date_to: req.query.audio_qc_complete_date_to as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined
      };

      logger.info('QC User Wise Data Controller: Fetching QC user wise data', { filters });

      const data = await this.qcUserWiseDataService.getQcUserWiseData(filters);

      logger.info('QC User Wise Data Controller: Data retrieved successfully', {
        total_qc_users: data.data.length,
        total_count: data.pagination.total_count,
        current_page: data.pagination.current_page,
        filters
      });

      // Create response with data and pagination at the same level
      const response = {
        data: data.data,
        pagination: data.pagination
      };

      ResponseHelper.success(res, response, 'QC user wise data retrieved successfully');
    } catch (error) {
      logger.error('QC User Wise Data Controller: Error fetching data', {
        error,
        query: req.query
      });

      ResponseHelper.error(res, error);
    }
  };
}

