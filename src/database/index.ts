import { testMySQLConnection, closeMySQLConnection } from './mysql';
import { testAnalyticsConnection, closeAnalyticsConnection } from './analytics';
import { logger } from '@/utils/logger';

/**
 * Initialize all database connections
 */
export const initializeDatabases = async (): Promise<boolean> => {
  try {
    logger.info('Initializing database connections...');
    
    const [mysqlConnected, analyticsConnected] = await Promise.allSettled([
      testMySQLConnection(),
      testAnalyticsConnection(),
    ]);

    const mysqlSuccess = mysqlConnected.status === 'fulfilled' && mysqlConnected.value;
    const analyticsSuccess = analyticsConnected.status === 'fulfilled' && analyticsConnected.value;

    if (!mysqlSuccess) {
      logger.error('Failed to connect to MySQL');
    }
    if (!analyticsSuccess) {
      logger.error('Failed to connect to Analytics database');
    }

    const allConnected = mysqlSuccess && analyticsSuccess;
    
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
  overall: boolean;
}> => {
  try {
    const [mysqlHealth, analyticsHealth] = await Promise.allSettled([
      testMySQLConnection(),
      testAnalyticsConnection(),
    ]);

    const mysql = mysqlHealth.status === 'fulfilled' && mysqlHealth.value;
    const analytics = analyticsHealth.status === 'fulfilled' && analyticsHealth.value;
    const overall = mysql && analytics;

    return {
      mysql,
      analytics,
      overall,
    };
  } catch (error) {
    logger.error('Error during database health check:', error);
    return {
      mysql: false,
      analytics: false,
      overall: false,
    };
  }
};

// Re-export all database utilities
export * from './mysql';
export * from './analytics';
