import { Request, Response } from 'express';
import { AuthenticatedRequest } from '@/types';
import { QcPendingInterviewsService } from '@/services/qc-pending-interviews.service';
import { QcPendingInterviewsQueryDto } from '@/dto/qc-pending-interviews.dto';
import { IQcPendingInterviewsFilters } from '@/interfaces/qc-pending-interviews.interfaces';
import { ResponseHelper } from '@/utils/response';
import { AppError, ValidationError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

export class QcPendingInterviewsController {
  private qcPendingInterviewsService: QcPendingInterviewsService;

  constructor() {
    this.qcPendingInterviewsService = new QcPendingInterviewsService();
  }

  getQcPendingInterviews = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('QcPendingInterviewsController: Getting QC pending interviews', {
        query: req.query,
        user: req.user?.id
      });

      // Validate query parameters
      const dto = plainToClass(QcPendingInterviewsQueryDto, req.query);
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
      const filters: IQcPendingInterviewsFilters = {
        qc_teleform_user_id: dto.qc_teleform_user_id,
        ac_code: dto.ac_code,
        date_from: dto.date_from,
        date_to: dto.date_to,
        page: dto.page || 1,
        limit: dto.limit || 20
      };

      // Get QC pending interviews from service
      const result = await this.qcPendingInterviewsService.getQcPendingInterviews(filters);

      logger.info('QcPendingInterviewsController: QC pending interviews retrieved successfully', {
        totalInterviews: result.data.interviews.length,
        totalCount: result.data.pagination.total_count,
        user: req.user?.id
      });

      ResponseHelper.success(res, result.data, result.message);

    } catch (error) {
      logger.error('QcPendingInterviewsController: Failed to get QC pending interviews', error);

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

export const qcPendingInterviewsController = new QcPendingInterviewsController();
