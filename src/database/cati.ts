import mysql from 'mysql2/promise';
import { databaseConfig } from '@/config/environment';
import { logger } from '@/utils/logger';

/**
 * CATI database connection pool configuration
 */
// Connection options (passed to each connection)
const catiConnectionConfig = {
  host: databaseConfig.cati.host,
  port: databaseConfig.cati.port,
  user: databaseConfig.cati.username,
  password: databaseConfig.cati.password,
  database: databaseConfig.cati.database,
  ssl: databaseConfig.cati.ssl ? { rejectUnauthorized: false } : undefined,
  charset: 'utf8mb4',
  timezone: 'Z',
};

// Pool options (pool-specific, not passed to connections)
const catiPoolOptions = {
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  idleTimeout: 60000,
};

/**
 * CATI database connection pool
 */
export const catiPool = mysql.createPool({
  ...catiConnectionConfig,
  ...catiPoolOptions
});

/**
 * Test CATI database connection
 */
export const testCatiConnection = async (): Promise<boolean> => {
  try {
    const connection = await catiPool.getConnection();
    await connection.ping();
    connection.release();
    logger.info('CATI database connection established successfully');
    return true;
  } catch (error) {
    logger.error('Failed to connect to CATI database:', { error });
    return false;
  }
};

/**
 * Execute a query and return results
 */
export const executeCatiQuery = async <T = unknown>(
  query: string,
  params: unknown[] = []
): Promise<T[]> => {
  try {
    const [results] = await catiPool.query(query, params);
    return results as T[];
  } catch (error) {
    logger.error('CATI query execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a query and return the first result
 */
export const executeCatiQueryOne = async <T = unknown>(
  query: string,
  params: unknown[] = []
): Promise<T | null> => {
  try {
    const results = await executeCatiQuery<T>(query, params);
    return results.length > 0 ? results[0] : null;
  } catch (error) {
    logger.error('CATI query one execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute an insert query and return the insert ID and affected rows
 */
export const executeCatiInsert = async (
  query: string,
  params: unknown[] = []
): Promise<{ insertId: number; affectedRows: number }> => {
  try {
    const [result] = await catiPool.query(query, params) as any;
    return {
      insertId: result.insertId,
      affectedRows: result.affectedRows
    };
  } catch (error) {
    logger.error('CATI insert execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute an update query and return affected rows
 */
export const executeCatiUpdate = async (
  query: string,
  params: unknown[] = []
): Promise<{ affectedRows: number; changedRows: number }> => {
  try {
    const [result] = await catiPool.query(query, params) as any;
    return {
      affectedRows: result.affectedRows,
      changedRows: result.changedRows
    };
  } catch (error) {
    logger.error('CATI update execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a delete query and return affected rows
 */
export const executeCatiDelete = async (
  query: string,
  params: unknown[] = []
): Promise<{ affectedRows: number }> => {
  try {
    const [result] = await catiPool.query(query, params) as any;
    return {
      affectedRows: result.affectedRows
    };
  } catch (error) {
    logger.error('CATI delete execution failed:', { query, params, error });
    throw error;
  }
};

/**
 * Execute a transaction
 */
export const executeCatiTransaction = async <T>(
  callback: (connection: mysql.PoolConnection) => Promise<T>
): Promise<T> => {
  const connection = await catiPool.getConnection();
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
 * Close CATI database connection pool
 */
export const closeCatiConnection = async (): Promise<void> => {
  try {
    await catiPool.end();
    logger.info('CATI database connection pool closed');
  } catch (error) {
    logger.error('Failed to close CATI database connection pool:', { error });
  }
};
