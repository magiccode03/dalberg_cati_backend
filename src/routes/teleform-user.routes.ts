import { Router } from 'express';
import { TeleformUserController } from '@/controllers/teleform-user.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateBody, validateQuery } from '@/middleware/validation';
import { cacheMiddleware } from '@/middleware/cache';
import { CreateTeleformUserDto, UpdateTeleformUserDto, TeleformUserQueryDto, TeleformUserVerificationDto } from '@/dto/teleform-user.dto';

const router = Router();
const teleformUserController = new TeleformUserController();

/**
 * @swagger
 * tags:
 *   name: Teleform Users
 *   description: Teleform user management and operations
 */

/**
 * @swagger
 * /api/teleform-users:
 *   post:
 *     summary: Create a new teleform user
 *     description: Create a new teleform user with the provided information
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - teleform_user_id
 *               - name
 *               - mobile_number
 *               - form_id
 *             properties:
 *               teleform_user_id:
 *                 type: integer
 *                 description: Unique teleform user ID
 *                 example: 1001
 *               name:
 *                 type: string
 *                 maxLength: 60
 *                 description: User's full name
 *                 example: "John Doe"
 *               mobile_number:
 *                 type: string
 *                 pattern: "^[0-9]{10}$"
 *                 description: 10-digit mobile number
 *                 example: "9876543210"
 *               form_id:
 *                 type: integer
 *                 description: Form ID
 *                 example: 1
 *               fill_form:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *                 description: Fill form status
 *                 example: 0
 *               form_data:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *                 description: Form data status
 *                 example: 0
 *               qc:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *                 description: QC status
 *                 example: 0
 *               qc_recheck:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *                 description: QC recheck status
 *                 example: 0
 *               data_entry:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *                 description: Data entry status
 *                 example: 0
 *               state_id:
 *                 type: integer
 *                 minimum: 1
 *                 description: State ID
 *                 example: 1
 *               supervisor_id:
 *                 type: integer
 *                 minimum: 1
 *                 default: 1
 *                 description: Supervisor ID
 *                 example: 1
 *               agency_id:
 *                 type: integer
 *                 minimum: 1
 *                 default: 1
 *                 description: Agency ID
 *                 example: 1
 *               telecalling_group_id:
 *                 type: integer
 *                 minimum: 1
 *                 default: 1
 *                 description: Telecalling group ID
 *                 example: 1
 *               under_training:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 1
 *                 default: 0
 *                 description: Under training flag
 *                 example: 0
 *               status:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 1
 *                 default: 1
 *                 description: User status
 *                 example: 1
 *     responses:
 *       201:
 *         description: Teleform user created successfully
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
 *                   example: "Teleform user created successfully"
 *                 data:
 *                   $ref: '#/components/schemas/TeleformUser'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Validation error
 *       409:
 *         description: Conflict - Teleform user ID or mobile number already exists
 *       401:
 *         description: Unauthorized
 */
router.post('/', requireAuthMiddleware, validateBody(CreateTeleformUserDto), teleformUserController.createTeleformUser);

/**
 * @swagger
 * /api/teleform-users:
 *   get:
 *     summary: Get all teleform users
 *     description: Retrieve all teleform users with optional filtering and pagination
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of users per page
 *       - in: query
 *         name: teleform_user_id
 *         schema:
 *           type: integer
 *         description: Filter by teleform user ID
 *       - in: query
 *         name: mobile_number
 *         schema:
 *           type: string
 *         description: Filter by mobile number
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filter by name (partial match)
 *       - in: query
 *         name: form_id
 *         schema:
 *           type: integer
 *         description: Filter by form ID
 *       - in: query
 *         name: fill_form
 *         schema:
 *           type: integer
 *         description: Filter by fill_form status
 *       - in: query
 *         name: qc
 *         schema:
 *           type: integer
 *         description: Filter by QC status
 *       - in: query
 *         name: data_entry
 *         schema:
 *           type: integer
 *         description: Filter by data_entry status
 *       - in: query
 *         name: state_id
 *         schema:
 *           type: integer
 *         description: Filter by state ID
 *       - in: query
 *         name: supervisor_id
 *         schema:
 *           type: integer
 *         description: Filter by supervisor ID
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Filter by agency ID
 *       - in: query
 *         name: telecalling_group_id
 *         schema:
 *           type: integer
 *         description: Filter by telecalling group ID
 *       - in: query
 *         name: under_training
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Filter by training status
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Filter by status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in name and mobile number
 *     responses:
 *       200:
 *         description: Teleform users retrieved successfully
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
 *                   example: "Teleform users retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TeleformUser'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total:
 *                       type: integer
 *                       example: 100
 *                     totalPages:
 *                       type: integer
 *                       example: 10
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized
 */
router.get('/', requireAuthMiddleware, cacheMiddleware({ prefix: 'cati' }), validateQuery(TeleformUserQueryDto), teleformUserController.getAllTeleformUsers);

/**
 * @swagger
 * /api/teleform-users/verify:
 *   post:
 *     summary: Verify teleform user
 *     description: Verify a teleform user by teleform_user_id or mobile_number
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               teleform_user_id:
 *                 type: integer
 *                 description: Teleform user ID
 *                 example: 1001
 *               mobile_number:
 *                 type: string
 *                 pattern: "^[0-9]{10}$"
 *                 description: 10-digit mobile number
 *                 example: "9876543210"
 *             description: Either teleform_user_id or mobile_number must be provided
 *     responses:
 *       200:
 *         description: Teleform user verified successfully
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
 *                   example: "Teleform user verified successfully"
 *                 data:
 *                   $ref: '#/components/schemas/TeleformUser'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Validation error
 *       404:
 *         description: Teleform user not found
 *       401:
 *         description: Unauthorized
 */
router.post('/verify', requireAuthMiddleware, validateBody(TeleformUserVerificationDto), teleformUserController.verifyTeleformUser);

/**
 * @swagger
 * /api/teleform-users/telecalling-groups:
 *   get:
 *     summary: Get all telecalling groups
 *     description: Retrieve all distinct telecalling groups with user counts. Returns all unique telecalling_group_id values from active teleform users.
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Telecalling groups retrieved successfully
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
 *                   example: "Telecalling groups retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Group primary key ID
 *                         example: 1
 *                       telecalling_group_id:
 *                         type: integer
 *                         description: Telecalling group ID (same as id)
 *                         example: 1
 *                       telecalling_group_name:
 *                         type: string
 *                         description: Name of the telecalling group
 *                         example: "Group 1"
 *                       user_count:
 *                         type: integer
 *                         description: Number of active users in this group
 *                         example: 45
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/telecalling-groups', requireAuthMiddleware, teleformUserController.getAllTelecallingGroups);

/**
 * @swagger
 * /api/teleform-users/states:
 *   get:
 *     summary: Get all states
 *     description: Retrieve all active states from master_state table in CATI database. Returns states ordered by ID.
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: States retrieved successfully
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
 *                   example: "States retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: State primary key ID
 *                         example: 1
 *                       state_name:
 *                         type: string
 *                         description: Name of the state
 *                         example: "Andhra Pradesh"
 *                       status:
 *                         type: integer
 *                         description: Status of the state (1 = active)
 *                         example: 1
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/states', requireAuthMiddleware, teleformUserController.getAllStates);

/**
 * @swagger
 * /api/teleform-users/{id}:
 *   get:
 *     summary: Get teleform user by ID
 *     description: Retrieve a specific teleform user by their ID
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teleform user ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Teleform user retrieved successfully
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
 *                   example: "Teleform user retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/TeleformUser'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Teleform user not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', requireAuthMiddleware, teleformUserController.getTeleformUserById);

/**
 * @swagger
 * /api/teleform-users/teleform-id/{teleformUserId}:
 *   get:
 *     summary: Get teleform user by teleform_user_id
 *     description: Retrieve a specific teleform user by their teleform_user_id
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teleformUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teleform user ID
 *         example: 1001
 *     responses:
 *       200:
 *         description: Teleform user retrieved successfully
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
 *                   example: "Teleform user retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/TeleformUser'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Teleform user not found
 *       401:
 *         description: Unauthorized
 */
router.get('/teleform-id/:teleformUserId', requireAuthMiddleware, teleformUserController.getTeleformUserByTeleformId);

/**
 * @swagger
 * /api/teleform-users/mobile/{mobileNumber}:
 *   get:
 *     summary: Get teleform user by mobile number
 *     description: Retrieve a specific teleform user by their mobile number
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: mobileNumber
 *         required: true
 *         schema:
 *           type: string
 *           pattern: "^[0-9]{10}$"
 *         description: 10-digit mobile number
 *         example: "9876543210"
 *     responses:
 *       200:
 *         description: Teleform user retrieved successfully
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
 *                   example: "Teleform user retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/TeleformUser'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Teleform user not found
 *       401:
 *         description: Unauthorized
 */
router.get('/mobile/:mobileNumber', requireAuthMiddleware, teleformUserController.getTeleformUserByMobileNumber);

/**
 * @swagger
 * /api/teleform-users/{id}:
 *   put:
 *     summary: Update teleform user
 *     description: Update a teleform user's information
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teleform user ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - mobile_number
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 60
 *                 description: User's full name
 *                 example: "John Doe"
 *               mobile_number:
 *                 type: string
 *                 pattern: "^[0-9]{10}$"
 *                 description: 10-digit mobile number
 *                 example: "9876543210"
 *               form_id:
 *                 type: integer
 *                 description: Form ID
 *                 example: 1
 *               fill_form:
 *                 type: integer
 *                 minimum: 0
 *                 description: Fill form status
 *                 example: 1
 *               form_data:
 *                 type: integer
 *                 minimum: 0
 *                 description: Form data status
 *                 example: 1
 *               qc:
 *                 type: integer
 *                 minimum: 0
 *                 description: QC status
 *                 example: 1
 *               qc_recheck:
 *                 type: integer
 *                 minimum: 0
 *                 description: QC recheck status
 *                 example: 0
 *               data_entry:
 *                 type: integer
 *                 minimum: 0
 *                 description: Data entry status
 *                 example: 0
 *               state_id:
 *                 type: integer
 *                 minimum: 1
 *                 description: State ID
 *                 example: 1
 *               supervisor_id:
 *                 type: integer
 *                 minimum: 1
 *                 description: Supervisor ID
 *                 example: 1
 *               agency_id:
 *                 type: integer
 *                 minimum: 1
 *                 description: Agency ID
 *                 example: 1
 *               telecalling_group_id:
 *                 type: integer
 *                 minimum: 1
 *                 description: Telecalling group ID
 *                 example: 1
 *               under_training:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 1
 *                 description: Under training flag
 *                 example: 0
 *               status:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 1
 *                 description: User status
 *                 example: 1
 *     responses:
 *       200:
 *         description: Teleform user updated successfully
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
 *                   example: "Teleform user updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/TeleformUser'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Validation error
 *       404:
 *         description: Teleform user not found
 *       409:
 *         description: Conflict - Mobile number already exists
 *       401:
 *         description: Unauthorized
 */
router.put('/:id', requireAuthMiddleware, validateBody(UpdateTeleformUserDto), teleformUserController.updateTeleformUser);

/**
 * @swagger
 * /api/teleform-users/{id}:
 *   delete:
 *     summary: Delete teleform user
 *     description: Delete a teleform user
 *     tags: [Teleform Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teleform user ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Teleform user deleted successfully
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
 *                   example: "Teleform user deleted successfully"
 *                 data:
 *                   type: null
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Teleform user not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id', requireAuthMiddleware, teleformUserController.deleteTeleformUser);

export default router;
