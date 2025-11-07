import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { enumeratorsController } from '@/controllers/capi/enumerators.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: CAPI - Enumerators
 *   description: CAPI Enumerators Management API
 */

/**
 * @swagger
 * /api/capi/enumerators/list:
 *   get:
 *     summary: Get list of enumerators
 *     description: |
 *       Retrieves a list of distinct enumerator user IDs from the interview table.
 *       This endpoint returns all unique user_id values that have conducted interviews.
 *       
 *       **Note**: The PHP equivalent method `getEnumeratorlist()` returns a mapped array
 *       where both key and value are user_id. This API returns an array of user_ids instead.
 *       
 *     tags: [CAPI - Enumerators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 10000
 *           default: 1000
 *         description: Maximum number of enumerators to return. Default is 1000.
 *         example: 1000
 *     responses:
 *       200:
 *         description: Enumerator list retrieved successfully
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
 *                     enumerators:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       description: Array of distinct enumerator user IDs
 *                       example: [123, 456, 789, 1011]
 *                     total_count:
 *                       type: integer
 *                       description: Total number of enumerators returned
 *                       example: 4
 *                 message:
 *                   type: string
 *                   example: "Enumerator list retrieved successfully"
 *       400:
 *         description: Bad request - Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid or expired token"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.get(
  '/enumerators/list',
  requireAuthMiddleware,
  enumeratorsController.getEnumeratorList
);

export default router;

