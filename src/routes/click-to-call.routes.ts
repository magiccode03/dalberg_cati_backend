import { Router } from 'express';
import { ClickToCallController } from '@/controllers/click-to-call.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateBody, validateQuery } from '@/middleware/validation';
import { ClickToCallDto, ClickToCallWithTypesDto, PhoneValidationDto } from '@/dto/click-to-call.dto';

const router = Router();
const clickToCallController = new ClickToCallController();

/**
 * @swagger
 * tags:
 *   name: Click-to-Call
 *   description: Sarv Click-to-Call API integration endpoints
 */

/**
 * @swagger
 * /api/click-to-call/initiate:
 *   post:
 *     summary: Initiate a click-to-call request
 *     description: Initiate a call between two phone numbers using Sarv API
 *     tags: [Click-to-Call]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - from
 *               - to
 *             properties:
 *               from:
 *                 type: string
 *                 description: Source phone number
 *                 example: "+919876543210"
 *                 minLength: 10
 *                 maxLength: 15
 *               to:
 *                 type: string
 *                 description: Destination phone number
 *                 example: "+919876543211"
 *                 minLength: 10
 *                 maxLength: 15
 *     responses:
 *       200:
 *         description: Call initiated successfully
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
 *                   example: "Click-to-call initiated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     callId:
 *                       type: string
 *                       example: "call_1704067200000"
 *                     status:
 *                       type: string
 *                       example: "success"
 *                     from:
 *                       type: string
 *                       example: "+919876543210"
 *                     to:
 *                       type: string
 *                       example: "+919876543211"
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Bad request - Invalid phone numbers or missing parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Invalid phone number format"
 *                 error:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                       example: 1508
 *                     message:
 *                       type: string
 *                       example: "invalid mobile number in from parameter"
 *       401:
 *         description: Unauthorized - Invalid or missing authentication token
 *       500:
 *         description: Internal server error
 */
router.post('/initiate', requireAuthMiddleware, validateBody(ClickToCallDto), clickToCallController.initiateCall);

/**
 * @swagger
 * /api/click-to-call/initiate-with-types:
 *   post:
 *     summary: Initiate a click-to-call request with types
 *     description: Initiate a call between two numbers/agents/groups using Sarv API with type specification
 *     tags: [Click-to-Call]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - from
 *               - to
 *             properties:
 *               from:
 *                 type: integer
 *                 description: Source number, agent id, or group id
 *                 example: 9876543210
 *               to:
 *                 type: integer
 *                 description: Destination number, agent id, or group id
 *                 example: 9876543211
 *               fromType:
 *                 type: string
 *                 enum: [phone, agent, group]
 *                 description: Type of from parameter
 *                 example: "phone"
 *               toType:
 *                 type: string
 *                 enum: [phone, agent, group]
 *                 description: Type of to parameter
 *                 example: "phone"
 *     responses:
 *       200:
 *         description: Call initiated successfully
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
 *                   example: "Click-to-call initiated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     callId:
 *                       type: string
 *                       example: "call_1704067200000"
 *                     status:
 *                       type: string
 *                       example: "success"
 *                     from:
 *                       type: integer
 *                       example: 9876543210
 *                     to:
 *                       type: integer
 *                       example: 9876543211
 *                     fromType:
 *                       type: string
 *                       example: "phone"
 *                     toType:
 *                       type: string
 *                       example: "phone"
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
 *       401:
 *         description: Unauthorized - Invalid or missing authentication token
 *       500:
 *         description: Internal server error
 */
router.post('/initiate-with-types', requireAuthMiddleware, validateBody(ClickToCallWithTypesDto), clickToCallController.initiateCallWithTypes);

/**
 * @swagger
 * /api/click-to-call/validate-phone:
 *   post:
 *     summary: Validate and format a phone number
 *     description: Validate phone number format and return formatted version
 *     tags: [Click-to-Call]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *             properties:
 *               phone:
 *                 type: string
 *                 description: Phone number to validate
 *                 example: "9876543210"
 *                 minLength: 10
 *                 maxLength: 15
 *     responses:
 *       200:
 *         description: Phone validation completed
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
 *                   example: "Phone number is valid"
 *                 data:
 *                   type: object
 *                   properties:
 *                     isValid:
 *                       type: boolean
 *                       example: true
 *                     formatted:
 *                       type: string
 *                       example: "+919876543210"
 *                     error:
 *                       type: string
 *                       example: null
 *       400:
 *         description: Bad request - Invalid phone number format
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/validate-phone', requireAuthMiddleware, validateBody(PhoneValidationDto), clickToCallController.validatePhone);

/**
 * @swagger
 * /api/click-to-call/stats:
 *   get:
 *     summary: Get click-to-call statistics
 *     description: Retrieve statistics about click-to-call usage
 *     tags: [Click-to-Call]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for statistics
 *         example: "2024-01-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for statistics
 *         example: "2024-12-31"
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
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
 *                   example: "Click-to-call statistics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalCalls:
 *                       type: integer
 *                       example: 150
 *                     successfulCalls:
 *                       type: integer
 *                       example: 142
 *                     failedCalls:
 *                       type: integer
 *                       example: 8
 *                     successRate:
 *                       type: number
 *                       example: 94.67
 *                     averageResponseTime:
 *                       type: number
 *                       example: 1.23
 *                     lastCallTime:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/stats', requireAuthMiddleware, clickToCallController.getStats);

/**
 * @swagger
 * /api/click-to-call/history:
 *   get:
 *     summary: Get call history
 *     description: Retrieve history of click-to-call requests
 *     tags: [Click-to-Call]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *         description: Filter by source phone number
 *         example: "+919876543210"
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *         description: Filter by destination phone number
 *         example: "+919876543211"
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [initiated, success, failed, pending]
 *         description: Filter by call status
 *         example: "success"
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by start date
 *         example: "2024-01-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by end date
 *         example: "2024-12-31"
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: integer
 *         description: Filter by user ID
 *         example: 123
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of records per page
 *         example: 10
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           default: "timestamp"
 *         description: Sort by field
 *         example: "timestamp"
 *       - in: query
 *         name: sort_order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: "DESC"
 *         description: Sort order
 *         example: "DESC"
 *     responses:
 *       200:
 *         description: Call history retrieved successfully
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
 *                   example: "Call history retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       callId:
 *                         type: string
 *                         example: "call_1704067200000"
 *                       from:
 *                         type: string
 *                         example: "+919876543210"
 *                       to:
 *                         type: string
 *                         example: "+919876543211"
 *                       status:
 *                         type: string
 *                         example: "success"
 *                       responseTime:
 *                         type: number
 *                         example: 1.23
 *                       timestamp:
 *                         type: string
 *                         format: date-time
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
 *                       example: 25
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/history', requireAuthMiddleware, clickToCallController.getCallHistory);

/**
 * @swagger
 * /api/click-to-call/health:
 *   get:
 *     summary: Health check for click-to-call service
 *     description: Check the health status of the click-to-call service
 *     tags: [Click-to-Call]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Service is healthy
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
 *                   example: "Click-to-call service is healthy"
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: "healthy"
 *                     service:
 *                       type: string
 *                       example: "click-to-call"
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                     uptime:
 *                       type: number
 *                       example: 3600
 *                     version:
 *                       type: string
 *                       example: "1.0.0"
 *                     config:
 *                       type: object
 *                       properties:
 *                         baseUrl:
 *                           type: string
 *                           example: "configured"
 *                         userId:
 *                           type: string
 *                           example: "configured"
 *                         token:
 *                           type: string
 *                           example: "configured"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Service is unhealthy
 */
router.get('/health', requireAuthMiddleware, clickToCallController.healthCheck);

/**
 * @swagger
 * /api/click-to-call/test-formatting:
 *   post:
 *     summary: Test phone number formatting
 *     description: Test phone number validation and formatting without making a call
 *     tags: [Click-to-Call]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phone
 *             properties:
 *               phone:
 *                 type: string
 *                 description: Phone number to test
 *                 example: "9876543210"
 *     responses:
 *       200:
 *         description: Phone formatting test completed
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
 *                   example: "Phone formatting test completed"
 *                 data:
 *                   type: object
 *                   properties:
 *                     original:
 *                       type: string
 *                       example: "9876543210"
 *                     isValid:
 *                       type: boolean
 *                       example: true
 *                     formatted:
 *                       type: string
 *                       example: "+919876543210"
 *                     error:
 *                       type: string
 *                       example: null
 *       400:
 *         description: Bad request - Missing phone number
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/test-formatting', requireAuthMiddleware, clickToCallController.testPhoneFormatting);

export default router;
