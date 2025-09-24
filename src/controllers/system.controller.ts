import { Request, Response } from 'express';
import { healthCheckDatabases } from '@/database';
import { logger } from '@/utils/logger';

/**
 * System Controller
 * Handles system health and monitoring
 */

/**
 * @swagger
 * /health:
 *   get:
 *     tags: [System]
 *     summary: System health check
 *     description: Check the health status of the system and all connected services
 *     responses:
 *       200:
 *         description: Health check successful
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/HealthStatus'
 *       500:
 *         description: System unhealthy
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Error'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/HealthStatus'
 */
export const healthCheck = async (req: Request, res: Response): Promise<void> => {
  try {
    const dbHealth = await healthCheckDatabases();
    const uptime = process.uptime();

    const healthStatus = {
      status: dbHealth.overall ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      databases: dbHealth,
      uptime,
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024),
      },
      cpu: {
        loadAverage: process.platform !== 'win32' ? require('os').loadavg() : [0, 0, 0],
        uptime: Math.round(require('os').uptime()),
      },
    };

    const statusCode = dbHealth.overall ? 200 : 500;

    res.status(statusCode).json({
      success: dbHealth.overall,
      data: healthStatus,
      message: dbHealth.overall ? 'System is healthy' : 'System is unhealthy',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Health check failed', { error });
    
    const errorHealthStatus = {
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
      error: error.message,
    };

    res.status(500).json({
      success: false,
      data: errorHealthStatus,
      error: 'Health check failed',
      timestamp: new Date().toISOString(),
    });
  }
};

/**
 * @swagger
 * /api/system/info:
 *   get:
 *     tags: [System]
 *     summary: System information
 *     description: Get detailed system information and configuration
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: System information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         version:
 *                           type: string
 *                           example: "1.0.0"
 *                         environment:
 *                           type: string
 *                           example: "production"
 *                         nodeVersion:
 *                           type: string
 *                           example: "v18.17.0"
 *                         platform:
 *                           type: string
 *                           example: "linux"
 *                         architecture:
 *                           type: string
 *                           example: "x64"
 *                         uptime:
 *                           type: number
 *                           example: 3600.5
 *                         memory:
 *                           type: object
 *                           properties:
 *                             used:
 *                               type: number
 *                               example: 128
 *                             total:
 *                               type: number
 *                               example: 512
 *                             external:
 *                               type: number
 *                               example: 64
 *                         cpu:
 *                           type: object
 *                           properties:
 *                             loadAverage:
 *                               type: array
 *                               items:
 *                                 type: number
 *                               example: [0.5, 0.3, 0.2]
 *                             uptime:
 *                               type: number
 *                               example: 86400
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSystemInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const os = require('os');
    
    const systemInfo = {
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      nodeVersion: process.version,
      platform: process.platform,
      architecture: process.arch,
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024),
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
      },
      cpu: {
        loadAverage: process.platform !== 'win32' ? os.loadavg() : [0, 0, 0],
        uptime: Math.round(os.uptime()),
        cpus: os.cpus().length,
        model: os.cpus()[0]?.model || 'Unknown',
      },
      network: {
        hostname: os.hostname(),
        interfaces: Object.keys(os.networkInterfaces()).length,
      },
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timestamp: new Date().toISOString(),
    };

    res.json({
      success: true,
      data: systemInfo,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Failed to get system info', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve system information',
      timestamp: new Date().toISOString(),
    });
  }
};
