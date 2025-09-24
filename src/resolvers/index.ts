import { GraphQLContext } from '@/types';
import { healthCheckDatabases } from '@/database';
import { logger } from '@/utils/logger';

/**
 * Health check resolver
 */
export const health = async (
  _: unknown,
  __: unknown,
  context: GraphQLContext
) => {
  try {
    const dbHealth = await healthCheckDatabases();
    const uptime = process.uptime();

    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      databases: dbHealth,
      uptime,
      version: process.env.npm_package_version || '1.0.0',
    };
  } catch (error) {
    logger.error('Health check failed', { error });
    return {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      databases: {
        mysql: false,
        clickhouse: false,
        valkey: false,
        overall: false,
      },
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0',
    };
  }
};

/**
 * Export all resolvers
 */
export const resolvers = {
  Query: {
    health,
  },
  Mutation: {},
  Subscription: {},
};
