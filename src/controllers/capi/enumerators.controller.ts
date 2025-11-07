import { Request, Response } from 'express';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { EnumeratorsService } from '@/services/capi/enumerators.service';
import { EnumeratorListQueryDto } from '@/dto/capi/enumerators.dto';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { asyncHandler } from '@/utils/async-handler';

/**
 * Controller for CAPI Enumerators operations
 */
export class EnumeratorsController {
  private enumeratorsService: EnumeratorsService;

  constructor() {
    this.enumeratorsService = new EnumeratorsService();
  }

  /**
   * Get list of enumerators
   * GET /api/capi/enumerators/list
   */
  getEnumeratorList = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    try {
      logger.info('EnumeratorsController: Getting enumerator list', {
        query: req.query
      });

      // Validate query parameters
      const queryDto = plainToClass(EnumeratorListQueryDto, req.query);
      const errors = await validate(queryDto);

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

      // Get enumerator list from service
      const result = await this.enumeratorsService.getEnumeratorList(queryDto.limit);

      logger.info('EnumeratorsController: Enumerator list retrieved successfully', {
        totalCount: result.total_count
      });

      ResponseHelper.success(res, result, 'Enumerator list retrieved successfully');
    } catch (error) {
      logger.error('EnumeratorsController: Failed to get enumerator list', error);

      ResponseHelper.error(
        res,
        'Internal server error',
        500
      );
    }
  });
}

export const enumeratorsController = new EnumeratorsController();

