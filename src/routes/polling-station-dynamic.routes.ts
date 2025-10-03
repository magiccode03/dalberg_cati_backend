/**
 * Master Polling Station Dynamic Routes
 * PRIMARY USED IN PMT DASHBOARD - API routes for polling station dynamic functionality
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery, validateBody, sanitizeInput } from '@/middleware/validation';
import { asyncHandler } from '@/utils/error-handler';
import { 
  MasterPollingStationDynamicSearchDto,
  CreateMasterPollingStationDynamicDto,
  UpdateMasterPollingStationDynamicDto,
  BulkUpdateMasterPollingStationDynamicDto,
  BulkDeleteMasterPollingStationDynamicDto,
  CalculateValidInterviewDto,
  DownloadPSListDto,
  UploadPSListDto
} from '@/dto/polling-station-dynamic.dto';
import { pollingStationDynamicController } from '@/controllers/polling-station-dynamic.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Polling Station Dynamic
 *   description: Master Polling Station Dynamic management (PRIMARY USED IN PMT DASHBOARD)
 */

/**
 * @swagger
 * /api/polling-station-dynamic:
 *   get:
 *     summary: Get all polling station dynamic records
 *     description: Retrieve polling station dynamic records with filtering, pagination, and sorting
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: ac_code
 *         in: query
 *         description: Filter by Assembly Constituency code
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 10000
 *       - name: lot_no
 *         in: query
 *         description: Filter by lot number
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *       - name: ac_lot
 *         in: query
 *         description: Filter by AC lot (partial match)
 *         required: false
 *         schema:
 *           type: string
 *       - name: polling_station_no
 *         in: query
 *         description: Filter by polling station number (partial match)
 *         required: false
 *         schema:
 *           type: string
 *       - name: polling_station_name
 *         in: query
 *         description: Filter by polling station name (partial match)
 *         required: false
 *         schema:
 *           type: string
 *       - name: polling_station_name_l2
 *         in: query
 *         description: Filter by polling station name L2 (partial match)
 *         required: false
 *         schema:
 *           type: string
 *       - name: polling_station_location
 *         in: query
 *         description: Filter by polling station location (partial match)
 *         required: false
 *         schema:
 *           type: string
 *       - name: booth_no
 *         in: query
 *         description: Filter by booth number
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *       - name: ps_no_location
 *         in: query
 *         description: Filter by PS no location (partial match)
 *         required: false
 *         schema:
 *           type: string
 *       - name: valid_interview
 *         in: query
 *         description: Filter by valid interview count
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 0
 *           maximum: 1000
 *       - name: valid_interview_limit
 *         in: query
 *         description: Filter by valid interview limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 0
 *           maximum: 1000
 *       - name: gps
 *         in: query
 *         description: Filter by GPS coordinates (partial match)
 *         required: false
 *         schema:
 *           type: string
 *       - name: week_no
 *         in: query
 *         description: Filter by week number
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *       - name: pc_code
 *         in: query
 *         description: Filter by Parliamentary Constituency code
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *       - name: gps_qc_required
 *         in: query
 *         description: Filter by GPS QC required flag
 *         required: false
 *         schema:
 *           type: boolean
 *       - name: booster
 *         in: query
 *         description: Filter by booster flag
 *         required: false
 *         schema:
 *           type: boolean
 *       - name: page
 *         in: query
 *         description: Page number for pagination
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 1
 *       - name: limit
 *         in: query
 *         description: Number of items per page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *       - name: sortBy
 *         in: query
 *         description: Field to sort by
 *         required: false
 *         schema:
 *           type: string
 *           default: 'id'
 *       - name: sortOrder
 *         in: query
 *         description: Sort order
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: 'asc'
 *     responses:
 *       200:
 *         description: Polling station dynamic records retrieved successfully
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
 *                         $ref: '#/components/schemas/MasterPollingStationDynamicResponse'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *                     filters:
 *                       type: object
 *                 message:
 *                   type: string
 *                   example: 'Polling station dynamic records retrieved successfully'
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
router.get('/', 
  requireAuthMiddleware,
  validateQuery(MasterPollingStationDynamicSearchDto),
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.getAll.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/{id}:
 *   get:
 *     summary: Get polling station dynamic record by ID
 *     description: Retrieve a specific polling station dynamic record by its ID
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: Polling station dynamic record ID
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Polling station dynamic record retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/MasterPollingStationDynamicResponse'
 *                 message:
 *                   type: string
 *                   example: 'Polling station dynamic record retrieved successfully'
 *       404:
 *         description: Polling station dynamic record not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.get('/:id', 
  requireAuthMiddleware,
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.getById.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic:
 *   post:
 *     summary: Create new polling station dynamic record
 *     description: Create a new polling station dynamic record
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateMasterPollingStationDynamic'
 *     responses:
 *       201:
 *         description: Polling station dynamic record created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/MasterPollingStationDynamicResponse'
 *                 message:
 *                   type: string
 *                   example: 'Polling station dynamic record created successfully'
 *       400:
 *         description: Bad request - Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.post('/', 
  requireAuthMiddleware,
  validateBody(CreateMasterPollingStationDynamicDto),
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.create.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/{id}:
 *   put:
 *     summary: Update polling station dynamic record
 *     description: Update an existing polling station dynamic record
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: Polling station dynamic record ID
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMasterPollingStationDynamic'
 *     responses:
 *       200:
 *         description: Polling station dynamic record updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/MasterPollingStationDynamicResponse'
 *                 message:
 *                   type: string
 *                   example: 'Polling station dynamic record updated successfully'
 *       404:
 *         description: Polling station dynamic record not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       400:
 *         description: Bad request - Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.put('/:id', 
  requireAuthMiddleware,
  validateBody(UpdateMasterPollingStationDynamicDto),
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.update.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/{id}:
 *   delete:
 *     summary: Delete polling station dynamic record
 *     description: Delete a polling station dynamic record by ID
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: Polling station dynamic record ID
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Polling station dynamic record deleted successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                 message:
 *                   type: string
 *                   example: 'Polling station dynamic record deleted successfully'
 *       404:
 *         description: Polling station dynamic record not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.delete('/:id', 
  requireAuthMiddleware,
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.delete.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/bulk-update:
 *   put:
 *     summary: Bulk update polling station dynamic records
 *     description: Update multiple polling station dynamic records at once
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BulkUpdateMasterPollingStationDynamic'
 *     responses:
 *       200:
 *         description: Bulk update completed successfully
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
 *                     updated:
 *                       type: integer
 *                       example: 5
 *                     failed:
 *                       type: integer
 *                       example: 0
 *                 message:
 *                   type: string
 *                   example: 'Bulk update completed successfully'
 *       400:
 *         description: Bad request - Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.put('/bulk-update', 
  requireAuthMiddleware,
  validateBody(BulkUpdateMasterPollingStationDynamicDto),
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.bulkUpdate.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/bulk-delete:
 *   delete:
 *     summary: Bulk delete polling station dynamic records
 *     description: Delete multiple polling station dynamic records at once
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BulkDeleteMasterPollingStationDynamic'
 *     responses:
 *       200:
 *         description: Bulk delete completed successfully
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
 *                     deleted:
 *                       type: integer
 *                       example: 5
 *                     failed:
 *                       type: integer
 *                       example: 0
 *                 message:
 *                   type: string
 *                   example: 'Bulk delete completed successfully'
 *       400:
 *         description: Bad request - Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.delete('/bulk-delete', 
  requireAuthMiddleware,
  validateBody(BulkDeleteMasterPollingStationDynamicDto),
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.bulkDelete.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/calculate-valid-interview:
 *   post:
 *     summary: Calculate valid interview for polling stations
 *     description: Calculate and update valid interview counts for polling stations
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: ac_code
 *         in: query
 *         description: Filter by Assembly Constituency code
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 10000
 *       - name: lot_no
 *         in: query
 *         description: Filter by lot number
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *     responses:
 *       200:
 *         description: Valid interview calculation completed successfully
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
 *                     updated:
 *                       type: integer
 *                       example: 10
 *                     message:
 *                       type: string
 *                       example: 'Successfully updated 10 polling station records with valid interview data'
 *                 message:
 *                   type: string
 *                   example: 'Valid interview calculation completed successfully'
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
router.post('/calculate-valid-interview', 
  requireAuthMiddleware,
  validateQuery(CalculateValidInterviewDto),
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.calculateValidInterview.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/download-ps-list:
 *   get:
 *     summary: Download PS list
 *     description: Download polling station list as CSV or Excel file
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: ac_code
 *         in: query
 *         description: Filter by Assembly Constituency code
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 10000
 *       - name: lot_no
 *         in: query
 *         description: Filter by lot number
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *       - name: format
 *         in: query
 *         description: File format
 *         required: false
 *         schema:
 *           type: string
 *           enum: [csv, excel]
 *           default: csv
 *     responses:
 *       200:
 *         description: PS list downloaded successfully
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
 *                     file_path:
 *                       type: string
 *                       example: '/downloads/polling_stations_2025-01-25.csv'
 *                     count:
 *                       type: integer
 *                       example: 100
 *                 message:
 *                   type: string
 *                   example: 'PS list downloaded successfully'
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
router.get('/download-ps-list', 
  requireAuthMiddleware,
  validateQuery(DownloadPSListDto),
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.downloadPSList.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/upload-ps-list:
 *   post:
 *     summary: Upload PS list
 *     description: Upload and import polling station list from CSV file
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UploadPSList'
 *     responses:
 *       200:
 *         description: PS list uploaded successfully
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
 *                     imported:
 *                       type: integer
 *                       example: 95
 *                     skipped:
 *                       type: integer
 *                       example: 5
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ['Row 10: Invalid GPS format', 'Row 15: Missing AC code']
 *                 message:
 *                   type: string
 *                   example: 'PS list uploaded successfully'
 *       400:
 *         description: Bad request - Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.post('/upload-ps-list', 
  requireAuthMiddleware,
  validateBody(UploadPSListDto),
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.uploadPSList.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/{id}/full-name:
 *   get:
 *     summary: Get polling station full name
 *     description: Get the full name of a polling station (including L2 name if available)
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: Polling station dynamic record ID
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Polling station full name retrieved successfully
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
 *                     full_name:
 *                       type: string
 *                       example: 'Central School (Main Campus)'
 *                 message:
 *                   type: string
 *                   example: 'Polling station full name retrieved successfully'
 *       404:
 *         description: Polling station dynamic record not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.get('/:id/full-name', 
  requireAuthMiddleware,
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.getFullName.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/{id}/name-and-code:
 *   get:
 *     summary: Get PS name and code
 *     description: Get the polling station name and code combination
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         description: Polling station dynamic record ID
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: PS name and code retrieved successfully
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
 *                     name_and_code:
 *                       type: string
 *                       example: 'Central School (PS001)'
 *                 message:
 *                   type: string
 *                   example: 'PS name and code retrieved successfully'
 *       404:
 *         description: Polling station dynamic record not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.get('/:id/name-and-code', 
  requireAuthMiddleware,
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.getNameAndCode.bind(pollingStationDynamicController))
);

/**
 * @swagger
 * /api/polling-station-dynamic/validate-gps:
 *   post:
 *     summary: Validate GPS coordinates
 *     description: Validate GPS coordinates format
 *     tags: [Polling Station Dynamic]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - gps
 *             properties:
 *               gps:
 *                 type: string
 *                 example: '28.6139,77.2090'
 *                 description: GPS coordinates in "latitude,longitude" format
 *     responses:
 *       200:
 *         description: GPS validation completed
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
 *                     valid:
 *                       type: boolean
 *                       example: true
 *                     gps:
 *                       type: string
 *                       example: '28.6139,77.2090'
 *                 message:
 *                   type: string
 *                   example: 'GPS coordinates are valid'
 *       400:
 *         description: Bad request - GPS coordinates are required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
router.post('/validate-gps', 
  requireAuthMiddleware,
  sanitizeInput,
  asyncHandler(pollingStationDynamicController.validateGPS.bind(pollingStationDynamicController))
);

export default router;
