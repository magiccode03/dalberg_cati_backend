import { Response } from 'express';
import { ClickToCallService } from '@/services/click-to-call.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { ValidationError, ExternalServiceError } from '@/utils/errors';
import { ClickToCallDto, ClickToCallWithTypesDto, PhoneValidationDto } from '@/dto/click-to-call.dto';
import { IClickToCallRequest, IClickToCallPhoneRequest } from '@/interfaces/click-to-call.interfaces';
import { AuthenticatedRequest } from '@/types';

/**
 * Click-to-Call Controller
 * Handles click-to-call API requests and integrates with Sarv API
 */
export class ClickToCallController {
  private readonly service: ClickToCallService;

  constructor() {
    this.service = new ClickToCallService();
  }

  /**
   * Initiate a click-to-call request
   */
  initiateCall = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { from, to } = req.body as ClickToCallDto;

      logger.info('Click-to-call request received', {
        from,
        to,
        userId: req.user?.id,
        ip: req.ip
      });

      // Validate request body
      if (!from || !to) {
        ResponseHelper.badRequest(res, 'From and to phone numbers are required');
        return;
      }

      // Prepare request object
      const request: IClickToCallPhoneRequest = {
        from,
        to
      };

      // Initiate the call
      const result = await this.service.initiateCall(request);
      console.log('result', result);
      // Prepare response based on Sarv API response
      const response = {
        success: result.status === 'success',
        message: result.message,
        data: {
          callId: (result as any).callId || `call_${Date.now()}`,
          status: result.status,
          from,
          to,
          timestamp: new Date().toISOString()
        },
        ...(result.status === 'error' && {
          error: {
            code: result.code || 500,
            message: result.message,
            details: result.data
          }
        })
      };

      // Log the result
      if (response.success) {
        logger.info('Click-to-call initiated successfully', {
          from,
          to,
          callId: response.data.callId,
          userId: req.user?.id
        });
      } else {
        logger.warn('Click-to-call failed', {
          from,
          to,
          error: response.error,
          userId: req.user?.id
        });
      }

      ResponseHelper.success(res, response.data, response.message, response.success ? 200 : 400);

    } catch (error) {
      logger.error('Error in click-to-call initiation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        body: req.body,
        userId: req.user?.id,
        ip: req.ip
      });

      if (error instanceof ValidationError) {
        ResponseHelper.badRequest(res, error.message);
      } else if (error instanceof ExternalServiceError) {
        ResponseHelper.externalServiceError(res, error.message, error.statusCode, error.details);
      } else {
        ResponseHelper.internalError(res, 'Failed to initiate click-to-call request');
      }
    }
  };

  /**
   * Initiate a click-to-call request with types
   */
  initiateCallWithTypes = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { from, to, fromType, toType } = req.body as ClickToCallWithTypesDto;

      logger.info('Click-to-call request with types received', {
        from,
        to,
        fromType,
        toType,
        userId: req.user?.id,
        ip: req.ip
      });

      // Validate request body
      if (from === undefined || to === undefined) {
        ResponseHelper.badRequest(res, 'From and to are required');
        return;
      }

      // Prepare request object
      const request: IClickToCallRequest = {
        from,
        to,
        fromType,
        toType
      };

      // Initiate the call
      const result = await this.service.initiateCallWithTypes(request);

      // Prepare response based on Sarv API response
      const response = {
        success: result.status === 'success',
        message: result.message,
        data: {
          callId: (result as any).callId || `call_${Date.now()}`,
          status: result.status,
          from,
          to,
          fromType,
          toType,
          timestamp: new Date().toISOString()
        },
        ...(result.status === 'error' && {
          error: {
            code: result.code || 500,
            message: result.message,
            details: result.data
          }
        })
      };

      // Log the result
      if (response.success) {
        logger.info('Click-to-call with types initiated successfully', {
          from,
          to,
          fromType,
          toType,
          callId: response.data.callId,
          userId: req.user?.id
        });
      } else {
        logger.warn('Click-to-call with types failed', {
          from,
          to,
          fromType,
          toType,
          error: response.error,
          userId: req.user?.id
        });
      }

      ResponseHelper.success(res, response.data, response.message, response.success ? 200 : 400);

    } catch (error) {
      logger.error('Error in click-to-call with types initiation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        body: req.body,
        userId: req.user?.id,
        ip: req.ip
      });

      if (error instanceof ValidationError) {
        ResponseHelper.badRequest(res, error.message);
      } else if (error instanceof ExternalServiceError) {
        ResponseHelper.externalServiceError(res, error.message, error.statusCode, error.details);
      } else {
        ResponseHelper.internalError(res, 'Failed to initiate click-to-call request');
      }
    }
  };

  /**
   * Validate a phone number
   */
  validatePhone = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { phone } = req.body as PhoneValidationDto;

      logger.info('Phone validation request received', {
        phone,
        userId: req.user?.id,
        ip: req.ip
      });

      // Validate phone number
      const result = await this.service.validatePhone(phone);

      if (result.isValid) {
        logger.info('Phone number validation successful', {
          phone,
          formatted: result.formatted,
          userId: req.user?.id
        });
      } else {
        logger.warn('Phone number validation failed', {
          phone,
          error: result.error,
          userId: req.user?.id
        });
      }

      ResponseHelper.success(res, result, result.isValid ? 'Phone number is valid' : 'Invalid phone number format', 200);

    } catch (error) {
      logger.error('Error in phone validation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        body: req.body,
        userId: req.user?.id,
        ip: req.ip
      });

      ResponseHelper.internalError(res, 'Failed to validate phone number');
    }
  };

  /**
   * Get click-to-call statistics
   */
  getStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { date_from, date_to } = req.query;

      logger.info('Click-to-call statistics request received', {
        date_from,
        date_to,
        userId: req.user?.id,
        ip: req.ip
      });

      const dateFrom = date_from ? new Date(date_from as string) : undefined;
      const dateTo = date_to ? new Date(date_to as string) : undefined;

      const stats = await this.service.getStats(dateFrom, dateTo);

      ResponseHelper.success(res, stats, MessageHelper.getSuccess('CLICK_TO_CALL', 'STATS_RETRIEVED'), 200);

    } catch (error) {
      logger.error('Error getting click-to-call statistics', {
        error: error instanceof Error ? error.message : 'Unknown error',
        query: req.query,
        userId: req.user?.id,
        ip: req.ip
      });

      ResponseHelper.internalError(res, MessageHelper.getError('CLICK_TO_CALL', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Get call history
   */
  getCallHistory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const {
        from,
        to,
        status,
        date_from,
        date_to,
        user_id,
        page = 1,
        limit = 10,
        sort_by = 'timestamp',
        sort_order = 'DESC'
      } = req.query;

      logger.info('Call history request received', {
        query: req.query,
        userId: req.user?.id,
        ip: req.ip
      });

      // Build filters
      const filters = {
        from: from as string,
        to: to as string,
        status: status as string,
        date_from: date_from ? new Date(date_from as string) : undefined,
        date_to: date_to ? new Date(date_to as string) : undefined,
        user_id: user_id ? parseInt(user_id as string) : undefined,
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
        sort_by: sort_by as string,
        sort_order: sort_order as 'ASC' | 'DESC'
      };

      const history = await this.service.getCallHistory(filters);

      ResponseHelper.successWithPagination(res, history, {
        page: filters.page,
        limit: filters.limit,
        total: history.length
      }, MessageHelper.getSuccess('CLICK_TO_CALL', 'HISTORY_RETRIEVED'));

    } catch (error) {
      logger.error('Error getting call history', {
        error: error instanceof Error ? error.message : 'Unknown error',
        query: req.query,
        userId: req.user?.id,
        ip: req.ip
      });

      ResponseHelper.internalError(res, MessageHelper.getError('CLICK_TO_CALL', 'INTERNAL_ERROR'));
    }
  };

  /**
   * Health check for click-to-call service
   */
  healthCheck = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const healthData = {
        status: 'healthy',
        service: 'click-to-call',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        config: {
          baseUrl: process.env.SARV_CTC_BASE_URL ? 'configured' : 'missing',
          userId: process.env.SARV_CTC_USER_ID ? 'configured' : 'missing',
          token: process.env.SARV_CTC_TOKEN ? 'configured' : 'missing'
        }
      };

      ResponseHelper.success(res, healthData, 'Click-to-call service is healthy', 200);

    } catch (error) {
      logger.error('Error in click-to-call health check', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      ResponseHelper.internalError(res, 'Health check failed');
    }
  };

  /**
   * Test phone number formatting
   */
  testPhoneFormatting = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { phone } = req.body;

      if (!phone) {
        ResponseHelper.badRequest(res, 'Phone number is required');
        return;
      }

      logger.info('Phone formatting test request received', {
        phone,
        userId: req.user?.id,
        ip: req.ip
      });

      const isValid = this.service.validatePhoneNumber(phone);
      let formatted = '';
      let error = '';

      if (isValid) {
        try {
          formatted = this.service.formatPhoneNumber(phone);
        } catch (formatError) {
          error = formatError instanceof Error ? formatError.message : 'Formatting error';
        }
      } else {
        error = 'Invalid phone number format';
      }

      const result = {
        original: phone,
        isValid,
        formatted,
        error: error || undefined
      };

      ResponseHelper.success(res, result, 'Phone formatting test completed', 200);

    } catch (error) {
      logger.error('Error in phone formatting test', {
        error: error instanceof Error ? error.message : 'Unknown error',
        body: req.body,
        userId: req.user?.id,
        ip: req.ip
      });

      ResponseHelper.internalError(res, 'Failed to test phone formatting');
    }
  };
}
