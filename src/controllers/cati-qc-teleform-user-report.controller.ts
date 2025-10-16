import { Request, Response } from 'express';
import { AuthenticatedRequest } from '@/types';
import { CatiQcTeleformUserReportService } from '@/services/cati-qc-teleform-user-report.service';
import { CatiQcTeleformUserReportQueryDto } from '@/dto/cati-qc-teleform-user-report.dto';
import { ICatiQcTeleformUserReportFilters } from '@/interfaces/cati-qc-teleform-user-report.interfaces';
import { ResponseHelper } from '@/utils/response';
import { AppError, ValidationError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

export class CatiQcTeleformUserReportController {
  private qcTeleformUserReportService: CatiQcTeleformUserReportService;

  constructor() {
    this.qcTeleformUserReportService = new CatiQcTeleformUserReportService();
  }

  getQcTeleformUserReports = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CatiQcTeleformUserReportController: Getting QC teleform user reports', {
        query: req.query,
        user: req.user?.id
      });

      // Validate query parameters
      const dto = plainToClass(CatiQcTeleformUserReportQueryDto, req.query);
      const errors = await validate(dto as object);
      
      if (errors.length > 0) {
        const validationErrors = errors.map(error => ({
          field: error.property,
          value: error.value,
          constraints: error.constraints
        }));
        
        ResponseHelper.error(
          res,
          'Validation failed',
          400
        );
        return;
      }

      // Extract filters from DTO
      const filters: ICatiQcTeleformUserReportFilters = {
        ac_code: dto.ac_code,
        qc_status: dto.qc_status,
        date_from: dto.date_from,
        date_to: dto.date_to,
        page: dto.page || 1,
        limit: dto.limit || 20
      };

      // Get QC teleform user reports from service
      const result = await this.qcTeleformUserReportService.getQcTeleformUserReports(filters);

      logger.info('CatiQcTeleformUserReportController: QC teleform user reports retrieved successfully', {
        totalReports: result.data.reports.length,
        totalCount: result.data.pagination.total_count,
        user: req.user?.id
      });

      ResponseHelper.success(res, result.data, result.message);

    } catch (error) {
      logger.error('CatiQcTeleformUserReportController: Failed to get QC teleform user reports', error);

      if (error instanceof AppError) {
        if (error instanceof ValidationError) {
          ResponseHelper.error(res, error.message, 400);
        } else {
          ResponseHelper.error(res, error.message, error.statusCode || 500);
        }
      } else {
        ResponseHelper.error(
          res,
          'Internal server error',
          500
        );
      }
    }
  };

  getAggregatedQcTeleformUserReports = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('CatiQcTeleformUserReportController: Getting aggregated QC teleform user reports', {
        query: req.query,
        user: req.user?.id
      });

      // Validate query parameters
      const dto = plainToClass(CatiQcTeleformUserReportQueryDto, req.query);
      const errors = await validate(dto as object);
      
      if (errors.length > 0) {
        const validationErrors = errors.map(error => ({
          field: error.property,
          value: error.value,
          constraints: error.constraints
        }));
        
        ResponseHelper.error(
          res,
          'Validation failed',
          400
        );
        return;
      }

      // Extract filters from DTO (remove ac_code for aggregated view)
      const filters: ICatiQcTeleformUserReportFilters = {
        qc_status: dto.qc_status,
        date_from: dto.date_from,
        date_to: dto.date_to,
        page: dto.page || 1,
        limit: dto.limit || 20
      };

      // Get aggregated QC teleform user reports from service
      const result = await this.qcTeleformUserReportService.getAggregatedQcTeleformUserReports(filters);

      logger.info('CatiQcTeleformUserReportController: Aggregated QC teleform user reports retrieved successfully', {
        totalReports: result.data.reports.length,
        totalCount: result.data.pagination.total_count,
        totalTeleformUsers: result.data.summary.total_teleform_users,
        totalAcsCovered: result.data.summary.total_acs_covered,
        user: req.user?.id
      });

      ResponseHelper.success(res, result.data, result.message);

    } catch (error) {
      logger.error('CatiQcTeleformUserReportController: Failed to get aggregated QC teleform user reports', error);

      if (error instanceof AppError) {
        if (error instanceof ValidationError) {
          ResponseHelper.error(res, error.message, 400);
        } else {
          ResponseHelper.error(res, error.message, error.statusCode || 500);
        }
      } else {
        ResponseHelper.error(
          res,
          'Internal server error',
          500
        );
      }
    }
  };
}

export const catiQcTeleformUserReportController = new CatiQcTeleformUserReportController();
