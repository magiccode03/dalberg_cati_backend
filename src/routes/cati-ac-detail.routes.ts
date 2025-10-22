import { Router } from 'express';
import { CatiAcDetailController } from '@/controllers/cati-ac-detail.controller';
import { CatiSurveyAssignmentController } from '@/controllers/cati-survey-assignment.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { CatiAcDetailQueryDto } from '@/dto/cati.dto';

const router = Router();
const catiAcDetailController = new CatiAcDetailController();
const catiSurveyAssignmentController = new CatiSurveyAssignmentController();

/**
 * @swagger
 * components:
 *   schemas:
 *     CatiAcDetail:
 *       type: object
 *       required:
 *         - id
 *         - ac_code
 *         - ac_name
 *         - state_code
 *         - state_name
 *         - district_code
 *         - district_name
 *         - pc_code
 *         - pc_name
 *         - total_polling_stations
 *         - total_voters
 *         - male_voters
 *         - female_voters
 *         - other_voters
 *         - reserved_category
 *         - status
 *         - created_at
 *         - updated_at
 *       properties:
 *         id:
 *           type: integer
 *           description: Unique identifier for the AC
 *           example: 1
 *         ac_code:
 *           type: string
 *           description: Assembly Constituency code
 *           example: "AC001"
 *         ac_name:
 *           type: string
 *           description: Assembly Constituency name
 *           example: "Mekliganj"
 *         state_code:
 *           type: string
 *           description: State code
 *           example: "WB"
 *         state_name:
 *           type: string
 *           description: State name
 *           example: "West Bengal"
 *         district_code:
 *           type: string
 *           description: District code
 *           example: "COO"
 *         district_name:
 *           type: string
 *           description: District name
 *           example: "Cooch Behar"
 *         pc_code:
 *           type: string
 *           description: Parliamentary Constituency code
 *           example: "PC001"
 *         pc_name:
 *           type: string
 *           description: Parliamentary Constituency name
 *           example: "Cooch Behar"
 *         total_polling_stations:
 *           type: integer
 *           description: Total number of polling stations
 *           example: 250
 *         total_voters:
 *           type: integer
 *           description: Total number of voters
 *           example: 150000
 *         male_voters:
 *           type: integer
 *           description: Number of male voters
 *           example: 75000
 *         female_voters:
 *           type: integer
 *           description: Number of female voters
 *           example: 74000
 *         other_voters:
 *           type: integer
 *           description: Number of other gender voters
 *           example: 1000
 *         reserved_category:
 *           type: string
 *           enum: [GEN, SC, ST]
 *           description: Reserved category
 *           example: "GEN"
 *         status:
 *           type: string
 *           description: AC status
 *           example: "Active"
 *         created_at:
 *           type: string
 *           format: date-time
 *           description: Creation timestamp
 *           example: "2024-01-01T00:00:00.000Z"
 *         updated_at:
 *           type: string
 *           format: date-time
 *           description: Last update timestamp
 *           example: "2024-01-01T00:00:00.000Z"
 *     
 *     CatiAcDetailSummary:
 *       type: object
 *       properties:
 *         total_ac:
 *           type: integer
 *           description: Total number of ACs
 *           example: 294
 *         total_voters:
 *           type: integer
 *           description: Total voters across all ACs
 *           example: 50000000
 *         total_polling_stations:
 *           type: integer
 *           description: Total polling stations across all ACs
 *           example: 75000
 *         ac_by_category:
 *           type: object
 *           description: ACs grouped by reserved category
 *           example:
 *             GEN: 200
 *             SC: 60
 *             ST: 34
 *         ac_by_status:
 *           type: object
 *           description: ACs grouped by status
 *           example:
 *             Active: 290
 *             Inactive: 4
 *         top_ac_by_voters:
 *           type: array
 *           description: Top ACs by voter count
 *           items:
 *             type: object
 *             properties:
 *               ac_code:
 *                 type: string
 *                 example: "AC001"
 *               ac_name:
 *                 type: string
 *                 example: "Mekliganj"
 *               total_voters:
 *                 type: integer
 *                 example: 200000
 *     
 *     CatiAcDetailResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           $ref: '#/components/schemas/CatiAcDetail'
 *         message:
 *           type: string
 *           example: "AC detail retrieved successfully"
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: "2024-01-01T00:00:00.000Z"
 *     
 *     CatiAcDetailListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/CatiAcDetail'
 *         pagination:
 *           type: object
 *           properties:
 *             page:
 *               type: integer
 *               example: 1
 *             limit:
 *               type: integer
 *               example: 10
 *             total:
 *               type: integer
 *               example: 100
 *             totalPages:
 *               type: integer
 *               example: 10
 *         message:
 *           type: string
 *           example: "AC details retrieved successfully"
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: "2024-01-01T00:00:00.000Z"
 *     
 *     CatiAcDetailSummaryResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           $ref: '#/components/schemas/CatiAcDetailSummary'
 *         message:
 *           type: string
 *           example: "AC detail summary retrieved successfully"
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: "2024-01-01T00:00:00.000Z"
 */

/**
 * @swagger
 * /api/cati/ac-details/{acCode}:
 *   get:
 *     summary: Get AC detail by AC code
 *     description: Retrieve detailed information about a specific Assembly Constituency by its code
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: acCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Assembly Constituency code
 *         example: "AC001"
 *     responses:
 *       200:
 *         description: AC detail retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CatiAcDetailResponse'
 *       400:
 *         description: Bad request - AC code is required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: AC detail not found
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
router.get('/:acCode', requireAuthMiddleware, catiAcDetailController.getAcDetailByCode);

/**
 * @swagger
 * /api/cati/ac-details:
 *   get:
 *     summary: Get all AC details with filters and pagination
 *     description: Retrieve a list of Assembly Constituency details with optional filtering and pagination
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: string
 *         description: Filter by AC code
 *         example: "AC001"
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by AC name (partial match)
 *         example: "Mekliganj"
 *       - in: query
 *         name: state_code
 *         schema:
 *           type: string
 *         description: Filter by state code
 *         example: "WB"
 *       - in: query
 *         name: state_name
 *         schema:
 *           type: string
 *         description: Filter by state name (partial match)
 *         example: "West Bengal"
 *       - in: query
 *         name: district_code
 *         schema:
 *           type: string
 *         description: Filter by district code
 *         example: "COO"
 *       - in: query
 *         name: district_name
 *         schema:
 *           type: string
 *         description: Filter by district name (partial match)
 *         example: "Cooch Behar"
 *       - in: query
 *         name: pc_code
 *         schema:
 *           type: string
 *         description: Filter by PC code
 *         example: "PC001"
 *       - in: query
 *         name: pc_name
 *         schema:
 *           type: string
 *         description: Filter by PC name (partial match)
 *         example: "Cooch Behar"
 *       - in: query
 *         name: reserved_category
 *         schema:
 *           type: string
 *           enum: [GEN, SC, ST]
 *         description: Filter by reserved category
 *         example: "GEN"
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filter by status
 *         example: "Active"
 *       - in: query
 *         name: min_voters
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Minimum total voters
 *         example: 100000
 *       - in: query
 *         name: max_voters
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Maximum total voters
 *         example: 300000
 *       - in: query
 *         name: min_polling_stations
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Minimum total polling stations
 *         example: 100
 *       - in: query
 *         name: max_polling_stations
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Maximum total polling stations
 *         example: 500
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
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *         example: 10
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           default: "ac_name"
 *         description: Field to sort by
 *         example: "total_voters"
 *       - in: query
 *         name: sort_order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: "ASC"
 *         description: Sort order
 *         example: "DESC"
 *     responses:
 *       200:
 *         description: AC details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CatiAcDetailListResponse'
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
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
router.get('/', requireAuthMiddleware, catiAcDetailController.getAllAcDetails);

/**
 * @swagger
 * /api/cati/ac-details/summary:
 *   get:
 *     summary: Get AC detail summary statistics
 *     description: Retrieve summary statistics for all Assembly Constituencies
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: AC detail summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CatiAcDetailSummaryResponse'
 *       401:
 *         description: Unauthorized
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
router.get('/summary', requireAuthMiddleware, catiAcDetailController.getAcDetailSummary);

/**
 * @swagger
 * /api/cati/ac-details/check/{acCode}:
 *   get:
 *     summary: Check if AC code exists
 *     description: Check whether a specific AC code exists in the database
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: acCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Assembly Constituency code to check
 *         example: "AC001"
 *     responses:
 *       200:
 *         description: AC code existence check completed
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
 *                     acCode:
 *                       type: string
 *                       example: "AC001"
 *                     exists:
 *                       type: boolean
 *                       example: true
 *                 message:
 *                   type: string
 *                   example: "AC code existence check completed"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-01T00:00:00.000Z"
 *       400:
 *         description: Bad request - AC code is required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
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
router.get('/check/:acCode', requireAuthMiddleware, catiAcDetailController.checkAcCodeExists);

/**
 * @swagger
 * /api/cati/ac-details/state/{stateCode}:
 *   get:
 *     summary: Get AC details by state
 *     description: Retrieve all Assembly Constituency details for a specific state
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stateCode
 *         required: true
 *         schema:
 *           type: string
 *         description: State code
 *         example: "WB"
 *     responses:
 *       200:
 *         description: AC details by state retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CatiAcDetail'
 *                 message:
 *                   type: string
 *                   example: "AC details by state retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-01T00:00:00.000Z"
 *       400:
 *         description: Bad request - State code is required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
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
router.get('/zone/:zoneCode', requireAuthMiddleware, catiAcDetailController.getAcDetailsByZone);

/**
 * @swagger
 * /api/cati/ac-details/district/{districtCode}:
 *   get:
 *     summary: Get AC details by district
 *     description: Retrieve all Assembly Constituency details for a specific district
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: districtCode
 *         required: true
 *         schema:
 *           type: string
 *         description: District code
 *         example: "COO"
 *     responses:
 *       200:
 *         description: AC details by district retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CatiAcDetail'
 *                 message:
 *                   type: string
 *                   example: "AC details by district retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-01T00:00:00.000Z"
 *       400:
 *         description: Bad request - District code is required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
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
router.get('/district/:districtCode', requireAuthMiddleware, catiAcDetailController.getAcDetailsByDistrict);

/**
 * @swagger
 * /api/cati/ac-details/search:
 *   get:
 *     summary: Search AC details
 *     description: Search Assembly Constituency details with advanced filtering
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search term
 *         example: "Mekliganj"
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
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *         example: 10
 *     responses:
 *       200:
 *         description: AC details search completed successfully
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
 *                     searchTerm:
 *                       type: string
 *                       example: "Mekliganj"
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/CatiAcDetail'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 10
 *                         total:
 *                           type: integer
 *                           example: 5
 *                         totalPages:
 *                           type: integer
 *                           example: 1
 *                 message:
 *                   type: string
 *                   example: "AC details search completed successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-01T00:00:00.000Z"
 *       400:
 *         description: Bad request - Search term is required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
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
router.get('/search', requireAuthMiddleware, catiAcDetailController.searchAcDetails);

/**
 * @swagger
 * /api/cati/ac-details/voter-stats:
 *   get:
 *     summary: Get AC details with voter statistics
 *     description: Retrieve AC details with comprehensive voter statistics
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *         example: 10
 *     responses:
 *       200:
 *         description: AC details with voter statistics retrieved successfully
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
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/CatiAcDetail'
 *                     voterStats:
 *                       type: object
 *                       properties:
 *                         totalVoters:
 *                           type: integer
 *                           example: 5000000
 *                         totalMaleVoters:
 *                           type: integer
 *                           example: 2500000
 *                         totalFemaleVoters:
 *                           type: integer
 *                           example: 2400000
 *                         totalOtherVoters:
 *                           type: integer
 *                           example: 100000
 *                         averageVotersPerAC:
 *                           type: integer
 *                           example: 170000
 *                         maxVoters:
 *                           type: integer
 *                           example: 300000
 *                         minVoters:
 *                           type: integer
 *                           example: 50000
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 10
 *                         total:
 *                           type: integer
 *                           example: 100
 *                         totalPages:
 *                           type: integer
 *                           example: 10
 *                 message:
 *                   type: string
 *                   example: "AC details with voter statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-01T00:00:00.000Z"
 *       401:
 *         description: Unauthorized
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
router.get('/interview-stats', requireAuthMiddleware, catiAcDetailController.getAcDetailsWithInterviewStats);

// =============================================================================
// CATI SURVEY ASSIGNMENT ROUTES
// =============================================================================

/**
 * @swagger
 * /api/cati/assign-data:
 *   post:
 *     summary: Assign data to telecaller for calling survey
 *     description: Assign up to 150 records from caller_master_data to a telecaller for survey calling
 *     tags: [CATI AC Details]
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
 *               - ac_code
 *             properties:
 *               teleform_user_id:
 *                 type: integer
 *                 description: Telecaller user ID
 *                 example: 10
 *               ac_code:
 *                 type: integer
 *                 description: Assembly Constituency code
 *                 example: 105
 *     responses:
 *       200:
 *         description: Data assigned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Data assigned to telecaller successfully" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     assigned_count: { type: integer, example: 20 }
 *                     teleform_user_id: { type: integer, example: 10 }
 *                     ac_code: { type: integer, example: 105 }
 *                     assignment_date: { type: string, format: date-time }
 *                     assigned_phones: { type: array, items: { type: string }, example: ["9876543210", "9876543211"] }
 *                     message: { type: string, example: "Successfully assigned 20 records..." }
 *       400:
 *         description: Bad request or validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: No available data found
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
router.post('/assign-data', requireAuthMiddleware, catiSurveyAssignmentController.assignDataToTelecaller);

/**
 * @swagger
 * /api/cati/unassign-data:
 *   post:
 *     summary: Unassign data from telecaller
 *     description: |
 *       Unassigns calling data from a telecaller. Only unassigns records with status=0 (Not started).
 *       
 *       **Process:**
 *       1. Finds records in cati_survey_calling_interview where status=0
 *       2. Updates caller_master_data status back to 1 (available)
 *       3. Deletes records from cati_survey_calling_interview
 *       
 *       **Database Tables:**
 *       - cati_survey_calling_interview (source for phone numbers)
 *       - caller_master_data (status updated back to 1)
 *     tags: [CATI AC Details]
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
 *               - ac_code
 *             properties:
 *               teleform_user_id:
 *                 type: integer
 *                 description: Telecaller user ID
 *                 example: 10
 *               ac_code:
 *                 type: integer
 *                 description: Assembly Constituency code
 *                 example: 105
 *     responses:
 *       200:
 *         description: Data unassigned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Data unassigned from telecaller successfully" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     unassigned_count: { type: integer, example: 20 }
 *                     teleform_user_id: { type: integer, example: 10 }
 *                     ac_code: { type: integer, example: 105 }
 *                     unassignment_date: { type: string, format: date-time }
 *                     unassigned_phones: { type: array, items: { type: string }, example: ["9876543210", "9876543211"] }
 *                     message: { type: string, example: "Successfully unassigned 20 records..." }
 *       400:
 *         description: Bad request or validation error
 *       404:
 *         description: No data found to unassign
 *       500:
 *         description: Internal server error
 */
router.post('/unassign-data', requireAuthMiddleware, catiSurveyAssignmentController.unassignDataFromTelecaller);

/**
 * @swagger
 * /api/cati/qc/unassign-data:
 *   post:
 *     summary: Unassign QC user from survey data
 *     description: |
 *       Unassigns QC user from survey data. Removes QC assignment from surveys.
 *       
 *       **Process:**
 *       1. Finds surveys assigned to the QC user for the specified AC
 *       2. Updates surveys to remove QC assignment (sets qc_teleform_user_id to NULL)
 *       3. Resets QC status fields (qc, qc_assign_date, qc_status, qc_complete_date)
 *       
 *       **Database Tables:**
 *       - cati_survey_calling_interview (QC assignment fields updated)
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_teleform_user_id
 *               - ac_code
 *             properties:
 *               qc_teleform_user_id:
 *                 type: integer
 *                 minimum: 1
 *                 description: QC user ID to unassign
 *                 example: 1003
 *               ac_code:
 *                 type: integer
 *                 minimum: 1
 *                 description: Assembly Constituency code
 *                 example: 47
 *     responses:
 *       200:
 *         description: QC user unassigned successfully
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
 *                   example: "QC user unassigned from survey data successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     unassigned_count:
 *                       type: integer
 *                       description: Number of surveys unassigned
 *                       example: 25
 *                     qc_teleform_user_id:
 *                       type: integer
 *                       description: QC user ID
 *                       example: 1003
 *                     ac_code:
 *                       type: integer
 *                       description: Assembly Constituency code
 *                       example: 47
 *                     unassignment_date:
 *                       type: string
 *                       format: date-time
 *                       description: Date when unassignment was performed
 *                     unassigned_survey_ids:
 *                       type: array
 *                       items:
 *                         type: integer
 *                       description: List of survey IDs that were unassigned
 *                       example: [12345, 12346, 12347]
 *                     message:
 *                       type: string
 *                       description: Detailed success message
 *                       example: "Successfully unassigned 25 surveys from QC user 1003 for AC 47"
 *       400:
 *         description: Bad request - validation failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: No surveys found to unassign
 *       500:
 *         description: Internal server error
 */
router.post('/qc/unassign-data', requireAuthMiddleware, catiSurveyAssignmentController.unassignQcUserFromSurvey);

/**
 * @swagger
 * /api/cati/assignment-stats/{acCode}/{teleformUserId}:
 *   get:
 *     summary: Get assignment statistics
 *     description: Get statistics for data assignments to a telecaller for a specific AC
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: acCode
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 105
 *       - in: path
 *         name: teleformUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Telecaller user ID
 *         example: 10
 *     responses:
 *       200:
 *         description: Assignment statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Assignment statistics retrieved successfully" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_available: { type: integer, example: 150 }
 *                     assigned_in_batch: { type: integer, example: 20 }
 *                     remaining_available: { type: integer, example: 130 }
 *                     ac_code: { type: integer, example: 105 }
 *                     teleform_user_id: { type: integer, example: 10 }
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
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
router.get('/assignment-stats/:acCode/:teleformUserId', requireAuthMiddleware, catiSurveyAssignmentController.getAssignmentStatistics);

/**
 * @swagger
 * /api/cati/assignment-history/{teleformUserId}:
 *   get:
 *     summary: Get telecaller assignment history
 *     description: Get assignment history for a specific telecaller
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teleformUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Telecaller user ID
 *         example: 10
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 100
 *         description: Number of records to return
 *     responses:
 *       200:
 *         description: Assignment history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Telecaller assignment history retrieved successfully" }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id: { type: integer, example: 12345 }
 *                       ac_code: { type: integer, example: 105 }
 *                       phone: { type: string, example: "9876543210" }
 *                       status: { type: integer, example: 0 }
 *                       generate_date: { type: string, format: date }
 *                       created_at: { type: integer, example: 1704067200 }
 *                       ac_name: { type: string, example: "Sample AC" }
 *                       district_name: { type: string, example: "Sample District" }
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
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
router.get('/assignment-history/:teleformUserId', requireAuthMiddleware, catiSurveyAssignmentController.getTelecallerAssignmentHistory);

/**
 * @swagger
 * /api/cati/available-data/{acCode}:
 *   get:
 *     summary: Check available data for AC
 *     description: Check how many records are available for assignment in a specific AC
 *     tags: [CATI AC Details]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: acCode
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assembly Constituency code
 *         example: 105
 *     responses:
 *       200:
 *         description: Available data check completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Available data check completed successfully" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     acCode: { type: integer, example: 105 }
 *                     availableCount: { type: integer, example: 150 }
 *                     hasData: { type: boolean, example: true }
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: AC code not found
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
router.get('/available-data/:acCode', requireAuthMiddleware, catiSurveyAssignmentController.checkAvailableDataForAc);

/**
 * @swagger
 * /api/cati/validate-assignment:
 *   post:
 *     summary: Validate assignment request
 *     description: Validate if an assignment request is valid before processing
 *     tags: [CATI AC Details]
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
 *               - ac_code
 *             properties:
 *               teleform_user_id:
 *                 type: integer
 *                 description: Telecaller user ID
 *                 example: 10
 *               ac_code:
 *                 type: integer
 *                 description: Assembly Constituency code
 *                 example: 105
 *     responses:
 *       200:
 *         description: Assignment validation completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Assignment validation completed" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     isValid: { type: boolean, example: true }
 *                     errors: { type: array, items: { type: string }, example: [] }
 *                     acCodeExists: { type: boolean, example: true }
 *                     telecallerExists: { type: boolean, example: true }
 *                     availableDataCount: { type: integer, example: 150 }
 *       400:
 *         description: Bad request or validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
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
router.post('/validate-assignment', requireAuthMiddleware, catiSurveyAssignmentController.validateAssignmentRequest);

export default router;
