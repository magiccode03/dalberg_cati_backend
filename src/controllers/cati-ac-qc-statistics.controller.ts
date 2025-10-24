import { Response } from 'express';
import { CatiAcQcStatisticsService } from '@/services/cati-ac-qc-statistics.service';
import { ResponseHelper } from '@/utils/response';
import { ValidationError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CatiAcQcStatisticsQueryDto } from '@/dto/cati-ac-qc-statistics.dto';
import { ICatiAcQcStatisticsFilters } from '@/interfaces/cati-ac-qc-statistics.interfaces';

export class CatiAcQcStatisticsController {
  private catiAcQcStatisticsService: CatiAcQcStatisticsService;

  constructor() {
    this.catiAcQcStatisticsService = new CatiAcQcStatisticsService();
  }

  /**
   * Get CATI AC QC statistics
   * GET /api/cati/ac-qc-statistics
   */
  getCatiAcQcStatistics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CatiAcQcStatisticsController: Getting AC QC statistics', {
        query: req.query,
        userId: req.user?.id
      });

      // Validate query parameters
      const dto = plainToInstance(CatiAcQcStatisticsQueryDto, req.query);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Query validation failed', errors);
        return;
      }

      const filters: ICatiAcQcStatisticsFilters = {
        ac_code: dto.ac_code,
        agency_id: dto.agency_id,
        qc_id: dto.qc_id,
        page: dto.page,
        limit: dto.limit,
        page_size: dto.page_size
      };

      const response = await this.catiAcQcStatisticsService.getCatiAcQcStatistics(filters);

      logger.info('CatiAcQcStatisticsController: Data retrieved successfully', {
        totalCount: response.pagination.total_count,
        dataCount: response.data.length,
        currentPage: response.pagination.current_page,
        userId: req.user?.id
      });

      // Use successWithPagination to avoid nested data structure
      ResponseHelper.successWithPagination(
        res,
        response.data,
        {
          page: response.pagination.current_page,
          limit: response.pagination.page_size,
          total: response.pagination.total_count
        },
        'CATI AC QC statistics retrieved successfully'
      );
    } catch (error) {
      logger.error('CatiAcQcStatisticsController: Error getting AC QC statistics', {
        error,
        query: req.query,
        userId: req.user?.id
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };
}
