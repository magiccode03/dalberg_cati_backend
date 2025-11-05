/**
 * Validation Middleware
 * PRIMARY USED IN PMT DASHBOARD - Request validation using DTOs
 */

import { Request, Response, NextFunction } from 'express';
import { plainToClass, ClassConstructor } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';

/**
 * Validation middleware factory that creates middleware for specific DTO classes
 */
export function validateDto<T extends object>(dtoClass: ClassConstructor<T>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Transform the request body/query to DTO instance
      const dto = plainToClass(dtoClass, req.method === 'GET' ? req.query : req.body);
      
      // Validate the DTO
      const errors = await validate(dto as object);
      
      if (errors.length > 0) {
        const validationErrors = formatValidationErrors(errors);
        
        logger.warn('Validation failed', {
          path: req.path,
          method: req.method,
          errors: validationErrors,
          body: req.body,
          query: req.query
        });
        
        return ResponseHelper.validationError(res, 'Validation failed', validationErrors);
      }
      
      // Replace the request body/query with the validated and transformed DTO
      if (req.method === 'GET') {
        req.query = dto as any;
      } else {
        req.body = dto as any;
      }
      
      next();
    } catch (error) {
      logger.error('Validation middleware error:', { error, path: req.path });
      return ResponseHelper.error(res, 'Validation error', 500);
    }
  };
}

/**
 * Format validation errors for response
 */
function formatValidationErrors(errors: ValidationError[]): any[] {
  return errors.map(error => ({
    field: error.property,
    value: error.value,
    constraints: error.constraints,
    children: error.children?.length > 0 ? formatValidationErrors(error.children) : undefined
  }));
}

/**
 * Middleware to validate query parameters specifically
 */
export function validateQuery<T extends object>(dtoClass: ClassConstructor<T>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = plainToClass(dtoClass, req.query);
      const errors = await validate(dto as object);
      
      if (errors.length > 0) {
        const validationErrors = formatValidationErrors(errors);
        
        logger.warn('Query validation failed', {
          path: req.path,
          method: req.method,
          errors: validationErrors,
          query: req.query
        });
        
        return ResponseHelper.validationError(res, 'Query validation failed', validationErrors);
      }
      
      req.query = dto as any;
      next();
    } catch (error) {
      logger.error('Query validation middleware error:', { error, path: req.path });
      return ResponseHelper.error(res, 'Query validation error', 500);
    }
  };
}

/**
 * Middleware to validate request body specifically
 */
export function validateBody<T extends object>(dtoClass: ClassConstructor<T>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Save raw body before transformation to preserve null values
      const rawBody = JSON.parse(JSON.stringify(req.body));
      const dto = plainToClass(dtoClass, req.body);
      const errors = await validate(dto as object);
      
      if (errors.length > 0) {
        const validationErrors = formatValidationErrors(errors);
        
        logger.warn('Body validation failed', {
          path: req.path,
          method: req.method,
          errors: validationErrors,
          body: req.body
        });
        
        return ResponseHelper.validationError(res, 'Body validation failed', validationErrors);
      }
      
      // Store raw body for potential null value restoration
      (req as any).rawBody = rawBody;
      req.body = dto as any;
      next();
    } catch (error) {
      logger.error('Body validation middleware error:', { error, path: req.path });
      return ResponseHelper.error(res, 'Body validation error', 500);
    }
  };
}

/**
 * Middleware to validate route parameters
 */
export function validateParams<T extends object>(dtoClass: ClassConstructor<T>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = plainToClass(dtoClass, req.params);
      const errors = await validate(dto as object);
      
      if (errors.length > 0) {
        const validationErrors = formatValidationErrors(errors);
        
        logger.warn('Params validation failed', {
          path: req.path,
          method: req.method,
          errors: validationErrors,
          params: req.params
        });
        
        return ResponseHelper.validationError(res, 'Params validation failed', validationErrors);
      }
      
      req.params = dto as any;
      next();
    } catch (error) {
      logger.error('Params validation middleware error:', { error, path: req.path });
      return ResponseHelper.error(res, 'Params validation error', 500);
    }
  };
}

/**
 * Custom validation for specific business rules
 */
export function validateBusinessRules(rules: Array<{
  condition: () => boolean;
  message: string;
}>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      for (const rule of rules) {
        if (!rule.condition()) {
          logger.warn('Business rule validation failed', {
            path: req.path,
            method: req.method,
            message: rule.message,
            body: req.body,
            query: req.query
          });
          
          return ResponseHelper.validationError(res, rule.message);
        }
      }
      
      next();
    } catch (error) {
      logger.error('Business rule validation error:', { error, path: req.path });
      return ResponseHelper.error(res, 'Business rule validation error', 500);
    }
  };
}

/**
 * Sanitize input middleware
 */
export function sanitizeInput(req: Request, res: Response, next: NextFunction) {
  try {
    // Sanitize query parameters
    if (req.query) {
      for (const key in req.query) {
        if (typeof req.query[key] === 'string') {
          req.query[key] = (req.query[key] as string).trim();
        }
      }
    }
    
    // Sanitize body parameters
    if (req.body) {
      sanitizeObject(req.body);
    }
    
    // Sanitize params
    if (req.params) {
      sanitizeObject(req.params);
    }
    
    next();
  } catch (error) {
    logger.error('Input sanitization error:', { error, path: req.path });
    return ResponseHelper.error(res, 'Input sanitization error', 500);
  }
}

/**
 * Recursively sanitize object properties
 */
function sanitizeObject(obj: any): void {
  if (typeof obj !== 'object' || obj === null) return;
  
  for (const key in obj) {
    if (typeof obj[key] === 'string') {
      obj[key] = obj[key].trim();
    } else if (typeof obj[key] === 'object') {
      sanitizeObject(obj[key]);
    }
  }
}
