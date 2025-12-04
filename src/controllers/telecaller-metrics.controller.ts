import { Response, NextFunction } from 'express';
import { TelecallerMetricsService } from '@/services/telecaller-metrics.service';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';
import { ITelecallerMetricsFilters } from '@/interfaces/telecaller-metrics.interfaces';

export class TelecallerMetricsController {
  private service: TelecallerMetricsService;

  constructor(service?: TelecallerMetricsService) {
    this.service = service || new TelecallerMetricsService();
  }

  /**
   * Get telecaller metrics
   * GET /api/cati/telecaller-metrics
   */
  getTelecallerMetrics = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // Get group ID from logged-in user
      const groupId = (req as any).user?.group ?? null;

      logger.info('Get telecaller metrics request received', {
        query: req.query,
        userId: req.user?.id,
        groupId
      });

      const startDate = (req.query.date_from as string) || (req.query.start_date as string);
      const endDate = (req.query.date_to as string) || (req.query.end_date as string);

      const filters: ITelecallerMetricsFilters = {
        ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined,
        teleform_user_id: req.query.teleform_user_id ? parseInt(req.query.teleform_user_id as string) : undefined,
        telecalling_group_id: req.query.telecalling_group_id ? parseInt(req.query.telecalling_group_id as string) : undefined,
        status: req.query.status !== undefined ? parseInt(req.query.status as string) : undefined,
        date_from: startDate,
        date_to: endDate,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      };

      const metrics = await this.service.getTelecallerMetrics(filters, groupId);

      logger.info('Telecaller metrics retrieved successfully', {
        total_callers: metrics.caller_performance.total_callers,
        total_dials: metrics.caller_performance.number_of_dials_attempted,
        userId: req.user?.id
      });

      ResponseHelper.success(
        res,
        metrics,
        'Telecaller metrics retrieved successfully'
      );
    } catch (error: any) {
      logger.error('Error retrieving telecaller metrics', {
        error: error.message,
        query: req.query,
        userId: req.user?.id
      });
      next(error);
    }
  };
}

