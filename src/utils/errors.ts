import { MessageHelper } from '@/constants/messages';

/**
 * Custom Error Classes
 * 
 * Provides specific error types for better error handling and response formatting
 */

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly requestId?: string;

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    requestId?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.requestId = requestId || '';

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, requestId?: string) {
    super(message, 422, true, requestId);
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message?: string, requestId?: string) {
    super(
      message || MessageHelper.getGeneralError('UNAUTHORIZED'),
      401,
      true,
      requestId
    );
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message?: string, requestId?: string) {
    super(
      message || MessageHelper.getGeneralError('FORBIDDEN'),
      403,
      true,
      requestId
    );
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends AppError {
  constructor(message?: string, requestId?: string) {
    super(
      message || MessageHelper.getGeneralError('NOT_FOUND'),
      404,
      true,
      requestId
    );
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message?: string, requestId?: string) {
    super(
      message || MessageHelper.getGeneralError('CONFLICT'),
      409,
      true,
      requestId
    );
    this.name = 'ConflictError';
  }
}

export class RateLimitError extends AppError {
  constructor(message?: string, requestId?: string) {
    super(
      message || MessageHelper.getGeneralError('RATE_LIMIT_EXCEEDED'),
      429,
      true,
      requestId
    );
    this.name = 'RateLimitError';
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message?: string, requestId?: string) {
    super(
      message || MessageHelper.getGeneralError('SERVICE_UNAVAILABLE'),
      503,
      true,
      requestId
    );
    this.name = 'ServiceUnavailableError';
  }
}

// =============================================================================
// AUTHENTICATION ERRORS
// =============================================================================

export class AuthenticationError extends UnauthorizedError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('AUTH', 'AUTHENTICATION_REQUIRED'), requestId);
    this.name = 'AuthenticationError';
  }
}

export class InvalidCredentialsError extends UnauthorizedError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('AUTH', 'INVALID_CREDENTIALS'), requestId);
    this.name = 'InvalidCredentialsError';
  }
}

export class TokenExpiredError extends UnauthorizedError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('AUTH', 'TOKEN_EXPIRED'), requestId);
    this.name = 'TokenExpiredError';
  }
}

export class InvalidTokenError extends UnauthorizedError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('AUTH', 'INVALID_TOKEN'), requestId);
    this.name = 'InvalidTokenError';
  }
}

// =============================================================================
// USER MANAGEMENT ERRORS
// =============================================================================

export class UserNotFoundError extends NotFoundError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('USER', 'NOT_FOUND'), requestId);
    this.name = 'UserNotFoundError';
  }
}

export class UserAlreadyExistsError extends ConflictError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('USER', 'ALREADY_EXISTS'), requestId);
    this.name = 'UserAlreadyExistsError';
  }
}

export class InsufficientPermissionsError extends ForbiddenError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('USER', 'INSUFFICIENT_PERMISSIONS'), requestId);
    this.name = 'InsufficientPermissionsError';
  }
}

export class CannotDeleteSelfError extends ForbiddenError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('USER', 'CANNOT_DELETE_SELF'), requestId);
    this.name = 'CannotDeleteSelfError';
  }
}

export class CannotCreateHigherRoleError extends ForbiddenError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('USER', 'CANNOT_CREATE_HIGHER_ROLE'), requestId);
    this.name = 'CannotCreateHigherRoleError';
  }
}

// =============================================================================
// ROLE MANAGEMENT ERRORS
// =============================================================================

export class RoleNotFoundError extends NotFoundError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('ROLE', 'NOT_FOUND'), requestId);
    this.name = 'RoleNotFoundError';
  }
}

export class RoleAlreadyExistsError extends ConflictError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('ROLE', 'ALREADY_EXISTS'), requestId);
    this.name = 'RoleAlreadyExistsError';
  }
}

export class CannotDeleteRoleInUseError extends ConflictError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('ROLE', 'CANNOT_DELETE_IN_USE'), requestId);
    this.name = 'CannotDeleteRoleInUseError';
  }
}

// =============================================================================
// FEATURE MANAGEMENT ERRORS
// =============================================================================

export class FeatureNotFoundError extends NotFoundError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('FEATURE', 'NOT_FOUND'), requestId);
    this.name = 'FeatureNotFoundError';
  }
}

export class FeatureAlreadyExistsError extends ConflictError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('FEATURE', 'ALREADY_EXISTS'), requestId);
    this.name = 'FeatureAlreadyExistsError';
  }
}

// =============================================================================
// FILE MANAGEMENT ERRORS
// =============================================================================

export class FileNotFoundError extends NotFoundError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('FILE', 'NOT_FOUND'), requestId);
    this.name = 'FileNotFoundError';
  }
}

export class FileUploadError extends AppError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('FILE', 'UPLOAD_FAILED'), 500, true, requestId);
    this.name = 'FileUploadError';
  }
}

export class FileSizeExceededError extends ValidationError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getValidation('FILE', 'SIZE_TOO_LARGE'), requestId);
    this.name = 'FileSizeExceededError';
  }
}

export class InvalidFileTypeError extends ValidationError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('FILE', 'INVALID_TYPE'), requestId);
    this.name = 'InvalidFileTypeError';
  }
}

// =============================================================================
// DATABASE ERRORS
// =============================================================================

export class DatabaseError extends AppError {
  constructor(message?: string, requestId?: string) {
    super(message || 'Database operation failed', 500, true, requestId);
    this.name = 'DatabaseError';
  }
}

export class DatabaseConnectionError extends ServiceUnavailableError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('SYSTEM', 'DATABASE_CONNECTION_FAILED'), requestId);
    this.name = 'DatabaseConnectionError';
  }
}

export class CacheConnectionError extends ServiceUnavailableError {
  constructor(message?: string, requestId?: string) {
    super(message || MessageHelper.getError('SYSTEM', 'CACHE_CONNECTION_FAILED'), requestId);
    this.name = 'CacheConnectionError';
  }
}

export class ExternalServiceError extends AppError {
  public readonly details?: any;

  constructor(message: string, statusCode: number = 502, details?: any, requestId?: string) {
    super(message, statusCode, true, requestId);
    this.name = 'ExternalServiceError';
    this.details = details;
  }
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Check if error is operational (expected) or programming error
 */
export function isOperationalError(error: Error): boolean {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
}

/**
 * Convert error to AppError if it's not already
 */
export function toAppError(error: any, requestId?: string): AppError {
  if (error instanceof AppError) {
    return error;
  }

  // Handle specific error types
  if (error.code === 'ER_DUP_ENTRY') {
    return new ConflictError('Duplicate entry found', requestId);
  }

  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return new NotFoundError('Referenced record not found', requestId);
  }

  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return new ConflictError('Cannot delete record that is referenced by other records', requestId);
  }

  // Default to internal server error
  return new AppError(
    error.message || 'An unexpected error occurred',
    500,
    false,
    requestId
  );
}

export default AppError;
