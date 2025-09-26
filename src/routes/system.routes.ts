import { Router } from 'express';
import * as systemController from '@/controllers/system.controller';
import { requireAuthMiddleware } from '@/middleware/auth';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: System
 *   description: System health and monitoring endpoints
 */

/**
 * @swagger
 * /health:
 *   get:
 *     summary: System health check
 *     description: Check the health status of the system and all connected databases
 *     tags: [System]
 *     responses:
 *       200:
 *         description: System is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthStatus'
 *       500:
 *         description: System is unhealthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: 'unhealthy'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 error:
 *                   type: string
 *                   example: 'Health check failed'
 */

/**
 * @swagger
 * /info:
 *   get:
 *     summary: Get system information
 *     description: Retrieve detailed system information including version, uptime, and configuration
 *     tags: [System]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: System information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     version:
 *                       type: string
 *                       example: '1.0.0'
 *                     uptime:
 *                       type: number
 *                       example: 3600.5
 *                     environment:
 *                       type: string
 *                       example: 'development'
 *                     nodeVersion:
 *                       type: string
 *                       example: '18.17.0'
 *                     platform:
 *                       type: string
 *                       example: 'linux'
 *                     memory:
 *                       type: object
 *                       properties:
 *                         used:
 *                           type: number
 *                           example: 123456789
 *                         total:
 *                           type: number
 *                           example: 1073741824
 *                         percentage:
 *                           type: number
 *                           example: 11.5
 *                 message:
 *                   type: string
 *                   example: 'System information retrieved successfully'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

router.get('/health', systemController.healthCheck);
router.get('/info', requireAuthMiddleware, systemController.getSystemInfo);

export default router;
