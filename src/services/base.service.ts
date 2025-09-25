/**
 * Base Service
 * PRIMARY USED IN PMT DASHBOARD - Common service functionality
 */

import { logger } from '@/utils/logger';

export abstract class BaseService {
  protected logError(method: string, error: any, context?: any): void {
    logger.error(`Service Error in ${method}:`, { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      context
    });
  }

  protected logInfo(message: string, context?: any): void {
    logger.info(message, context);
  }

  protected logDebug(method: string, message: string, context?: any): void {
    logger.info(`Service ${method} [DEBUG]: ${message}`, context);
  }

  protected validateBusinessRule(condition: boolean, errorMessage: string): void {
    if (!condition) {
      throw new Error(errorMessage);
    }
  }

  protected validateRequired(value: any, fieldName: string): void {
    if (value === undefined || value === null || value === '') {
      throw new Error(`${fieldName} is required`);
    }
  }

  protected sanitizeInput(value: string | undefined | null): string | null {
    if (!value) return null;
    return value.trim() || null;
  }

  protected calculatePercentage(numerator: number, denominator: number): number {
    if (denominator === 0) return 0;
    return Math.round((numerator / denominator) * 100 * 100) / 100; // Round to 2 decimal places
  }

  protected formatDate(date: Date | string): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  protected formatDateTime(date: Date | string): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString();
  }

  protected generateUniqueId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  protected async executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        if (attempt === maxRetries) {
          break;
        }
        
        this.logInfo(`Attempt ${attempt} failed, retrying in ${delayMs}ms`, {
          error: lastError.message,
          attempt,
          maxRetries
        });
        
        await this.delay(delayMs);
        delayMs *= 2; // Exponential backoff
      }
    }
    
    throw lastError!;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected handleServiceError(error: any, method: string, context?: any): never {
    this.logError(method, error, context);
    
    if (error instanceof Error) {
      // Re-throw known errors
      throw error;
    } else {
      // Wrap unknown errors
      throw new Error(`Service error in ${method}: ${error?.message || 'Unknown error'}`);
    }
  }
}
