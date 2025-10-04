import { Router } from 'express';
import { internalDashboardController } from '@/controllers/fd/internal-dashboard.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { 
  InternalDashboardQueryDto, 
  InternalDashboardStatisticsQueryDto, 
  ACDetailsQueryDto, 
  ExportFormatDto 
} from '@/dto/fd/internal-dashboard.dto';

/**
 * Internal Dashboard Routes
 * Routes for the Internal Dashboard module in the Bihar Poll 202504 survey system
 */
const router = Router();

/**
 * @swagger
 * tags:
 *   name: Internal Dashboard
 *   description: Internal Dashboard API for PMT vs Client Portal data comparison
 */

/**
 * @swagger
 * /api/fd/internal-dashboard:
 *   get:
 *     summary: Get internal dashboard data
 *     description: Retrieve comprehensive dashboard data comparing PMT and Client Portal data across all Assembly Constituencies
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_code
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Filter by Assembly Constituency code
 *         example: 101
 *       - in: query
 *         name: ac_name
 *         schema:
 *           type: string
 *         description: Filter by Assembly Constituency name (partial match)
 *         example: "Delhi"
 *       - in: query
 *         name: district_code
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Filter by District code
 *         example: 1
 *       - in: query
 *         name: district_name
 *         schema:
 *           type: string
 *         description: Filter by District name (partial match)
 *         example: "North Delhi"
 *       - in: query
 *         name: pc_code
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Filter by Parliamentary Constituency code
 *         example: 1
 *       - in: query
 *         name: pc_name
 *         schema:
 *           type: string
 *         description: Filter by Parliamentary Constituency name (partial match)
 *         example: "Delhi North"
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Filter by Agency ID
 *         example: 1
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter data from this date
 *         example: "2024-01-01"
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter data to this date
 *         example: "2024-12-31"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Number of records per page
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *     responses:
 *       200:
 *         description: Internal dashboard data retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       ac_code:
 *                         type: integer
 *                         example: 101
 *                       ac_name:
 *                         type: string
 *                         example: "Valmiki Nagar"
 *                       target_sample:
 *                         type: integer
 *                         example: 300
 *                       valid_client:
 *                         type: integer
 *                         example: 323
 *                       valid_pmt:
 *                         type: integer
 *                         example: 310
 *                       difference:
 *                         type: integer
 *                         example: -13
 *                       color_code:
 *                         type: string
 *                         example: "#b4eed4"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 543
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     total_pages:
 *                       type: integer
 *                       example: 11
 *                     has_next:
 *                       type: boolean
 *                       example: true
 *                     has_previous:
 *                       type: boolean
 *                       example: false
 *                 totals:
 *                   type: object
 *                   properties:
 *                     total_target_sample:
 *                       type: integer
 *                       example: 50000
 *                     valid_client:
 *                       type: integer
 *                       example: 41033
 *                     valid_pmt:
 *                       type: integer
 *                       example: 50025
 *                     total_difference:
 *                       type: integer
 *                       example: 8992
 *                     completion_percentage:
 *                       type: number
 *                       example: 100.05
 *                     data_sync_status:
 *                       type: string
 *                       enum: [good, warning, critical]
 *                       example: "good"
 *                 message:
 *                   type: string
 *                   example: "Internal dashboard data retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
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
 *                   example: "Invalid AC code"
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
 *                   example: "Authentication required"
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
router.get('/', 
  requireAuthMiddleware,
  internalDashboardController.getDashboardData
);

/**
 * @swagger
 * /api/fd/internal-dashboard/statistics:
 *   get:
 *     summary: Get dashboard statistics
 *     description: Retrieve key statistics for dashboard cards and metrics
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter statistics from this date
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter statistics to this date
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Filter by Agency ID
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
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
 *                     total_client_data:
 *                       type: integer
 *                       example: 41033
 *                     total_pmt_data:
 *                       type: integer
 *                       example: 50025
 *                     formatted_client_data:
 *                       type: string
 *                       example: "41,033"
 *                     formatted_pmt_data:
 *                       type: string
 *                       example: "50,025"
 *                     total_acs:
 *                       type: integer
 *                       example: 543
 *                     completed_acs:
 *                       type: integer
 *                       example: 163
 *                     in_progress_acs:
 *                       type: integer
 *                       example: 271
 *                     yet_to_begin_acs:
 *                       type: integer
 *                       example: 109
 *                     completion_percentage:
 *                       type: number
 *                       example: 30.0
 *                     data_sync_accuracy:
 *                       type: number
 *                       example: 82.0
 *                 message:
 *                   type: string
 *                   example: "Dashboard statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 */
router.get('/statistics', 
  requireAuthMiddleware,
  validateQuery(InternalDashboardStatisticsQueryDto),
  internalDashboardController.getStatistics
);

/**
 * @swagger
 * /api/fd/internal-dashboard/ac/{acCode}:
 *   get:
 *     summary: Get AC details by AC code
 *     description: Retrieve detailed information for a specific Assembly Constituency
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: acCode
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Assembly Constituency code
 *         example: 101
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter data from this date
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter data to this date
 *     responses:
 *       200:
 *         description: AC details retrieved successfully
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
 *                     ac_code:
 *                       type: integer
 *                       example: 101
 *                     ac_name:
 *                       type: string
 *                       example: "Valmiki Nagar"
 *                     target_sample:
 *                       type: integer
 *                       example: 300
 *                     valid_client:
 *                       type: integer
 *                       example: 323
 *                     valid_pmt:
 *                       type: integer
 *                       example: 310
 *                     difference:
 *                       type: integer
 *                       example: -13
 *                     color_code:
 *                       type: string
 *                       example: "#b4eed4"
 *                 message:
 *                   type: string
 *                   example: "AC details retrieved successfully"
 *       404:
 *         description: AC not found
 *       500:
 *         description: Server error
 */
router.get('/ac/:acCode', 
  requireAuthMiddleware,
  validateQuery(ACDetailsQueryDto),
  internalDashboardController.getACDetails
);

/**
 * @swagger
 * /api/fd/internal-dashboard/color-rules:
 *   get:
 *     summary: Get color coding rules
 *     description: Retrieve color coding rules for difference values
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Color coding rules retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       condition:
 *                         type: string
 *                         example: "difference <= 0"
 *                       color:
 *                         type: string
 *                         example: "#b4eed4"
 *                       description:
 *                         type: string
 *                         example: "Good - No discrepancy or PMT has more data"
 *                       min_value:
 *                         type: number
 *                         example: -Infinity
 *                       max_value:
 *                         type: number
 *                         example: 0
 *                 message:
 *                   type: string
 *                   example: "Color coding rules retrieved successfully"
 *       500:
 *         description: Server error
 */
router.get('/color-rules', 
  requireAuthMiddleware,
  internalDashboardController.getColorCodingRules
);

/**
 * @swagger
 * /api/fd/internal-dashboard/filter-options:
 *   get:
 *     summary: Get filter options
 *     description: Retrieve available filter options for dropdowns
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Filter options retrieved successfully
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
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: integer
 *                             example: 101
 *                           ac_name:
 *                             type: string
 *                             example: "Valmiki Nagar"
 *                     districts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           district_code:
 *                             type: integer
 *                             example: 1
 *                           district_name:
 *                             type: string
 *                             example: "North Delhi"
 *                     pc_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           pc_code:
 *                             type: integer
 *                             example: 1
 *                           pc_name:
 *                             type: string
 *                             example: "Delhi North"
 *                     agencies:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           agency_id:
 *                             type: integer
 *                             example: 1
 *                           agency_name:
 *                             type: string
 *                             example: "Survey Agency 1"
 *                 message:
 *                   type: string
 *                   example: "Filter options retrieved successfully"
 *       500:
 *         description: Server error
 */
router.get('/filter-options', 
  requireAuthMiddleware,
  internalDashboardController.getFilterOptions
);

/**
 * @swagger
 * /api/fd/internal-dashboard/progress:
 *   get:
 *     summary: Get AC progress status
 *     description: Retrieve progress status for all Assembly Constituencies
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: AC progress status retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       ac_code:
 *                         type: integer
 *                         example: 101
 *                       ac_name:
 *                         type: string
 *                         example: "Valmiki Nagar"
 *                       status:
 *                         type: string
 *                         enum: [completed, in_progress, yet_to_begin]
 *                         example: "in_progress"
 *                       completion_percentage:
 *                         type: number
 *                         example: 75.5
 *                       target_sample:
 *                         type: integer
 *                         example: 300
 *                       achieved_sample:
 *                         type: integer
 *                         example: 226
 *                       remaining_sample:
 *                         type: integer
 *                         example: 74
 *                       color_code:
 *                         type: string
 *                         example: "#f5bcbc"
 *                 message:
 *                   type: string
 *                   example: "AC progress status retrieved successfully"
 *       500:
 *         description: Server error
 */
router.get('/progress', 
  requireAuthMiddleware,
  internalDashboardController.getACProgressStatus
);

/**
 * @swagger
 * /api/fd/internal-dashboard/quality-metrics:
 *   get:
 *     summary: Get data quality metrics
 *     description: Retrieve data quality metrics and validation statistics
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data quality metrics retrieved successfully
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
 *                     total_records:
 *                       type: integer
 *                       example: 91058
 *                     valid_records:
 *                       type: integer
 *                       example: 41033
 *                     invalid_records:
 *                       type: integer
 *                       example: 50025
 *                     quality_percentage:
 *                       type: number
 *                       example: 45.0
 *                     sync_accuracy:
 *                       type: number
 *                       example: 82.0
 *                     data_consistency_score:
 *                       type: number
 *                       example: 75.5
 *                     last_validation_date:
 *                       type: string
 *                       format: date-time
 *                 message:
 *                   type: string
 *                   example: "Data quality metrics retrieved successfully"
 *       500:
 *         description: Server error
 */
router.get('/quality-metrics', 
  requireAuthMiddleware,
  internalDashboardController.getDataQualityMetrics
);

/**
 * @swagger
 * /api/fd/internal-dashboard/summary:
 *   get:
 *     summary: Get dashboard summary
 *     description: Retrieve high-level dashboard summary with key metrics
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard summary retrieved successfully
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
 *                     total_target_sample:
 *                       type: integer
 *                       example: 50000
 *                     total_valid_client:
 *                       type: integer
 *                       example: 41033
 *                     total_valid_pmt:
 *                       type: integer
 *                       example: 50025
 *                     total_difference:
 *                       type: integer
 *                       example: 8992
 *                     completion_percentage:
 *                       type: number
 *                       example: 100.05
 *                     data_sync_status:
 *                       type: string
 *                       enum: [good, warning, critical]
 *                       example: "good"
 *                     last_updated:
 *                       type: string
 *                       format: date-time
 *                     quality_metrics:
 *                       type: object
 *                       properties:
 *                         total_records:
 *                           type: integer
 *                           example: 91058
 *                         valid_records:
 *                           type: integer
 *                           example: 41033
 *                         quality_percentage:
 *                           type: number
 *                           example: 45.0
 *                         sync_accuracy:
 *                           type: number
 *                           example: 82.0
 *                 message:
 *                   type: string
 *                   example: "Dashboard summary retrieved successfully"
 *       500:
 *         description: Server error
 */
router.get('/summary', 
  requireAuthMiddleware,
  internalDashboardController.getDashboardSummary
);

/**
 * @swagger
 * /api/fd/internal-dashboard/export:
 *   get:
 *     summary: Export dashboard data
 *     description: Export dashboard data in CSV or Excel format
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [csv, excel, json]
 *           default: csv
 *         description: Export format
 *       - in: query
 *         name: filename
 *         schema:
 *           type: string
 *         description: Custom filename for export
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter data from this date
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter data to this date
 *     responses:
 *       200:
 *         description: Data exported successfully
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               example: "AC Code,AC Name,Target Sample,Valid (Client),Valid (PMT),Difference\n101,Valmiki Nagar,300,323,310,-13"
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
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
 *                     type: object
 *                 totals:
 *                   type: object
 *                 message:
 *                   type: string
 *                   example: "Export data generated successfully"
 *       400:
 *         description: Bad request - Invalid export format
 *       500:
 *         description: Server error
 */
router.get('/export', 
  requireAuthMiddleware,
  validateQuery(ExportFormatDto),
  internalDashboardController.exportData
);

/**
 * @swagger
 * /api/fd/internal-dashboard/cards:
 *   get:
 *     summary: Get dashboard cards data
 *     description: Retrieve data for dashboard cards and key metrics
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard cards data retrieved successfully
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
 *                     total_client_data:
 *                       type: object
 *                       properties:
 *                         value:
 *                           type: integer
 *                           example: 41033
 *                         formatted:
 *                           type: string
 *                           example: "41,033"
 *                         label:
 *                           type: string
 *                           example: "Interviews Valid (Client)"
 *                         color:
 *                           type: string
 *                           example: "#28a745"
 *                     total_pmt_data:
 *                       type: object
 *                       properties:
 *                         value:
 *                           type: integer
 *                           example: 50025
 *                         formatted:
 *                           type: string
 *                           example: "50,025"
 *                         label:
 *                           type: string
 *                           example: "Interviews Valid (PMT)"
 *                         color:
 *                           type: string
 *                           example: "#007bff"
 *                     total_acs:
 *                       type: object
 *                       properties:
 *                         value:
 *                           type: integer
 *                           example: 543
 *                         formatted:
 *                           type: string
 *                           example: "543"
 *                         label:
 *                           type: string
 *                           example: "Total ACs"
 *                         color:
 *                           type: string
 *                           example: "#6c757d"
 *                     completion_percentage:
 *                       type: object
 *                       properties:
 *                         value:
 *                           type: number
 *                           example: 100.05
 *                         formatted:
 *                           type: string
 *                           example: "100.05%"
 *                         label:
 *                           type: string
 *                           example: "Completion Percentage"
 *                         color:
 *                           type: string
 *                           example: "#28a745"
 *                     data_sync_status:
 *                       type: object
 *                       properties:
 *                         value:
 *                           type: string
 *                           example: "good"
 *                         label:
 *                           type: string
 *                           example: "Data Sync Status"
 *                         color:
 *                           type: string
 *                           example: "#28a745"
 *                 message:
 *                   type: string
 *                   example: "Dashboard cards data retrieved successfully"
 *       500:
 *         description: Server error
 */
router.get('/cards', 
  requireAuthMiddleware,
  internalDashboardController.getDashboardCards
);

/**
 * @swagger
 * /api/fd/internal-dashboard/comparison:
 *   get:
 *     summary: Get AC comparison data
 *     description: Compare multiple Assembly Constituencies side by side
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ac_codes
 *         required: true
 *         schema:
 *           type: array
 *           items:
 *             type: integer
 *         description: Array of AC codes to compare
 *         example: [101, 102, 103]
 *     responses:
 *       200:
 *         description: AC comparison data retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       ac_code:
 *                         type: integer
 *                         example: 101
 *                       ac_name:
 *                         type: string
 *                         example: "Valmiki Nagar"
 *                       target_sample:
 *                         type: integer
 *                         example: 300
 *                       valid_client:
 *                         type: integer
 *                         example: 323
 *                       valid_pmt:
 *                         type: integer
 *                         example: 310
 *                       difference:
 *                         type: integer
 *                         example: -13
 *                       color_code:
 *                         type: string
 *                         example: "#b4eed4"
 *                 message:
 *                   type: string
 *                   example: "AC comparison data retrieved successfully"
 *       400:
 *         description: Bad request - AC codes array is required
 *       500:
 *         description: Server error
 */
router.get('/comparison', 
  requireAuthMiddleware,
  internalDashboardController.getACComparison
);

/**
 * @swagger
 * /api/fd/internal-dashboard/realtime:
 *   get:
 *     summary: Get real-time updates
 *     description: Retrieve real-time dashboard updates and data freshness information
 *     tags: [Internal Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Real-time updates retrieved successfully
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
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_target_sample:
 *                           type: integer
 *                           example: 50000
 *                         total_valid_client:
 *                           type: integer
 *                           example: 41033
 *                         total_valid_pmt:
 *                           type: integer
 *                           example: 50025
 *                         data_sync_status:
 *                           type: string
 *                           example: "good"
 *                     quality_metrics:
 *                       type: object
 *                       properties:
 *                         total_records:
 *                           type: integer
 *                           example: 91058
 *                         quality_percentage:
 *                           type: number
 *                           example: 45.0
 *                         sync_accuracy:
 *                           type: number
 *                           example: 82.0
 *                     last_updated:
 *                       type: string
 *                       format: date-time
 *                     data_freshness:
 *                       type: string
 *                       enum: [very_fresh, fresh, recent, stale]
 *                       example: "fresh"
 *                 message:
 *                   type: string
 *                   example: "Real-time updates retrieved successfully"
 *       500:
 *         description: Server error
 */
router.get('/realtime', 
  requireAuthMiddleware,
  internalDashboardController.getRealTimeUpdates
);

export default router;
