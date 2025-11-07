import { Router } from 'express';
import { dataEntryUserController } from '@/controllers/data-entry-user.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateBody, validateQuery } from '@/middleware/validation';
import {
  CreateDataEntryUserDto,
  UpdateDataEntryUserDto,
  DataEntryUserQueryDto,
  DataEntryUserVerificationDto
} from '@/dto/data-entry-user.dto';

const router = Router();

/**
 * @swagger
 * /api/data-entry-users:
 *   post:
 *     summary: Create a new data entry user
 *     description: Creates a new data entry user in the system
 *     tags: [Data Entry Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - data_entry_user_id
 *               - name
 *               - mobile_number
 *               - form_id
 *             properties:
 *               data_entry_user_id:
 *                 type: integer
 *                 example: 1001
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               mobile_number:
 *                 type: string
 *                 pattern: "^[0-9]{10}$"
 *                 example: "9876543210"
 *               form_id:
 *                 type: integer
 *                 example: 1
 *               fill_form:
 *                 type: integer
 *                 example: 0
 *               form_data:
 *                 type: integer
 *                 example: 0
 *               qc:
 *                 type: integer
 *                 example: 0
 *               qc_recheck:
 *                 type: integer
 *                 example: 0
 *               supervisor_id:
 *                 type: integer
 *                 example: 1
 *               agency_id:
 *                 type: integer
 *                 example: 1
 *               data_entry_group_id:
 *                 type: integer
 *                 example: 1
 *               under_training:
 *                 type: integer
 *                 example: 0
 *               status:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Data entry user created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Data entry user created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     data_entry_user_id:
 *                       type: integer
 *                       example: 1001
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     mobile_number:
 *                       type: string
 *                       example: "9876543210"
 *                     form_id:
 *                       type: integer
 *                       example: 1
 *                     status:
 *                       type: integer
 *                       example: 1
 *       400:
 *         description: Bad request - Validation failed or user already exists
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/', requireAuthMiddleware, validateBody(CreateDataEntryUserDto), dataEntryUserController.createDataEntryUser);

/**
 * @swagger
 * /api/data-entry-users:
 *   get:
 *     summary: Get all data entry users
 *     description: Retrieves a paginated list of data entry users with optional filters
 *     tags: [Data Entry Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: data_entry_user_id
 *         schema:
 *           type: integer
 *         description: Filter by data entry user ID
 *         example: 1001
 *       - in: query
 *         name: mobile_number
 *         schema:
 *           type: string
 *           pattern: "^[0-9]{10}$"
 *         description: Filter by mobile number
 *         example: "9876543210"
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter by name (partial match)
 *         example: "John"
 *       - in: query
 *         name: form_id
 *         schema:
 *           type: integer
 *         description: Filter by form ID
 *         example: 1
 *       - in: query
 *         name: qc
 *         schema:
 *           type: integer
 *         description: Filter by QC status
 *         example: 1
 *       - in: query
 *         name: supervisor_id
 *         schema:
 *           type: integer
 *         description: Filter by supervisor ID
 *         example: 1
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *         example: 1
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *         description: Filter by status
 *         example: 1
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or mobile number
 *         example: "John"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 20
 *         description: Number of users per page
 *         example: 20
 *     responses:
 *       200:
 *         description: Data entry users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Data entry users retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     users:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                             example: 1
 *                           data_entry_user_id:
 *                             type: integer
 *                             example: 1001
 *                           name:
 *                             type: string
 *                             example: "John Doe"
 *                           mobile_number:
 *                             type: string
 *                             example: "9876543210"
 *                           form_id:
 *                             type: integer
 *                             example: 1
 *                           status:
 *                             type: integer
 *                             example: 1
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         current_page:
 *                           type: integer
 *                           example: 1
 *                         total_pages:
 *                           type: integer
 *                           example: 5
 *                         total_count:
 *                           type: integer
 *                           example: 100
 *                         limit:
 *                           type: integer
 *                           example: 20
 *                         has_next:
 *                           type: boolean
 *                           example: true
 *                         has_previous:
 *                           type: boolean
 *                           example: false
 *       400:
 *         description: Bad request - Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/', requireAuthMiddleware, validateQuery(DataEntryUserQueryDto), dataEntryUserController.getAllDataEntryUsers);

/**
 * @swagger
 * /api/data-entry-users/verify:
 *   post:
 *     summary: Verify data entry user
 *     description: Verify a data entry user by data_entry_user_id or mobile_number
 *     tags: [Data Entry Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               data_entry_user_id:
 *                 type: integer
 *                 description: Data entry user ID for verification
 *                 example: 1001
 *               mobile_number:
 *                 type: string
 *                 pattern: "^[0-9]{10}$"
 *                 description: Mobile number for verification
 *                 example: "9876543210"
 *             anyOf:
 *               - required: [data_entry_user_id]
 *               - required: [mobile_number]
 *     responses:
 *       200:
 *         description: Data entry user verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Data entry user verified successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     data_entry_user_id:
 *                       type: integer
 *                       example: 1001
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     mobile_number:
 *                       type: string
 *                       example: "9876543210"
 *                     form_id:
 *                       type: integer
 *                       example: 1
 *                     status:
 *                       type: integer
 *                       example: 1
 *       400:
 *         description: Bad request - Validation failed or missing required fields
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Data entry user not found
 *       500:
 *         description: Internal server error
 */
router.post('/verify', requireAuthMiddleware, validateBody(DataEntryUserVerificationDto), dataEntryUserController.verifyDataEntryUser);

/**
 * @swagger
 * /api/data-entry-users/{id}:
 *   get:
 *     summary: Get data entry user by ID
 *     description: Retrieves a specific data entry user by their ID
 *     tags: [Data Entry Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Data entry user ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Data entry user retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Data entry user retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     data_entry_user_id:
 *                       type: integer
 *                       example: 1001
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     mobile_number:
 *                       type: string
 *                       example: "9876543210"
 *                     form_id:
 *                       type: integer
 *                       example: 1
 *                     status:
 *                       type: integer
 *                       example: 1
 *       400:
 *         description: Bad request - Invalid user ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Data entry user not found
 *       500:
 *         description: Internal server error
 */
router.get('/:id', requireAuthMiddleware, dataEntryUserController.getDataEntryUserById);

/**
 * @swagger
 * /api/data-entry-users/{id}:
 *   put:
 *     summary: Update data entry user
 *     description: Updates an existing data entry user
 *     tags: [Data Entry Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Data entry user ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               data_entry_user_id:
 *                 type: integer
 *                 example: 1001
 *               name:
 *                 type: string
 *                 example: "John Doe Updated"
 *               mobile_number:
 *                 type: string
 *                 pattern: "^[0-9]{10}$"
 *                 example: "9876543210"
 *               form_id:
 *                 type: integer
 *                 example: 1
 *               fill_form:
 *                 type: integer
 *                 example: 1
 *               form_data:
 *                 type: integer
 *                 example: 1
 *               qc:
 *                 type: integer
 *                 example: 1
 *               qc_recheck:
 *                 type: integer
 *                 example: 0
 *               supervisor_id:
 *                 type: integer
 *                 example: 1
 *               agency_id:
 *                 type: integer
 *                 example: 1
 *               data_entry_group_id:
 *                 type: integer
 *                 example: 1
 *               under_training:
 *                 type: integer
 *                 example: 0
 *               status:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Data entry user updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Data entry user updated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     data_entry_user_id:
 *                       type: integer
 *                       example: 1001
 *                     name:
 *                       type: string
 *                       example: "John Doe Updated"
 *                     mobile_number:
 *                       type: string
 *                       example: "9876543210"
 *                     form_id:
 *                       type: integer
 *                       example: 1
 *                     status:
 *                       type: integer
 *                       example: 1
 *       400:
 *         description: Bad request - Validation failed or user already exists
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Data entry user not found
 *       500:
 *         description: Internal server error
 */
router.put('/:id', requireAuthMiddleware, validateBody(UpdateDataEntryUserDto), dataEntryUserController.updateDataEntryUser);

/**
 * @swagger
 * /api/data-entry-users/{id}:
 *   delete:
 *     summary: Delete data entry user
 *     description: Deletes a data entry user from the system
 *     tags: [Data Entry Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Data entry user ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Data entry user deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Data entry user deleted successfully"
 *                 data:
 *                   type: null
 *       400:
 *         description: Bad request - Invalid user ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Data entry user not found
 *       500:
 *         description: Internal server error
 */
router.delete('/:id', requireAuthMiddleware, dataEntryUserController.deleteDataEntryUser);

export default router;
