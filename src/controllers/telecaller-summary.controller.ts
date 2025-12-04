import { Response, NextFunction } from 'express';
import { TelecallerSummaryService } from '@/services/telecaller-summary.service';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';
import { ITelecallerSummaryFilters } from '@/interfaces/telecaller-summary.interfaces';

export class TelecallerSummaryController {
  private service: TelecallerSummaryService;

  constructor(service?: TelecallerSummaryService) {
    this.service = service || new TelecallerSummaryService();
  }

  /**
   * Get telecaller summary list
   * GET /api/cati/telecaller-summary
   */
  getTelecallerSummary = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      logger.info('Get telecaller summary list request received', {
        query: req.query,
        userId: req.user?.id
      });

      // Get group ID from logged-in user or query param
      // If user has a group, use it; otherwise show all (PPM behavior)
      const groupId = (req as any).user?.group ?? null;

      const filters: ITelecallerSummaryFilters = {
        ac_code: req.query.ac_code ? parseInt(req.query.ac_code as string) : undefined,
        teleform_user_id: req.query.teleform_user_id ? parseInt(req.query.teleform_user_id as string) : undefined,
        telecalling_group_id: req.query.telecalling_group_id ? parseInt(req.query.telecalling_group_id as string) : undefined,
        status: req.query.status !== undefined ? parseInt(req.query.status as string) : undefined,
        date_from: req.query.date_from as string,
        date_to: req.query.date_to as string,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      };
      const summary = await this.service.getTelecallerSummary(filters, groupId);

      logger.info('Telecaller summary list retrieved successfully', {
        count: summary.data.length,
        total: summary.pagination.total,
        page: summary.pagination.page,
        userId: req.user?.id
      });

      ResponseHelper.successWithPagination(
        res,
        summary.data,
        {
          page: summary.pagination.page,
          limit: summary.pagination.limit,
          total: summary.pagination.total,
        },
        'Telecaller summary list retrieved successfully'
      );
    } catch (error: any) {
      logger.error('Error retrieving telecaller summary list', {
        error: error.message,
        query: req.query,
        userId: req.user?.id
      });
      next(error);
    }
  };
}

