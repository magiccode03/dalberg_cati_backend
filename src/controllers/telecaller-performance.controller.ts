import { Response, NextFunction } from 'express';
import { TelecallerPerformanceService } from '@/services/telecaller-performance.service';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { ITelecallerPerformanceFilters } from '@/interfaces/telecaller-performance.interfaces';

export class TelecallerPerformanceController {
  private service: TelecallerPerformanceService;

  constructor() {
    this.service = new TelecallerPerformanceService();
  }

  /**
   * GET /api/cati/telecaller-performance
   * Get overall telecaller performance metrics
   */
  public getOverallPerformance = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const filters: ITelecallerPerformanceFilters = {
        teleform_user_id: req.query.teleform_user_id ? Number(req.query.teleform_user_id) : undefined,
        ac_code: req.query.ac_code ? Number(req.query.ac_code) : undefined,
        filter: req.query.filter as 'today' | 'week' | undefined,
        date: req.query.date as string | undefined,
        start_date: req.query.start_date as string | undefined,
        end_date: req.query.end_date as string | undefined
      };

      logger.info('Getting overall telecaller performance', {
        userId: req.user?.id,
        filters
      });

      const metrics = await this.service.getOverallPerformance(filters);

      ResponseHelper.success(res, metrics, 'Performance metrics retrieved successfully');
    } catch (error) {
      logger.error('Error in getOverallPerformance:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * GET /api/cati/telecaller-performance/daywise
   * Get day-wise telecaller performance metrics
   */
  public getDaywisePerformance = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const filters: ITelecallerPerformanceFilters = {
        teleform_user_id: req.query.teleform_user_id ? Number(req.query.teleform_user_id) : undefined,
        ac_code: req.query.ac_code ? Number(req.query.ac_code) : undefined,
        days: req.query.days ? Number(req.query.days) : 7,
        start_date: req.query.start_date as string | undefined,
        end_date: req.query.end_date as string | undefined
      };

      logger.info('Getting day-wise telecaller performance', {
        userId: req.user?.id,
        filters
      });

      const daywiseMetrics = await this.service.getDaywisePerformance(filters);

      ResponseHelper.success(res, daywiseMetrics, 'Day-wise performance metrics retrieved successfully');
    } catch (error) {
      logger.error('Error in getDaywisePerformance:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };
}

