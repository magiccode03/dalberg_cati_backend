import { Response, NextFunction } from 'express';
import { TelecallerWiseDataService } from '@/services/telecaller-wise-data.service';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { ITelecallerWiseDataFilters } from '@/interfaces/cati.interfaces';

export class TelecallerWiseDataController {
  private service: TelecallerWiseDataService;

  constructor() {
    this.service = new TelecallerWiseDataService();
  }

  /**
   * GET /api/cati/telecaller-wise-data
   * Get telecaller-wise performance data with call reports integration
   */
  public getTelecallerWiseData = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const filters: ITelecallerWiseDataFilters = {
        ac_code: req.query.ac_code ? Number(req.query.ac_code) : undefined,
        teleform_user_id: req.query.teleform_user_id ? Number(req.query.teleform_user_id) : undefined,
        date: req.query.date as string | undefined,
        date_from: req.query.date_from as string | undefined,
        date_to: req.query.date_to as string | undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 20,
      };

      logger.info('Getting telecaller-wise data', {
        userId: req.user?.id,
        filters
      });

      const response = await this.service.getTelecallerWiseData(filters);

      ResponseHelper.success(res, response, 'Telecaller-wise data retrieved successfully');
    } catch (error) {
      logger.error('Error in getTelecallerWiseData:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, 'Failed to retrieve telecaller-wise data');
    }
  };
}

