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
      const { teleform_user_id, ac_code, date, start_date, end_date } = req.query;

      logger.info('Getting CATI dashboard metrics', {
        teleform_user_id,
        ac_code,
        date,
        start_date,
        end_date,
        userId: req.user?.id
      });

      const metrics = await this.service.getTodayMetrics(
        teleform_user_id ? parseInt(String(teleform_user_id), 10) : undefined,
        ac_code ? parseInt(String(ac_code), 10) : undefined,
        date as string | undefined,
        start_date as string | undefined,
        end_date as string | undefined
      );

      ResponseHelper.success(res, metrics, 'Dashboard metrics retrieved successfully');
    } catch (error) {
      logger.error('Error in getTodayMetrics:', {
        error,
        userId: req.user?.id
      });
      next(error);
    }
  };
}

