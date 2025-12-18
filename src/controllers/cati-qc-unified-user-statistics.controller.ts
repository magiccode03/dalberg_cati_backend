import { Response } from 'express';
import { CatiQcUnifiedUserStatisticsService } from '@/services/cati-qc-unified-user-statistics.service';
import { ResponseHelper } from '@/utils/response';
import { ValidationError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CatiQcUnifiedUserStatisticsQueryDto, CatiQcUnifiedUserStatisticsDetailsQueryDto } from '@/dto/cati-qc-unified-user-statistics.dto';
import { ICatiQcUnifiedUserStatisticsFilters } from '@/interfaces/cati-qc-unified-user-statistics.interfaces';

export class CatiQcUnifiedUserStatisticsController {
  private catiQcUnifiedUserStatisticsService: CatiQcUnifiedUserStatisticsService;

  constructor() {
    this.catiQcUnifiedUserStatisticsService = new CatiQcUnifiedUserStatisticsService();
  }

  /**
   * Get unified user statistics for CATI QC
   * GET /api/cati/qc/unified-user-statistics
   */
  getCatiQcUnifiedUserStatistics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CatiQcUnifiedUserStatisticsController: Getting unified user statistics', {
        query: req.query,
        userId: req.user?.id
      });

      // Validate query parameters
      const dto = plainToInstance(CatiQcUnifiedUserStatisticsQueryDto, req.query);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Query validation failed', errors);
        return;
      }

      const filters: ICatiQcUnifiedUserStatisticsFilters = {
        fill_form: dto.fill_form,
        qc: dto.qc,
        agency_id: dto.agency_id,
        ac_code: dto.ac_code,
        teleform_user_id: dto.teleform_user_id,
        status: dto.status,
        search: dto.search,
        qc_complete_start_date: dto.qc_complete_start_date,
        qc_complete_end_date: dto.qc_complete_end_date,
        page: dto.page,
        limit: dto.limit,
        page_size: dto.page_size
      };

      const response = await this.catiQcUnifiedUserStatisticsService.getCatiQcUnifiedUserStatistics(filters);

      logger.info('CatiQcUnifiedUserStatisticsController: Data retrieved successfully', {
        totalUsers: response.data.length,
        totalCount: response.pagination.total_count,
        currentPage: response.pagination.current_page,
        userId: req.user?.id
      });

      // Use successWithPagination to avoid nested data structure
      // ResponseHelper.successWithPagination(
      //   res,
      //   response.data,
      //   {
      //     page: response.pagination.current_page,
      //     limit: response.pagination.page_size,
      //     total: response.pagination.total_count
      //   },
      //   'CATI QC unified user statistics retrieved successfully'
      // );
      res.status(200).json({
        success: true,
        summary: response.summary,
        data: response.data,
        pagination: {
          page: response.pagination.current_page,
          limit: response.pagination.page_size,
          total: response.pagination.total_count
        },
        message: 'CATI QC unified user statistics retrieved successfully'
      });
    } catch (error) {
      logger.error('CatiQcUnifiedUserStatisticsController: Error getting unified user statistics', {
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

  /**
   * Get data-entry user statistics
   * GET /api/cati/qc/data-entry-user-statistics
   */
  getCatiDataEntryUserStatistics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CatiQcUnifiedUserStatisticsController: Getting data-entry user statistics', {
        query: req.query,
        userId: req.user?.id
      });

      const dto = plainToInstance(CatiQcUnifiedUserStatisticsQueryDto, req.query);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Query validation failed', errors);
        return;
      }

      const filters: ICatiQcUnifiedUserStatisticsFilters = {
        fill_form: dto.fill_form,
        qc: dto.qc,
        agency_id: dto.agency_id,
        ac_code: dto.ac_code,
        teleform_user_id: dto.teleform_user_id,
        status: dto.status,
        search: dto.search,
        data_entry_start_date: dto.qc_complete_start_date,
        data_entry_end_date: dto.data_entry_end_date,
        page: dto.page,
        limit: dto.limit,
        page_size: dto.page_size
      };

      const response = await this.catiQcUnifiedUserStatisticsService.getCatiDataEntryUserStatistics(filters);

      logger.info('CatiQcUnifiedUserStatisticsController: Data-entry data retrieved successfully', {
        totalUsers: response.data.length,
        totalCount: response.pagination.total_count,
        currentPage: response.pagination.current_page,
        userId: req.user?.id
      });

      // ResponseHelper.successWithPagination(
      //   res,
      //   response.data,
      //   {
      //     page: response.pagination.current_page,
      //     limit: response.pagination.page_size,
      //     total: response.pagination.total_count
      //   },
      //   'CATI data-entry user statistics retrieved successfully'
      // );
      res.status(200).json({
        success: true,
        summary: response.summary,
        data: response.data,
        pagination: {
          page: response.pagination.current_page,
          limit: response.pagination.page_size,
          total: response.pagination.total_count
        },
        message: 'CATI data-entry user statistics retrieved successfully'
      });

    } catch (error) {
      logger.error('CatiQcUnifiedUserStatisticsController: Error getting data-entry user statistics', {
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

  /**
   * Get detailed interview list for a specific QC user
   * GET /api/cati/qc/unified-user-statistics/details
   */
  getCatiQcUnifiedUserStatisticsDetails = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CatiQcUnifiedUserStatisticsController: Getting unified user statistics details', {
        query: req.query,
        userId: req.user?.id
      });

      // Validate query parameters
      const dto = plainToInstance(CatiQcUnifiedUserStatisticsDetailsQueryDto, req.query);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Query validation failed', errors);
        return;
      }

      const response = await this.catiQcUnifiedUserStatisticsService.getCatiQcUnifiedUserStatisticsDetails({
        user_id: dto.user_id,
        page: dto.page,
        limit: dto.limit
      });

      logger.info('CatiQcUnifiedUserStatisticsController: Details retrieved successfully', {
        user_id: dto.user_id,
        count: response.data.length,
        page: response.pagination.current_page,
        limit: response.pagination.page_size,
        userId: req.user?.id
      });

      ResponseHelper.successWithPagination(
        res,
        response.data,
        {
          page: response.pagination.current_page,
          limit: response.pagination.page_size,
          total: response.pagination.total_count
        },
        'CATI QC unified user statistics details retrieved successfully'
      );
    } catch (error) {
      logger.error('CatiQcUnifiedUserStatisticsController: Error getting unified user statistics details', {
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
