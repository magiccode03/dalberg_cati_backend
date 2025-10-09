import { Request, Response, NextFunction } from 'express';
import { CatiDashboardService } from '@/services/cati-dashboard.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';

export class CatiDashboardController {
  private service: CatiDashboardService;

  constructor() {
    this.service = new CatiDashboardService();
  }

  /**
   * GET /api/cati/dashboard
   * Get today's CATI dashboard metrics
   */
  public getTodayMetrics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      logger.info('Getting today\'s CATI dashboard metrics', {
        userId: req.user?.id
      });

      const metrics = await this.service.getTodayMetrics();

      ResponseHelper.success(res, metrics, 'Today\'s dashboard metrics retrieved successfully');
    } catch (error) {
      logger.error('Error in getTodayMetrics:', {
        error,
        userId: req.user?.id
      });
      next(error);
    }
  };
}

