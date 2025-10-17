import { Request, Response } from 'express';
import { AcQcStatisticsService } from '@/services/ac-qc-statistics.service';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { IAcQcStatisticsFilters } from '@/interfaces/ac-qc-statistics.interfaces';

export class AcQcStatisticsController {
  private acQcStatisticsService: AcQcStatisticsService;

  constructor() {
    this.acQcStatisticsService = new AcQcStatisticsService();
  }

  /**
   * Get AC-wise QC statistics
   */
  getAcQcStatistics = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters: IAcQcStatisticsFilters = {
        ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string, 10) : undefined,
        agency_id: req.query.agency_id ? parseInt(req.query.agency_id as string, 10) : undefined,
        qc_id: req.query.qc_id ? parseInt(req.query.qc_id as string, 10) : undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
        page_size: req.query.page_size ? parseInt(req.query.page_size as string, 10) : undefined
      };

      logger.info('AC QC Statistics Controller: Fetching statistics', { filters });

      const response = await this.acQcStatisticsService.getAcQcStatistics(filters);

      logger.info('AC QC Statistics Controller: Statistics retrieved successfully', {
        total_acs: response.data.length,
        total_count: response.pagination.total_count,
        current_page: response.pagination.current_page,
        filters
      });

      res.json({
        success: true,
        data: response.data,
        pagination: response.pagination,
        message: 'AC-wise QC statistics retrieved successfully',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('AC QC Statistics Controller: Error fetching statistics', {
        error,
        query: req.query
      });

      ResponseHelper.error(res, error);
    }
  };
}

