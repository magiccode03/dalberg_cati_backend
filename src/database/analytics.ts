import mysql from 'mysql2/promise';
import { databaseConfig } from '@/config/environment';
import { logger } from '@/utils/logger';

/**
 * Analytics database connection pool configuration
 */
// Connection options (passed to each connection)
const analyticsConnectionConfig = {
  host: databaseConfig.analytics.host,
  port: databaseConfig.analytics.port,
  user: databaseConfig.analytics.username,
  password: databaseConfig.analytics.password,
  database: databaseConfig.analytics.database,
  ssl: databaseConfig.analytics.ssl ? { rejectUnauthorized: false } : undefined,
  charset: 'utf8mb4',
  timezone: 'Z',
};

// Pool options (pool-specific, not passed to connections)
const analyticsPoolOptions = {
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  idleTimeout: 60000,
};

/**
 * Analytics database connection pool
 */
export const analyticsPool = mysql.createPool({
  ...analyticsConnectionConfig,
  ...analyticsPoolOptions
});

/**
 * Test analytics database connection
 */
export const testAnalyticsConnection = async (): Promise<boolean> => {
  try {
    const connection = await analyticsPool.getConnection();
    await connection.ping();
    connection.release();
    logger.info('Analytics database connection established successfully');
    return true;
  } catch (error) {
    logger.error('Failed to connect to analytics database:', { error });
    return false;
  }
};

/**
 * Execute a query and return results
 * Uses query() instead of execute() to avoid prepared statement limit issues
 */
export const executeAnalyticsQuery = async <T = unknown>(
  query: string,
  params: unknown[] = []
): Promise<T[]> => {
  try {
    // Use query() instead of execute() to avoid max_prepared_stmt_count limit
    // query() doesn't create prepared statements, so it won't hit the limit
    const [results] = await analyticsPool.query(query, params);
    return results as T[];
  } catch (error) {
    logger.error('Analytics query execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a query using query() instead of execute() (non-prepared statement)
 * Use this for queries that have issues with MySQL prepared statements
 */
export const executeAnalyticsQueryNonPrepared = async <T = unknown>(
  query: string,
  params: unknown[] = []
): Promise<T[]> => {
  try {
    const [results] = await analyticsPool.query(query, params);
    return results as T[];
  } catch (error) {
    logger.error('Analytics query (non-prepared) execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a query and return the first result
 */
export const executeAnalyticsQueryOne = async <T = unknown>(
  query: string,
  params: unknown[] = []
): Promise<T | null> => {
  try {
    const results = await executeAnalyticsQuery<T>(query, params);
    return results.length > 0 ? results[0] : null;
  } catch (error) {
    logger.error('Analytics query one execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute an insert query and return the insert ID and affected rows
 * Uses query() to avoid prepared statement limit, but still parameterized for safety
 */
export const executeAnalyticsInsert = async (
  query: string,
  params: unknown[] = []
): Promise<{ insertId: number; affectedRows: number }> => {
  try {
    // Use query() instead of execute() to avoid prepared statement limit
    // query() still uses parameterized queries for SQL injection protection
    const [result] = await analyticsPool.query(query, params) as any;
    return {
      insertId: result.insertId,
      affectedRows: result.affectedRows
    };
  } catch (error) {
    logger.error('Analytics insert execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute an update query and return the affected rows
 * Uses query() to avoid prepared statement limit, but still parameterized for safety
 */
export const executeAnalyticsUpdate = async (
  query: string,
  params: unknown[] = []
): Promise<{ affectedRows: number }> => {
  try {
    // Use query() instead of execute() to avoid prepared statement limit
    // query() still uses parameterized queries for SQL injection protection
    const [result] = await analyticsPool.query(query, params) as any;
    return {
      affectedRows: result.affectedRows
    };
  } catch (error) {
    logger.error('Analytics update execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a transaction
 */
export const executeAnalyticsTransaction = async <T>(
  callback: (connection: mysql.PoolConnection) => Promise<T>
): Promise<T> => {
  const connection = await analyticsPool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

/**
 * Close analytics database connection pool
 */
export const closeAnalyticsConnection = async (): Promise<void> => {
  try {
    await analyticsPool.end();
    logger.info('Analytics database connection pool closed');
  } catch (error) {
    logger.error('Failed to close analytics database connection pool:', { error });
  }
};
