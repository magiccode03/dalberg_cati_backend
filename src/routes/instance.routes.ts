import { Router } from 'express';
import { InstanceController } from '@/controllers/instance.controller';
import { requireAuthMiddleware } from '@/middleware/auth';

const router = Router();
const instanceController = new InstanceController();

/**
 * @swagger
 * /api/capi/instance/{server_id}:
 *   get:
 *     summary: Get instance by server ID
 *     description: |
 *       Retrieves complete instance data from the instance table.
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Table: instance
 *       - Primary Key: server_id
 *       
 *       **Returns all columns from the instance table.**
 *     tags: [Instance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Instance server ID
 *         example: 308781
 *     responses:
 *       200:
 *         description: Instance retrieved successfully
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
 *                     server_id:
 *                       type: number
 *                       example: 308781
 *                     kadence_instance_id:
 *                       type: string
 *                       nullable: true
 *                     teleform_instance_id:
 *                       type: string
 *                       nullable: true
 *                     instance_id:
 *                       type: string
 *                       nullable: true
 *                     unique_id:
 *                       type: string
 *                       nullable: true
 *                     project_id:
 *                       type: number
 *                       nullable: true
 *                     survey_id:
 *                       type: number
 *                       nullable: true
 *                     status:
 *                       type: number
 *                       nullable: true
 *                     user_id:
 *                       type: number
 *                       nullable: true
 *                     username:
 *                       type: string
 *                       nullable: true
 *                     supervisor_id:
 *                       type: number
 *                       nullable: true
 *                     supervisor_name:
 *                       type: string
 *                       nullable: true
 *                     start_time:
 *                       type: number
 *                       nullable: true
 *                       description: Unix timestamp
 *                     end_time:
 *                       type: number
 *                       nullable: true
 *                       description: Unix timestamp
 *                     update_time:
 *                       type: number
 *                       nullable: true
 *                       description: Unix timestamp
 *                     gps_latitude:
 *                       type: string
 *                       nullable: true
 *                     gps_longitude:
 *                       type: string
 *                       nullable: true
 *                     gps_accuracy:
 *                       type: string
 *                       nullable: true
 *                     device_id:
 *                       type: string
 *                       nullable: true
 *                     device_modal:
 *                       type: string
 *                       nullable: true
 *                     app_version:
 *                       type: string
 *                       nullable: true
 *                     source:
 *                       type: string
 *                       nullable: true
 *                     remarks:
 *                       type: string
 *                       nullable: true
 *                     is_delete:
 *                       type: number
 *                       nullable: true
 *                     created_at:
 *                       type: number
 *                       nullable: true
 *                       description: Unix timestamp
 *                     updated_at:
 *                       type: number
 *                       nullable: true
 *                       description: Unix timestamp
 *                 message:
 *                   type: string
 *                   example: "Instance retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid server_id
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Instance not found
 *       500:
 *         description: Server error
 */
router.get('/instance/:server_id',
  requireAuthMiddleware,
  instanceController.getInstanceByServerId
);

/**
 * @swagger
 * /api/capi/instance/{server_id}:
 *   put:
 *     summary: Update instance by server ID
 *     description: |
 *       Updates fields in the instance table for the given server_id. Any subset of fields can be sent; only provided fields will be updated.
 *       The request body supports the same field keys as the GET response for this endpoint.
 *     tags: [Instance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Instance server ID
 *         example: 308781
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             additionalProperties: true
 *             description: Any fields from the GET response can be provided to update
 *     responses:
 *       200:
 *         description: Instance updated successfully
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
 *                   description: Updated instance record (same shape as GET)
 *                 message:
 *                   type: string
 *                   example: Instance updated successfully
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid server_id or empty body
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Instance not found
 *       500:
 *         description: Server error
 */
router.put('/instance/:server_id',
  requireAuthMiddleware,
  instanceController.updateInstanceByServerId
);

export default router;

