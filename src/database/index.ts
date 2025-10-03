import { testMySQLConnection, closeMySQLConnection } from './mysql';
import { testAnalyticsConnection, closeAnalyticsConnection } from './analytics';
import { testCatiConnection, closeCatiConnection } from './cati';
import { logger } from '@/utils/logger';

/**
 * Initialize all database connections
 */
export const initializeDatabases = async (): Promise<boolean> => {
  try {
    logger.info('Initializing database connections...');
    
    const [mysqlConnected, analyticsConnected, catiConnected] = await Promise.allSettled([
      testMySQLConnection(),
      testAnalyticsConnection(),
      testCatiConnection(),
    ]);

    const mysqlSuccess = mysqlConnected.status === 'fulfilled' && mysqlConnected.value;
    const analyticsSuccess = analyticsConnected.status === 'fulfilled' && analyticsConnected.value;
    const catiSuccess = catiConnected.status === 'fulfilled' && catiConnected.value;

    if (!mysqlSuccess) {
      logger.error('Failed to connect to MySQL');
    }
    if (!analyticsSuccess) {
      logger.error('Failed to connect to Analytics database');
    }
    if (!catiSuccess) {
      logger.error('Failed to connect to CATI database');
    }

    const allConnected = mysqlSuccess && analyticsSuccess && catiSuccess;
    
    if (allConnected) {
      logger.info('All database connections established successfully');
    } else {
      logger.warn('Some database connections failed to establish');
    }

    return allConnected;
  } catch (error) {
    logger.error('Error initializing databases:', error);
    return false;
  }
};

/**
 * Close all database connections
 */
export const closeDatabases = async (): Promise<void> => {
  try {
    logger.info('Closing database connections...');
    
    await Promise.allSettled([
      closeMySQLConnection(),
      closeAnalyticsConnection(),
      closeCatiConnection(),
    ]);
    
    logger.info('All database connections closed');
  } catch (error) {
    logger.error('Error closing databases:', error);
  }
};

/**
 * Health check for all databases
 */
export const healthCheckDatabases = async (): Promise<{
  mysql: boolean;
  analytics: boolean;
  cati: boolean;
  overall: boolean;
}> => {
  try {
    const [mysqlHealth, analyticsHealth, catiHealth] = await Promise.allSettled([
      testMySQLConnection(),
      testAnalyticsConnection(),
      testCatiConnection(),
    ]);

    const mysql = mysqlHealth.status === 'fulfilled' && mysqlHealth.value;
    const analytics = analyticsHealth.status === 'fulfilled' && analyticsHealth.value;
    const cati = catiHealth.status === 'fulfilled' && catiHealth.value;
    const overall = mysql && analytics && cati;

    return {
      mysql,
      analytics,
      cati,
      overall,
    };
  } catch (error) {
    logger.error('Error during database health check:', error);
    return {
      mysql: false,
      analytics: false,
      cati: false,
      overall: false,
    };
  }
};

// Re-export all database utilities
export * from './mysql';
export * from './analytics';
export * from './cati';
