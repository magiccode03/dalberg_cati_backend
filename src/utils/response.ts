import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { MessageHelper } from '@/constants/messages';

/**
 * Response Helper Utility
 * 
 * Provides standardized response methods for consistent API responses
 */

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  requestId?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationOptions {
  page: number;
  limit: number;
  total: number;
}

/**
 * Generate request ID for tracking
 */
export function generateRequestId(): string {
  return `req_${Date.now().toString(36)}_${uuidv4().substring(0, 8)}`;
}

/**
 * Response Helper Class
 */
export class ResponseHelper {
  /**
   * Send success response
   */
  static success<T>(
    res: Response,
    data?: T,
    message?: string,
    statusCode: number = 200,
    requestId?: string
  ): void {
    const response: ApiResponse<T> = {
      success: true,
      ...(data !== undefined && { data }),
      message: message || MessageHelper.getGeneralSuccess('OPERATION_COMPLETED'),
      timestamp: new Date().toISOString(),
    };

    if (requestId) {
      response.requestId = requestId;
    }

    res.status(statusCode).json(response);
  }

  /**
   * Send error response
   */
  static error(
    res: Response,
    error: string,
    statusCode: number = 500,
    requestId?: string
  ): void {
    const response: ApiResponse = {
      success: false,
      error,
      timestamp: new Date().toISOString(),
    };

    if (requestId) {
      response.requestId = requestId;
    }

    res.status(statusCode).json(response);
  }

  /**
   * Send success response with pagination
   */
  static successWithPagination<T>(
    res: Response,
    data: T[],
    pagination: PaginationOptions,
    message?: string,
    requestId?: string
  ): void {
    const response: ApiResponse<T[]> = {
      success: true,
      data,
      message: message || MessageHelper.getGeneralSuccess('DATA_RETRIEVED'),
      timestamp: new Date().toISOString(),
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: Math.ceil(pagination.total / pagination.limit),
      },
    };

    if (requestId) {
      response.requestId = requestId;
    }

    res.json(response);
  }

  /**
   * Send created response
   */
  static created<T>(
    res: Response,
    data?: T,
    message?: string,
    requestId?: string
  ): void {
    this.success(res, data, message, 201, requestId);
  }

  /**
   * Send bad request response
   */
  static badRequest(
    res: Response,
    error?: string,
    requestId?: string
  ): void {
    this.error(
      res,
      error || MessageHelper.getGeneralError('BAD_REQUEST'),
      400,
      requestId
    );
  }

  /**
   * Send unauthorized response
   */
  static unauthorized(
    res: Response,
    error?: string,
    requestId?: string
  ): void {
    this.error(
      res,
      error || MessageHelper.getGeneralError('UNAUTHORIZED'),
      401,
      requestId
    );
  }

  /**
   * Send forbidden response
   */
  static forbidden(
    res: Response,
    error?: string,
    requestId?: string
  ): void {
    this.error(
      res,
      error || MessageHelper.getGeneralError('FORBIDDEN'),
      403,
      requestId
    );
  }

  /**
   * Send not found response
   */
  static notFound(
    res: Response,
    error?: string,
    requestId?: string
  ): void {
    this.error(
      res,
      error || MessageHelper.getGeneralError('NOT_FOUND'),
      404,
      requestId
    );
  }

  /**
   * Send conflict response
   */
  static conflict(
    res: Response,
    error?: string,
    requestId?: string
  ): void {
    this.error(
      res,
      error || MessageHelper.getGeneralError('CONFLICT'),
      409,
      requestId
    );
  }

  /**
   * Send internal server error response
   */
  static internalError(
    res: Response,
    error?: string,
    requestId?: string
  ): void {
    this.error(
      res,
      error || MessageHelper.getGeneralError('INTERNAL_SERVER_ERROR'),
      500,
      requestId
    );
  }

  /**
   * Send validation error response
   */
  static validationError(
    res: Response,
    message: string,
    errors?: any[] | string,
    requestId?: string
  ): void {
    const response: ApiResponse = {
      success: false,
      error: message,
      message: 'Validation failed',
      timestamp: new Date().toISOString(),
      requestId
    };

    if (errors) {
      if (Array.isArray(errors)) {
        response.error = JSON.stringify(errors);
      } else {
        response.error = errors;
      }
    }

    res.status(422).json(response);
  }

  /**
   * Send rate limit exceeded response
   */
  static rateLimitExceeded(
    res: Response,
    error?: string,
    requestId?: string
  ): void {
    this.error(
      res,
      error || MessageHelper.getGeneralError('RATE_LIMIT_EXCEEDED'),
      429,
      requestId
    );
  }

  /**
   * Send service unavailable response
   */
  static serviceUnavailable(
    res: Response,
    error?: string,
    requestId?: string
  ): void {
    this.error(
      res,
      error || MessageHelper.getGeneralError('SERVICE_UNAVAILABLE'),
      503,
      requestId
    );
  }

  /**
   * Send external service error response
   */
  static externalServiceError(
    res: Response,
    message: string,
    statusCode: number = 502,
    details?: any,
    requestId?: string
  ): void {
    const response: ApiResponse = {
      success: false,
      error: message,
      message: 'External service error',
      timestamp: new Date().toISOString(),
      requestId
    };

    if (details) {
      response.data = { details };
    }

    res.status(statusCode).json(response);
  }
}

/**
 * Express middleware to add request ID to all requests
 */
export function addRequestId(req: any, _res: Response, next: any): void {
  req.requestId = generateRequestId();
  next();
}

/**
 * Express middleware to handle async errors
 */
export function asyncHandler(fn: Function) {
  return (req: any, res: Response, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Global error handler middleware
 */
export function errorHandler(
  error: any,
  req: any,
  res: Response,
  _next: any
): void {
  const requestId = req.requestId || generateRequestId();
  
  // Log error
  console.error('Error:', {
    error: error.message,
    stack: error.stack,
    requestId,
    url: req.url,
    method: req.method,
  });

  // Handle specific error types
  if (error.name === 'ValidationError') {
    ResponseHelper.validationError(res, error.message, requestId);
  } else if (error.name === 'UnauthorizedError') {
    ResponseHelper.unauthorized(res, 'Authentication required', requestId);
  } else if (error.name === 'ForbiddenError') {
    ResponseHelper.forbidden(res, 'Insufficient permissions', requestId);
  } else if (error.name === 'NotFoundError') {
    ResponseHelper.notFound(res, error.message, requestId);
  } else if (error.name === 'ConflictError') {
    ResponseHelper.conflict(res, error.message, requestId);
  } else {
    ResponseHelper.internalError(res, undefined, requestId);
  }
}

export default ResponseHelper;
