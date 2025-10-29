import { Request, Response } from 'express';
import { AuthenticatedRequest } from '@/types';
import { QcDataEntryListService } from '@/services/qc-data-entry-list.service';
import { QcDataEntryListQueryDto } from '@/dto/qc-data-entry-list.dto';
import { IQcDataEntryListFilters } from '@/interfaces/qc-data-entry-list.interfaces';
import { ResponseHelper } from '@/utils/response';
import { AppError, ValidationError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

export class QcDataEntryListController {
  private qcDataEntryListService: QcDataEntryListService;

  constructor() {
    this.qcDataEntryListService = new QcDataEntryListService();
  }

  getQcDataEntryList = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      logger.info('QcDataEntryListController: Getting QC data entry list', {
        query: req.query,
        user: req.user?.id
      });

      // Validate query parameters
      const dto = plainToClass(QcDataEntryListQueryDto, req.query);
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
      const filters: IQcDataEntryListFilters = {
        qc_teleform_user_id: dto.qc_teleform_user_id,
        ac_code: dto.ac_code,
        date_from: dto.date_from,
        date_to: dto.date_to,
        page: dto.page || 1,
        limit: dto.limit || 20
      };

      // Get QC data entry list from service
      const result = await this.qcDataEntryListService.getQcDataEntryList(filters);

      logger.info('QcDataEntryListController: QC data entry list retrieved successfully', {
        totalInterviews: result.data.interviews.length,
        totalCount: result.data.pagination.total_count,
        user: req.user?.id
      });

      ResponseHelper.success(res, result.data, result.message);

    } catch (error) {
      logger.error('QcDataEntryListController: Failed to get QC data entry list', error);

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

export const qcDataEntryListController = new QcDataEntryListController();
