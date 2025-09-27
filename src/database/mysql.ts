import mysql from 'mysql2/promise';
import { databaseConfig } from '@/config/environment';
import { logger } from '@/utils/logger';

/**
 * MySQL connection pool configuration
 */
const mysqlConfig = {
  host: databaseConfig.mysql.host,
  port: databaseConfig.mysql.port,
  user: databaseConfig.mysql.username,
  password: databaseConfig.mysql.password,
  database: databaseConfig.mysql.database,
  ssl: databaseConfig.mysql.ssl ? { rejectUnauthorized: false } : false,
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
  charset: 'utf8mb4',
  timezone: 'Z',
};

/**
 * MySQL connection pool
 */
export const mysqlPool = mysql.createPool({
  ...mysqlConfig,
  ssl: mysqlConfig.ssl ? { rejectUnauthorized: false } : undefined
});

/**
 * Test MySQL connection
 */
export const testMySQLConnection = async (): Promise<boolean> => {
  try {
    const connection = await mysqlPool.getConnection();
    await connection.ping();
    connection.release();
    logger.info('MySQL connection established successfully');
    return true;
  } catch (error) {
    logger.error('Failed to connect to MySQL:', error);
    return false;
  }
};

/**
 * Execute a query with parameters
 */
export const executeQuery = async <T = unknown>(
  query: string,
  params: unknown[] = []
): Promise<T[]> => {
  try {
    const [rows] = await mysqlPool.execute(query, params);
    return rows as T[];
  } catch (error) {
    logger.error('MySQL query execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a query and return the first result
 */
export const executeQueryOne = async <T = any>(
  query: string,
  params: unknown[] = []
): Promise<T | null> => {
  try {
    const [rows] = await mysqlPool.execute(query, params);
    const results = rows as T[];
    return results.length > 0 ? results[0] : null;
  } catch (error) {
    logger.error('MySQL query execution failed:', { query, params, error });
    throw error;
  }
};


export const executeInsert = async (
  query: string,
  params: unknown[] = []
): Promise<{ insertId: number; affectedRows: number }> => {
  try {
    const [result] = await mysqlPool.execute(query, params) as any;
    return {
      insertId: result.insertId,
      affectedRows: result.affectedRows
    };
  } catch (error) {
    logger.error('MySQL insert execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute an update query
 */
export const executeUpdate = async (
  query: string,
  params: unknown[] = []
): Promise<{ affectedRows: number }> => {
  try {
    const [result] = await mysqlPool.execute(query, params) as any;
    return {
      affectedRows: result.affectedRows
    };
  } catch (error) {
    logger.error('MySQL update execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a delete query
 */
export const executeDelete = async (
  query: string,
  params: unknown[] = []
): Promise<{ affectedRows: number }> => {
  try {
    const [result] = await mysqlPool.execute(query, params) as any;
    return {
      affectedRows: result.affectedRows
    };
  } catch (error) {
    logger.error('MySQL delete execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a transaction
 */
export const executeTransaction = async <T>(
  callback: (connection: mysql.PoolConnection) => Promise<T>
): Promise<T> => {
  const connection = await mysqlPool.getConnection();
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
 * Close MySQL connection pool
 */
export const closeMySQLConnection = async (): Promise<void> => {
  try {
    await mysqlPool.end();
    logger.info('MySQL connection pool closed');
  } catch (error) {
    logger.error('Error closing MySQL connection pool:', error);
  }
};
