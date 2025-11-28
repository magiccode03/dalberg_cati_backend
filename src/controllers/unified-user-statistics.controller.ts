import { Request, Response } from 'express';
import { UnifiedUserStatisticsService } from '@/services/unified-user-statistics.service';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { IUnifiedUserStatisticsFilters } from '@/interfaces/unified-user-statistics.interfaces';

export class UnifiedUserStatisticsController {
  private unifiedUserStatisticsService: UnifiedUserStatisticsService;

  constructor() {
    this.unifiedUserStatisticsService = new UnifiedUserStatisticsService();
  }

  /**
   * Get unified user statistics (telecallers and QC users)
   */
  getUnifiedUserStatistics = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters: IUnifiedUserStatisticsFilters = {
        fill_form: req.query.fill_form !== undefined ? parseInt(req.query.fill_form as string, 10) : undefined,
        qc: req.query.qc !== undefined ? parseInt(req.query.qc as string, 10) : undefined,
        data_entry: req.query.data_entry !== undefined ? parseInt(req.query.data_entry as string, 10) : undefined,
        agency_id: req.query.agency_id ? parseInt(req.query.agency_id as string, 10) : undefined,
        ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string, 10) : undefined,
        teleform_user_id: req.query.teleform_user_id ? parseInt(req.query.teleform_user_id as string, 10) : undefined,
        telecalling_group_id: req.query.telecalling_group_id ? parseInt(req.query.telecalling_group_id as string, 10) : undefined,
        status: req.query.status !== undefined ? parseInt(req.query.status as string, 10) : undefined,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
        page_size: req.query.page_size ? parseInt(req.query.page_size as string, 10) : undefined
      };

      logger.info('Unified User Statistics Controller: Fetching statistics', { filters });

      const response = await this.unifiedUserStatisticsService.getUnifiedUserStatistics(filters);

      logger.info('Unified User Statistics Controller: Statistics retrieved successfully', {
        total_users: response.data.length,
        total_count: response.pagination.total_count,
        current_page: response.pagination.current_page,
        filters
      });

      res.json({
        success: true,
        data: response.data,
        pagination: response.pagination,
        message: 'Unified user statistics retrieved successfully',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Unified User Statistics Controller: Error fetching statistics', {
        error,
        query: req.query
      });

      ResponseHelper.error(res, error);
    }
  };
}

