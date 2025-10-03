import { Router } from 'express';
import { WebhookController } from '@/controllers/webhook.controller';
// Note: Rate limiting and validation middleware can be added later if needed
import { DeepcallWebhookPayloadDto, CallReportQueryDto, WebhookVerificationDto } from '@/dto/webhook.dto';

const router = Router();
const webhookController = new WebhookController();

// Note: Rate limiting can be applied here if needed
// router.use(rateLimiter);

/**
 * @swagger
 * tags:
 *   name: Webhooks
 *   description: Deepcall webhook integration endpoints
 */

/**
 * @swagger
 * /api/webhooks/verify:
 *   post:
 *     summary: Verify webhook endpoint
 *     description: Endpoint for Deepcall webhook verification. Must respond with 'GODBLESSYOU'
 *     tags: [Webhooks]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               verification:
 *                 type: boolean
 *                 description: Verification flag
 *                 example: true
 *     responses:
 *       200:
 *         description: Webhook verification successful
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 *               example: "GODBLESSYOU"
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post('/verify', webhookController.verifyWebhook);

/**
 * @swagger
 * /api/webhooks/verify:
 *   get:
 *     summary: Verify webhook endpoint (GET method)
 *     description: Simple GET endpoint for Deepcall webhook verification. Returns 'GODBLESSYOU'
 *     tags: [Webhooks]
 *     responses:
 *       200:
 *         description: Webhook verification successful
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 *               example: "GODBLESSYOU"
 *       500:
 *         description: Internal server error
 */
router.get('/verify', webhookController.verifyWebhookGet);

/**
 * @swagger
 * /api/webhooks/reports:
 *   post:
 *     summary: Receive call report from Deepcall webhook
 *     description: Process incoming call reports from Deepcall webhook system
 *     tags: [Webhooks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - callId
 *               - callStatus
 *               - cType
 *               - userId
 *             properties:
 *               callId:
 *                 type: string
 *                 description: Unique call identifier
 *                 example: "knk1qft1161857267828372659"
 *               callStatus:
 *                 type: integer
 *                 minimum: 3
 *                 maximum: 19
 *                 description: Call status code
 *                 example: 3
 *               cType:
 *                 type: string
 *                 enum: [IBD, OBD, CTC, QC]
 *                 description: Call type
 *                 example: "QC"
 *               DID:
 *                 type: string
 *                 nullable: true
 *                 description: DID Number (for IBD calls only)
 *                 example: null
 *               campId:
 *                 type: integer
 *                 description: Campaign ID
 *                 example: -1
 *               userId:
 *                 type: string
 *                 description: User ID
 *                 example: "87164080"
 *               cNumber:
 *                 type: string
 *                 nullable: true
 *                 description: Customer Number (E164 format)
 *                 example: "9190000XXXXX"
 *               masterAgent:
 *                 type: integer
 *                 description: First attending agent ID
 *                 example: 136
 *               masterAgentNumber:
 *                 type: string
 *                 nullable: true
 *                 description: Master agent number (E164 format)
 *                 example: "9197828XXXXX"
 *               masterGroupId:
 *                 type: integer
 *                 description: Agent Group ID for masterAgent
 *                 example: 0
 *               firstAttended:
 *                 type: string
 *                 enum: [customer, agent]
 *                 nullable: true
 *                 description: First answerer
 *                 example: "agent"
 *               ivrSTime:
 *                 type: string
 *                 format: date-time
 *                 description: IVR Start Time
 *                 example: "2021-04-16 17:00:50"
 *               ivrETime:
 *                 type: string
 *                 format: date-time
 *                 description: IVR End Time
 *                 example: "2021-04-16 17:04:45"
 *               ivrDuration:
 *                 type: integer
 *                 description: IVR duration in seconds
 *                 example: 235
 *               firstAnswerTime:
 *                 type: string
 *                 format: date-time
 *                 description: Answer time of firstAttended
 *                 example: "2021-04-16 17:00:38"
 *               lastHangupTime:
 *                 type: string
 *                 format: date-time
 *                 description: Hangup time of last disconnector
 *                 example: "2021-04-16 17:04:45"
 *               lastFirstDuration:
 *                 type: integer
 *                 description: Actual call duration in seconds
 *                 example: 247
 *               talkDuration:
 *                 type: integer
 *                 description: Total talk duration in seconds
 *                 example: 235
 *               custAnswerSTime:
 *                 type: string
 *                 format: date-time
 *                 description: Customer answer start time
 *                 example: "2021-04-16 17:00:50"
 *               custAnswerETime:
 *                 type: string
 *                 format: date-time
 *                 description: Customer answer end time
 *                 example: "2021-04-16 17:04:45"
 *               custAnswerDuration:
 *                 type: integer
 *                 description: Customer answer duration in seconds
 *                 example: 235
 *               agentOnCallDuration:
 *                 type: integer
 *                 description: Total agent connection duration in seconds
 *                 example: 247
 *               totalHoldDuration:
 *                 type: integer
 *                 description: Total hold duration in seconds
 *                 example: 0
 *               ivrExecuteFlow:
 *                 type: string
 *                 description: Node-by-node IVR execution flow
 *                 example: "#2,#3,#1,HANGUP"
 *               HangupBySourceDetected:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 1
 *                 description: 0: customer/caller, 1: system
 *                 example: 0
 *               forward:
 *                 type: string
 *                 enum: ["true", "false"]
 *                 description: Whether call was forwarded by agent
 *                 example: "false"
 *               totalCreditsUsed:
 *                 type: object
 *                 properties:
 *                   freeHit:
 *                     type: integer
 *                     example: 0
 *                   paidHit:
 *                     type: integer
 *                     example: 0
 *                   amount:
 *                     type: number
 *                     example: 0
 *               ivrIdArr:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: IVR IDs used during call
 *                 example: [176]
 *               aH:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: IDs of all agents called during the call
 *                 example: [136]
 *               aAnsH:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: IDs of agents who answered the call
 *                 example: [136]
 *               aHDetail:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     CTC:
 *                       type: string
 *                       nullable: true
 *                       example: null
 *                     agentId:
 *                       type: integer
 *                       example: 136
 *                     groupId:
 *                       type: integer
 *                       example: 0
 *                     status:
 *                       type: string
 *                       enum: [answered, failed]
 *                       example: "answered"
 *                     recording:
 *                       type: string
 *                       example: "/202104/knk1qft1161857267828372659_97828XXXXX_2021-4-16-17-0-49_QC.wav"
 *                     ping:
 *                       type: string
 *                       enum: [direct, forward]
 *                       example: "direct"
 *                     agentNumber:
 *                       type: string
 *                       example: "9197828XXXXX"
 *                     visitId:
 *                       type: string
 *                       example: "1618572632763_0"
 *                     nodeId:
 *                       type: string
 *                       example: "#3"
 *                     totalRingDuration:
 *                       type: integer
 *                       example: 4
 *                     totalHoldDuration:
 *                       type: integer
 *                       example: 0
 *                     talkDuration:
 *                       type: integer
 *                       example: 235
 *                     talkSTime:
 *                       type: string
 *                       format: date-time
 *                       example: "2021-04-16 17:00:50"
 *                     talkETime:
 *                       type: string
 *                       format: date-time
 *                       example: "2021-04-16 17:04:45"
 *                     answerSTime:
 *                       type: string
 *                       format: date-time
 *                       example: "2021-04-16 17:00:38"
 *                     answerETime:
 *                       type: string
 *                       format: date-time
 *                       example: "2021-04-16 17:04:45"
 *                     answerDuration:
 *                       type: integer
 *                       example: 247
 *                     cli:
 *                       type: string
 *                       example: "917447133300"
 *                     retry:
 *                       type: integer
 *                       example: 0
 *               nH:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: All phone numbers called during CTC calls
 *                 example: []
 *               nHDetail:
 *                 type: array
 *                 items:
 *                   type: object
 *                 description: Meta information for each number in nH
 *                 example: []
 *               recordings:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     nodeid:
 *                       type: string
 *                       example: "#3"
 *                     visitId:
 *                       type: string
 *                       example: "1618572632763"
 *                     file:
 *                       type: string
 *                       example: "/202104/knk1qft1161857267828372659_97828XXXXX_2021-4-16-17-0-49_QC.wav"
 *                     time:
 *                       type: string
 *                       format: date-time
 *                       example: "2021-04-16 17:00:49"
 *               cliArr:
 *                 type: object
 *                 description: Caller ID information grouped by agent and customer
 *                 example:
 *                   "136": ["9197828XXXXX"]
 *                   "customer": ["9190000XXXXX"]
 *     responses:
 *       200:
 *         description: Call report processed successfully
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
 *                   example: "Call report processed successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid payload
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
 *                   example: "Invalid payload"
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
 *                 message:
 *                   type: string
 *                   example: "Error processing call report"
 */
router.post('/reports', webhookController.processCallReport);

/**
 * @swagger
 * /api/webhooks/reports:
 *   get:
 *     summary: Get call reports with filters
 *     description: Retrieve call reports with optional filtering and pagination
 *     tags: [Webhooks]
 *     parameters:
 *       - in: query
 *         name: call_id
 *         schema:
 *           type: string
 *         description: Filter by call ID
 *         example: "knk1qft1161857267828372659"
 *       - in: query
 *         name: call_status
 *         schema:
 *           type: integer
 *           minimum: 3
 *           maximum: 19
 *         description: Filter by call status
 *         example: 3
 *       - in: query
 *         name: call_type
 *         schema:
 *           type: string
 *           enum: [IBD, OBD, CTC, QC]
 *         description: Filter by call type
 *         example: "QC"
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *         description: Filter by user ID
 *         example: "87164080"
 *       - in: query
 *         name: campaign_id
 *         schema:
 *           type: integer
 *         description: Filter by campaign ID
 *         example: -1
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date from
 *         example: "2021-04-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date to
 *         example: "2021-04-30"
 *       - in: query
 *         name: master_agent
 *         schema:
 *           type: integer
 *         description: Filter by master agent ID
 *         example: 136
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
 *           default: "created_at"
 *         description: Sort by field
 *         example: "created_at"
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
 *         description: Call reports retrieved successfully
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
 *                   example: "Call reports retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       call_id:
 *                         type: string
 *                         example: "knk1qft1161857267828372659"
 *                       call_status:
 *                         type: integer
 *                         example: 3
 *                       call_type:
 *                         type: string
 *                         example: "QC"
 *                       created_at:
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
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.get('/reports', webhookController.getCallReports);

/**
 * @swagger
 * /api/webhooks/reports/{callId}:
 *   get:
 *     summary: Get call report by ID
 *     description: Retrieve a specific call report by call ID
 *     tags: [Webhooks]
 *     parameters:
 *       - in: path
 *         name: callId
 *         required: true
 *         schema:
 *           type: string
 *         description: Call ID
 *         example: "knk1qft1161857267828372659"
 *     responses:
 *       200:
 *         description: Call report retrieved successfully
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
 *                   example: "Call report retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     call_id:
 *                       type: string
 *                       example: "knk1qft1161857267828372659"
 *                     call_status:
 *                       type: integer
 *                       example: 3
 *                     call_type:
 *                       type: string
 *                       example: "QC"
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       404:
 *         description: Call report not found
 *       500:
 *         description: Internal server error
 */
router.get('/reports/:callId', webhookController.getCallReportById);

/**
 * @swagger
 * /api/webhooks/analytics/call-status-summary:
 *   get:
 *     summary: Get call status summary
 *     description: Get summary statistics for call statuses
 *     tags: [Webhooks]
 *     parameters:
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date from
 *         example: "2021-04-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date to
 *         example: "2021-04-30"
 *     responses:
 *       200:
 *         description: Call status summary retrieved successfully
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
 *                   example: "Call status summary retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       call_status:
 *                         type: integer
 *                         example: 3
 *                       count:
 *                         type: integer
 *                         example: 150
 *                       avg_duration:
 *                         type: number
 *                         example: 245.5
 *                       avg_talk_duration:
 *                         type: number
 *                         example: 180.2
 *       500:
 *         description: Internal server error
 */
router.get('/analytics/call-status-summary', webhookController.getCallStatusSummary);

/**
 * @swagger
 * /api/webhooks/analytics/agent-performance:
 *   get:
 *     summary: Get agent performance data
 *     description: Get performance statistics for agents
 *     tags: [Webhooks]
 *     parameters:
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date from
 *         example: "2021-04-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date to
 *         example: "2021-04-30"
 *     responses:
 *       200:
 *         description: Agent performance data retrieved successfully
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
 *                   example: "Agent performance data retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       agent_id:
 *                         type: integer
 *                         example: 136
 *                       total_calls:
 *                         type: integer
 *                         example: 50
 *                       answered_calls:
 *                         type: integer
 *                         example: 45
 *                       avg_talk_duration:
 *                         type: number
 *                         example: 180.5
 *                       answer_rate:
 *                         type: number
 *                         example: 90.0
 *       500:
 *         description: Internal server error
 */
router.get('/analytics/agent-performance', webhookController.getAgentPerformance);

/**
 * @swagger
 * /api/webhooks/analytics/campaign-analysis:
 *   get:
 *     summary: Get campaign analysis data
 *     description: Get analysis statistics for campaigns
 *     tags: [Webhooks]
 *     parameters:
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date from
 *         example: "2021-04-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by date to
 *         example: "2021-04-30"
 *     responses:
 *       200:
 *         description: Campaign analysis data retrieved successfully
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
 *                   example: "Campaign analysis data retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       campaign_id:
 *                         type: integer
 *                         example: -1
 *                       call_type:
 *                         type: string
 *                         example: "QC"
 *                       total_calls:
 *                         type: integer
 *                         example: 200
 *                       avg_duration:
 *                         type: number
 *                         example: 245.5
 *                       successful_calls:
 *                         type: integer
 *                         example: 180
 *                       success_rate:
 *                         type: number
 *                         example: 90.0
 *       500:
 *         description: Internal server error
 */
router.get('/analytics/campaign-analysis', webhookController.getCampaignAnalysis);

/**
 * @swagger
 * /api/webhooks/health:
 *   get:
 *     summary: Health check endpoint
 *     description: Check the health status of the webhook service
 *     tags: [Webhooks]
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
 *                   example: "Webhook service is healthy"
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: "healthy"
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                     uptime:
 *                       type: number
 *                       example: 3600
 *                     memory:
 *                       type: object
 *                     version:
 *                       type: string
 *                       example: "1.0.0"
 *       500:
 *         description: Service is unhealthy
 */
router.get('/health', webhookController.healthCheck);

export default router;
