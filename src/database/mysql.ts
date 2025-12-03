import mysql from 'mysql2/promise';
import { databaseConfig } from '@/config/environment';
import { logger } from '@/utils/logger';

/**
 * MySQL connection pool configuration
 */
// Connection options (passed to each connection)
const mysqlConnectionConfig = {
  host: databaseConfig.mysql.host,
  port: databaseConfig.mysql.port,
  user: databaseConfig.mysql.username,
  password: databaseConfig.mysql.password,
  database: databaseConfig.mysql.database,
  ssl: databaseConfig.mysql.ssl ? { rejectUnauthorized: false } : false,
  charset: 'utf8mb4',
  timezone: 'Z',
};

// Pool options (pool-specific, not passed to connections)
const mysqlPoolOptions = {
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  idleTimeout: 60000,
};

/**
 * MySQL connection pool
 */
export const mysqlPool = mysql.createPool({
  ...mysqlConnectionConfig,
  ...mysqlPoolOptions,
  ssl: mysqlConnectionConfig.ssl ? { rejectUnauthorized: false } : undefined
});

// Add connection event handlers for better monitoring
mysqlPool.on('connection', (connection) => {
  logger.info('New MySQL connection established', { threadId: connection.threadId });
});

// Test the connection pool
mysqlPool.getConnection()
  .then((connection) => {
    logger.info('MySQL pool connection test successful', { threadId: connection.threadId });
    connection.release();
  })
  .catch((err) => {
    logger.error('Failed to get connection from pool:', { error: err.message });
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
  const maxRetries = 3;
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Use query instead of execute to avoid prepared statement issues
      const [rows] = await mysqlPool.query(query, params);
      return rows as T[];
    } catch (error: any) {
      lastError = error;
      
      // If it's a connection error and we have retries left, wait and retry
      if ((error.code === 'ECONNRESET' || error.code === 'PROTOCOL_CONNECTION_LOST') && attempt < maxRetries) {
        logger.warn(`MySQL query failed (attempt ${attempt}/${maxRetries}), retrying...`, { 
          error: error.message, 
          code: error.code,
          query: query.substring(0, 100) + '...' 
        });
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
        continue;
      }
      
      logger.error('MySQL query execution failed:', { query, params, error, attempt });
      throw error;
    }
  }
  
  throw lastError;
};

/**
 * Execute a query and return the first result
 */
export const executeQueryOne = async <T = any>(
  query: string,
  params: unknown[] = []
): Promise<T | null> => {
  const maxRetries = 3;
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Use query instead of execute to avoid prepared statement issues
      const [rows] = await mysqlPool.query(query, params);
      const results = rows as T[];
      return results.length > 0 ? results[0] : null;
    } catch (error: any) {
      lastError = error;
      
      // If it's a connection error and we have retries left, wait and retry
      if ((error.code === 'ECONNRESET' || error.code === 'PROTOCOL_CONNECTION_LOST') && attempt < maxRetries) {
        logger.warn(`MySQL query failed (attempt ${attempt}/${maxRetries}), retrying...`, { 
          error: error.message, 
          code: error.code,
          query: query.substring(0, 100) + '...' 
        });
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
        continue;
      }
      
      logger.error('MySQL query execution failed:', { query, params, error, attempt });
      throw error;
    }
  }
  
  throw lastError;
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
