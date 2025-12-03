import { Response, NextFunction } from 'express';
import { CatiAcProgressReportService } from '@/services/cati-ac-progress-report.service';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { ICatiAcProgressReportFilters } from '@/interfaces/cati-ac-progress-report.interfaces';

export class CatiAcProgressReportController {
  private service: CatiAcProgressReportService;

  constructor() {
    this.service = new CatiAcProgressReportService();
  }

  /**
   * GET /api/cati/ac-progress-report
   * Get CATI AC progress report with optional filters (no pagination)
   */
  public getCatiAcProgressReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const filters: ICatiAcProgressReportFilters = {
        ac_code: req.query.ac_code ? Number(req.query.ac_code) : undefined,
        ac_name: req.query.ac_name as string | undefined,
        date: req.query.date as string | undefined,
        start_date: req.query.start_date as string | undefined,
        end_date: req.query.end_date as string | undefined
      };

      logger.info('Getting CATI AC progress report', {
        userId: req.user?.id,
        filters
      });

      const progressReports = await this.service.getCatiAcProgressReport(filters);

      ResponseHelper.success(res, progressReports, 'CATI AC progress report retrieved successfully');
    } catch (error) {
      logger.error('Error in getCatiAcProgressReport:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * GET /api/cati/ac-progress-report/dqm
   * Get CATI Dqm AC progress report with optional filters 
   */
  public getCatiDqmAcProgressReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const filters: ICatiAcProgressReportFilters = {
        ac_code: req.query.ac_code ? Number(req.query.ac_code) : undefined,
        ac_name: req.query.ac_name as string | undefined,
        date: req.query.date as string | undefined,
        start_date: req.query.start_date as string | undefined,
        end_date: req.query.end_date as string | undefined
      };

      logger.info('Getting CATI AC progress report', {
        userId: req.user?.id,
        filters
      });

      const progressReports = await this.service.getCatiDqmAcProgressReports(filters);

      ResponseHelper.success(res, progressReports, 'CATI AC progress report retrieved successfully');
    } catch (error) {
      logger.error('Error in getCatiAcProgressReport:', {
        error,
        query: req.query,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };

  /**
   * GET /api/cati/ac-progress-report/all
   * Get all CATI AC progress report without parameters
   */
  public getAllCatiAcProgressReport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      logger.info('Getting all CATI AC progress report', {
        userId: req.user?.id
      });

      const progressReports = await this.service.getAllCatiAcProgressReport();

      ResponseHelper.success(res, progressReports, 'All CATI AC progress report retrieved successfully');
    } catch (error) {
      logger.error('Error in getAllCatiAcProgressReport:', {
        error,
        userId: req.user?.id
      });
      ResponseHelper.internalError(res, MessageHelper.getError('CATI', 'INTERNAL_ERROR'));
    }
  };
}
