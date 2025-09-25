/**
 * Base Repository
 * PRIMARY USED IN PMT DASHBOARD - Common repository functionality
 */

import { logger } from '@/utils/logger';
import { executeQuery, executeQueryOne, executeInsert, executeUpdate, executeDelete } from '@/database/mysql';

export abstract class BaseRepository {
  protected logError(method: string, error: any, context?: any): void {
    logger.error(`Repository Error in ${method}:`, { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      context
    });
  }

  protected logInfo(method: string, message: string, context?: any): void {
    logger.info(`Repository ${method}: ${message}`, context);
  }

  protected logDebug(method: string, message: string, context?: any): void {
    logger.info(`Repository ${method} [DEBUG]: ${message}`, context);
  }

  protected handleDatabaseError(error: any, method: string): never {
    this.logError(method, error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      throw new Error('Duplicate entry found');
    } else if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new Error('Referenced record not found');
    } else if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new Error('Cannot delete referenced record');
    } else {
      throw new Error(`Database error in ${method}`);
    }
  }

  protected validateId(id: any, fieldName: string = 'ID'): number {
    if (!id) {
      throw new Error(`${fieldName} is required`);
    }

    const parsedId = typeof id === 'string' ? parseInt(id, 10) : id;
    
    if (isNaN(parsedId) || parsedId <= 0) {
      throw new Error(`Invalid ${fieldName}: must be a positive number`);
    }

    return parsedId;
  }

  protected validateRequired(value: any, fieldName: string): void {
    if (value === undefined || value === null || value === '') {
      throw new Error(`${fieldName} is required`);
    }
  }

  protected sanitizeString(value: string | undefined | null): string | null {
    if (!value) return null;
    return value.trim() || null;
  }

  protected sanitizeNumber(value: any): number | null {
    if (value === undefined || value === null || value === '') return null;
    const parsed = typeof value === 'string' ? parseInt(value, 10) : value;
    return isNaN(parsed) ? null : parsed;
  }

  protected buildWhereClause(conditions: string[], params: any[]): string {
    if (conditions.length === 0) return '';
    return `WHERE ${conditions.join(' AND ')}`;
  }

  protected buildOrderByClause(orderBy: { field: string; direction: 'ASC' | 'DESC' }[]): string {
    if (orderBy.length === 0) return '';
    const clauses = orderBy.map(({ field, direction }) => `${field} ${direction}`);
    return `ORDER BY ${clauses.join(', ')}`;
  }

  protected buildLimitClause(limit?: number, offset?: number): string {
    if (!limit) return '';
    
    let clause = `LIMIT ${limit}`;
    if (offset && offset > 0) {
      clause += ` OFFSET ${offset}`;
    }
    
    return clause;
  }

  // Database query methods
  protected async executeQuery<T = any>(query: string, params?: any[]): Promise<T[]> {
    try {
      return await executeQuery<T>(query, params);
    } catch (error) {
      this.handleDatabaseError(error, 'executeQuery');
    }
  }

  protected async executeQueryOne<T = any>(query: string, params?: any[]): Promise<T | null> {
    try {
      return await executeQueryOne<T>(query, params);
    } catch (error) {
      this.handleDatabaseError(error, 'executeQueryOne');
    }
  }

  protected async executeInsert(query: string, params?: any[]): Promise<any> {
    try {
      return await executeInsert(query, params);
    } catch (error) {
      this.handleDatabaseError(error, 'executeInsert');
    }
  }

  protected async executeUpdate(query: string, params?: any[]): Promise<any> {
    try {
      return await executeUpdate(query, params);
    } catch (error) {
      this.handleDatabaseError(error, 'executeUpdate');
    }
  }

  protected async executeDelete(query: string, params?: any[]): Promise<any> {
    try {
      return await executeDelete(query, params);
    } catch (error) {
      this.handleDatabaseError(error, 'executeDelete');
    }
  }
}
