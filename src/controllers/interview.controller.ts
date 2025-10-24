/**
 * Interview Controller
 * HTTP request handlers for Interview table operations
 */

import { Request, Response } from 'express';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { InterviewService } from '@/services/interview.service';
import { InterviewQueryDto } from '@/dto/interview.dto';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { asyncHandler } from '@/utils/async-handler';

export class InterviewController {
  private service: InterviewService;

  constructor() {
    this.service = new InterviewService();
  }

  /**
   * Get interviews with filters and pagination
   */
  getInterviews = asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || 'unknown';
      
      // Transform and validate query parameters
      const queryDto = plainToClass(InterviewQueryDto, req.query);
      const errors = await validate(queryDto);

      if (errors.length > 0) {
        logger.warn('InterviewController: Validation errors', { errors, userId });
        return ResponseHelper.validationError(res, 'Invalid query parameters', errors);
      }

      // Convert DTO to filters object
      const filters = {
        status: queryDto.status,
        gps_qc_status: queryDto.gps_qc_status,
        audio_qc_status: queryDto.audio_qc_status,
        audio_qc_complete_date: queryDto.audio_qc_complete_date,
        gps_qc_assigned_date: queryDto.gps_qc_assigned_date,
        gps_qc_complete_date: queryDto.gps_qc_complete_date,
        audio_qc_assigned_date: queryDto.audio_qc_assigned_date,
        server_id: queryDto.server_id,
        ac_code: queryDto.ac_code,
        qc_id: queryDto.qc_id,
        ps_code: queryDto.ps_code,
        polling_station_no: queryDto.polling_station_no,
        gender: queryDto.gender,
        instance: queryDto.instance,
        master_polling_station: queryDto.master_polling_station,
        master_ac: queryDto.master_ac,
        columns: queryDto.columns,
        limit: queryDto.limit,
        page: queryDto.page,
        sort_by: queryDto.sort_by,
        sort_order: queryDto.sort_order
      };

      logger.info('InterviewController: Getting interviews', { filters, userId });

      // Get interviews from service
      const result = await this.service.getInterviews(filters);

      logger.info('InterviewController: Successfully retrieved interviews', {
        count: result.data.length,
        totalCount: result.pagination.total_count,
        page: result.pagination.current_page,
        userId
      });

      // Transform pagination to match ResponseHelper format
      const paginationOptions = {
        page: result.pagination.current_page,
        limit: result.pagination.page_size,
        total: result.pagination.total_count
      };
      
      return ResponseHelper.successWithPagination(res, result.data, paginationOptions, 'Interviews retrieved successfully');

    } catch (error) {
      logger.error('InterviewController: Error getting interviews', { 
        error: error.message, 
        userId: (req as any).user?.id || 'unknown' 
      });
      
      if (error.message.includes('Invalid')) {
        return ResponseHelper.badRequest(res, error.message);
      }
      
      return ResponseHelper.internalError(res, 'Failed to retrieve interviews');
    }
  });
}
