/**
 * Enhanced Error Handler
 * PRIMARY USED IN PMT DASHBOARD - Centralized error handling with proper error classes
 */

import { Request, Response, NextFunction } from 'express';
import { ResponseHelper } from './response';
import { logger } from './logger';

/**
 * Custom error classes for better error handling
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly timestamp: string;
  public readonly requestId?: string;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true, requestId?: string) {
    super(message);
    
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.timestamp = new Date().toISOString();
    this.requestId = requestId;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  public readonly validationErrors: any[];

  constructor(message: string, validationErrors: any[] = [], requestId?: string) {
    super(message, 400, true, requestId);
    this.validationErrors = validationErrors;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, requestId?: string) {
    super(`${resource} not found`, 404, true, requestId);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized access', requestId?: string) {
    super(message, 401, true, requestId);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden access', requestId?: string) {
    super(message, 403, true, requestId);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, requestId?: string) {
    super(message, 409, true, requestId);
  }
}

export class DatabaseError extends AppError {
  public readonly originalError: any;

  constructor(message: string, originalError?: any, requestId?: string) {
    super(message, 500, false, requestId);
    this.originalError = originalError;
  }
}

export class BusinessLogicError extends AppError {
  constructor(message: string, requestId?: string) {
    super(message, 422, true, requestId);
  }
}

/**
 * Global error handling middleware
 */
export const globalErrorHandler = (
  error: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log the error
  logger.error('Global Error Handler:', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    query: req.query,
    params: req.params,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    timestamp: new Date().toISOString()
  });

  // Handle different types of errors
  if (error instanceof ValidationError) {
    ResponseHelper.validationError(res, error.message, error.validationErrors);
    return;
  }

  if (error instanceof AppError) {
    ResponseHelper.error(res, error.message, error.statusCode, error.requestId);
    return;
  }

  // Handle database errors
  if (error.name === 'QueryFailedError' || error.name === 'EntityNotFoundError') {
    ResponseHelper.error(res, 'Database operation failed', 500);
    return;
  }

  // Handle validation errors from class-validator
  if (error.name === 'ValidationError') {
    ResponseHelper.validationError(res, 'Validation failed', [error.message]);
    return;
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    ResponseHelper.error(res, 'Invalid token', 401);
    return;
  }

  if (error.name === 'TokenExpiredError') {
    ResponseHelper.error(res, 'Token expired', 401);
    return;
  }

  // Handle syntax errors (including JSON parsing errors)
  if (error.name === 'SyntaxError') {
    if (error.message.includes('JSON')) {
      ResponseHelper.error(res, 'Invalid JSON format in request body. Please check your JSON syntax.', 400);
    } else {
      ResponseHelper.error(res, 'Invalid request format', 400);
    }
    return;
  }

  // Default server error
  ResponseHelper.error(res, 'Internal server error', 500);
};

/**
 * Async error wrapper to catch async errors
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 404 handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const error = new NotFoundError(`Route ${req.originalUrl} not found`);
  next(error);
};

/**
 * Error handler for unhandled promise rejections
 */
export const handleUnhandledRejection = (reason: any, promise: Promise<any>): void => {
  logger.error('Unhandled Promise Rejection:', {
    reason: reason instanceof Error ? reason.message : reason,
    stack: reason instanceof Error ? reason.stack : undefined,
    promise: promise.toString(),
    timestamp: new Date().toISOString()
  });
};

/**
 * Error handler for uncaught exceptions
 */
export const handleUncaughtException = (error: Error): void => {
  logger.error('Uncaught Exception:', {
    error: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  });

  // Exit the process after logging
  process.exit(1);
};

/**
 * Utility function to create operational errors
 */
export const createOperationalError = (message: string, statusCode: number = 500): AppError => {
  return new AppError(message, statusCode, true);
};

/**
 * Utility function to create programming errors
 */
export const createProgrammingError = (message: string): AppError => {
  return new AppError(message, 500, false);
};
