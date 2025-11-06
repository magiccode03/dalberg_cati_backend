/**
 * GPS QC Controller
 * HTTP request handling for GPS Quality Control API
 */

import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { GpsQcService } from '@/services/qc/gps-qc.service';
import { GpsQcQueryDto } from '@/dto/qc/gps-qc.dto';
import { GpsQcPageQueryDto } from '@/dto/qc/gps-qc-page.dto';
import { GpsQcRejectQueryDto, GpsQcRejectAllQueryDto, GpsQcPassToNextStageQueryDto } from '@/dto/qc/gps-qc-reject.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

const gpsQcService = new GpsQcService();

/**
 * Get GPS QC records
 * Swagger documentation is in src/routes/qc/gps-qc.routes.ts
 */
export const getGpsQcRecords = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Getting GPS QC records', { query: req.query, user: req.user });

    // Transform and validate DTO using plainToClass to apply Transform decorators
    const queryDto = plainToClass(GpsQcQueryDto, req.query);

    const errors = await validate(queryDto);
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    // Get qc_id from query or user context
    const qc_id = req.query.qc_id ? Number(req.query.qc_id) : undefined;

    // Prepare filters
    const filters = {
      user_id: queryDto.user_id,
      interview_date: queryDto.interview_date,
      device_id: queryDto.device_id,
      page: queryDto.page || 1,
      limit: queryDto.limit || 20
    };

    const result = await gpsQcService.getGpsQcRecords(filters, qc_id);

    logger.info('GPS QC records retrieved successfully', {
      recordsCount: result.dataProvider.models.length,
      totalCount: result.dataProvider.pagination.total_count
    });

    return ResponseHelper.success(res, result, 'GPS QC records retrieved successfully');
  } catch (error: any) {
    logger.error('Error getting GPS QC records:', { error, query: req.query });

    if (error.message === 'You are Not Allowed to Perform GPS QC') {
      return ResponseHelper.forbidden(res, error.message);
    }

    next(error);
  }
};

/**
 * Get GPS QC page (detailed view with map)
 * Swagger documentation is in src/routes/qc/gps-qc.routes.ts
 */
export const getGpsQcPage = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Getting GPS QC page data', { query: req.query, user: req.user });

    // Transform and validate DTO
    const queryDto = plainToClass(GpsQcPageQueryDto, req.query);
    const errors = await validate(queryDto);

    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    // Validate at least one filter is provided
    if (!queryDto.ac_code && !queryDto.user_id && !queryDto.interview_date && !queryDto.device_id) {
      return ResponseHelper.badRequest(res, 'At least one filter (ac_code, user_id, interview_date, or device_id) must be provided');
    }

    // Get qc_id from query or user context
    const qc_id = req.query.qc_id ? Number(req.query.qc_id) : undefined;

    // Prepare filters
    const filters = {
      ac_code: queryDto.ac_code,
      user_id: queryDto.user_id,
      interview_date: queryDto.interview_date,
      device_id: queryDto.device_id,
      ps_code: queryDto.ps_code,
      status: queryDto.status
    };

    const result = await gpsQcService.getGpsQcPage(filters, qc_id);

    logger.info('GPS QC page data retrieved successfully', {
      gpsCount: result.gps_all.length,
      psCount: result.pscodes.length,
      totalInterview: result.total_interview
    });

    return ResponseHelper.success(res, result, 'GPS QC page data retrieved successfully');
  } catch (error: any) {
    logger.error('Error getting GPS QC page data:', { error, query: req.query });

    if (error.message === 'You are Not Allowed to Perform GPS QC') {
      return ResponseHelper.forbidden(res, error.message);
    }

    next(error);
  }
};

/**
 * Get interview detail for changestatus modal
 * Swagger documentation is in src/routes/qc/gps-qc.routes.ts
 */
export const getInterviewDetail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Getting interview detail', { query: req.query, user: req.user });

    const server_id = req.query.server_id ? Number(req.query.server_id) : undefined;

    if (!server_id) {
      return ResponseHelper.badRequest(res, 'server_id is required');
    }

    // Get qc_id from query or user context
    const qc_id = req.query.qc_id ? Number(req.query.qc_id) : undefined;

    const result = await gpsQcService.getInterviewDetail(server_id, qc_id);

    logger.info('Interview detail retrieved successfully', { server_id });

    return ResponseHelper.success(res, result, 'Interview detail retrieved successfully');
  } catch (error: any) {
    logger.error('Error getting interview detail:', { error, query: req.query });

    if (error.message === 'You are Not Allowed to Perform GPS QC') {
      return ResponseHelper.forbidden(res, error.message);
    }

    if (error.message === 'Interview not found') {
      return ResponseHelper.notFound(res, error.message);
    }

    next(error);
  }
};

/**
 * Reject a single interview
 * Swagger documentation is in src/routes/qc/gps-qc.routes.ts
 */
export const rejectInterview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Rejecting interview', { query: req.query, user: req.user });

    const queryDto = plainToClass(GpsQcRejectQueryDto, req.query);
    const errors = await validate(queryDto);

    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    // Get qc_id from query or user context
    const qc_id = req.query.qc_id ? Number(req.query.qc_id) : undefined;

    if (!qc_id) {
      return ResponseHelper.badRequest(res, 'qc_id is required');
    }

    const success = await gpsQcService.rejectInterview(queryDto.server_id, qc_id);

    if (success) {
      logger.info('Interview rejected successfully', { server_id: queryDto.server_id, qc_id });
      return ResponseHelper.success(res, { server_id: queryDto.server_id }, 'Interview Rejected');
    } else {
      return ResponseHelper.badRequest(res, 'Interview Not Rejected');
    }
  } catch (error: any) {
    logger.error('Error rejecting interview:', { error, query: req.query });

    if (error.message === 'You are Not Allowed to Perform GPS QC') {
      return ResponseHelper.forbidden(res, error.message);
    }

    next(error);
  }
};

/**
 * Reject all interviews matching criteria
 * Swagger documentation is in src/routes/qc/gps-qc.routes.ts
 */
export const rejectAllInterviews = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Rejecting all interviews', { query: req.query, user: req.user });

    const queryDto = plainToClass(GpsQcRejectAllQueryDto, req.query);
    const errors = await validate(queryDto);

    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    // Get qc_id from query or user context
    const qc_id = req.query.qc_id ? Number(req.query.qc_id) : undefined;

    if (!qc_id) {
      return ResponseHelper.badRequest(res, 'qc_id is required');
    }

    const params = {
      ac_code: queryDto.ac_code,
      user_id: queryDto.user_id,
      interview_date: queryDto.interview_date,
      device_id: queryDto.device_id,
      ps_code: queryDto.ps_code
    };

    const affectedRows = await gpsQcService.rejectAllInterviews(params, qc_id);

    logger.info('All interviews rejected successfully', { params, qc_id, affectedRows });

    return ResponseHelper.success(res, { affectedRows }, 'Interview Rejected Successfully.');
  } catch (error: any) {
    logger.error('Error rejecting all interviews:', { error, query: req.query });

    if (error.message === 'You are Not Allowed to Perform GPS QC') {
      return ResponseHelper.forbidden(res, error.message);
    }

    next(error);
  }
};

/**
 * Pass all interviews to next stage
 * Swagger documentation is in src/routes/qc/gps-qc.routes.ts
 */
export const passToNextStage = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Passing interviews to next stage', { query: req.query, user: req.user });

    const queryDto = plainToClass(GpsQcPassToNextStageQueryDto, req.query);
    const errors = await validate(queryDto);

    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    // Get qc_id from query or user context
    const qc_id = req.query.qc_id ? Number(req.query.qc_id) : undefined;

    if (!qc_id) {
      return ResponseHelper.badRequest(res, 'qc_id is required');
    }

    const params = {
      ac_code: queryDto.ac_code,
      user_id: queryDto.user_id,
      interview_date: queryDto.interview_date,
      device_id: queryDto.device_id,
      ps_code: queryDto.ps_code
    };

    const affectedRows = await gpsQcService.passToNextStage(params, qc_id);

    logger.info('Interviews passed to next stage successfully', { params, qc_id, affectedRows });

    return ResponseHelper.success(res, { affectedRows }, 'Interview Status Change Successfully.');
  } catch (error: any) {
    logger.error('Error passing interviews to next stage:', { error, query: req.query });

    if (error.message === 'You are Not Allowed to Perform GPS QC') {
      return ResponseHelper.forbidden(res, error.message);
    }

    next(error);
  }
};

