import { Request, Response } from 'express';
import { QcUserAssignmentService } from '@/services/qc-user-assignment.service';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { IQcUserAssignmentFilters } from '@/interfaces/qc-user-assignment.interfaces';

export class QcUserAssignmentController {
  private qcUserAssignmentService: QcUserAssignmentService;

  constructor() {
    this.qcUserAssignmentService = new QcUserAssignmentService();
  }

  /**
   * Get QC user assignments
   */
  getQcUserAssignments = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters: IQcUserAssignmentFilters = {
        qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string, 10) : undefined,
        ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string, 10) : undefined,
        interviewer_id: req.query.interviewer_id ? parseInt(req.query.interviewer_id as string, 10) : undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string, 10) : 20
      };

      logger.info('QC User Assignment Controller: Fetching assignments', { filters });

      const response = await this.qcUserAssignmentService.getQcUserAssignments(filters);

      logger.info('QC User Assignment Controller: Assignments retrieved successfully', {
        total_qc_users: response.data.length,
        total_count: response.pagination.total_count,
        current_page: response.pagination.current_page,
        filters
      });

      res.json({
        success: true,
        data: response.data,
        pagination: response.pagination,
        message: 'QC user assignments retrieved successfully',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('QC User Assignment Controller: Error fetching assignments', {
        error,
        query: req.query
      });

      ResponseHelper.error(res, error);
    }
  };
}

