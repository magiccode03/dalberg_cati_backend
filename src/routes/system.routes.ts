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
 * GET /health
 * System health check endpoint (public)
 */
router.get('/health', systemController.healthCheck);

/**
 * GET /api/system/info
 * System information endpoint (protected)
 */
router.get('/info', requireAuthMiddleware, systemController.getSystemInfo);

export default router;
