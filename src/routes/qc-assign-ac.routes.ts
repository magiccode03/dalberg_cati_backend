import { Router } from 'express';
import { QcAssignAcController } from '@/controllers/qc-assign-ac.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateBody, validateQuery } from '@/middleware/validation';
import { QcAssignAcDto, QcUnassignAcDto, QcInterviewListQueryDto, UpdateInterviewQcStatusDto } from '@/dto/qc-assign-ac.dto';

const router = Router();
const qcAssignAcController = new QcAssignAcController();

/**
 * @swagger
 * tags:
 *   name: QC Assign AC
 *   description: QC Assignment Management APIs
 */

/**
 * @swagger
 * /api/capi/qc/assign-ac:
 *   post:
 *     summary: Assign AC interviews to QC user
 *     description: |
 *       Assigns interviews to a QC user based on AC code.
 *       
 *       **Assignment Logic:**
 *       - Finds interviews with status = 40 (Under QC)
 *       - Filters by specified AC code
 *       - Only selects interviews where qc_id is NULL or 0
 *       - Randomly selects up to 150 interviews
 *       - Updates qc_id for selected interviews
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Table: interview
 *       
 *       **Use Cases:**
 *       - Assign pending interviews to QC users
 *       - Balance workload across QC team
 *       - Automated QC assignment
 *     tags: [QC Assign AC]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_id
 *               - ac_code
 *             properties:
 *               qc_id:
 *                 type: integer
 *                 description: QC user ID to assign interviews to
 *                 example: 1024
 *               ac_code:
 *                 type: integer
 *                 description: Assembly Constituency code
 *                 example: 126
 *     responses:
 *       200:
 *         description: Interviews assigned successfully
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
 *                     qc_id:
 *                       type: number
 *                       example: 1024
 *                     ac_code:
 *                       type: number
 *                       example: 126
 *                     assigned_count:
 *                       type: number
 *                       description: Number of interviews assigned
 *                       example: 150
 *                     available_count:
 *                       type: number
 *                       description: Total interviews available for assignment
 *                       example: 500
 *                 message:
 *                   type: string
 *                   example: "Successfully assigned 150 interviews to QC user"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid data or no interviews available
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
 *                   example: "No interviews available for assignment with the specified criteria"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       422:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post('/qc/assign-ac',
  requireAuthMiddleware,
  validateBody(QcAssignAcDto),
  qcAssignAcController.assignAcToQc
);

/**
 * @swagger
 * /api/capi/qc/unassign-ac:
 *   post:
 *     summary: Unassign AC interviews from QC user
 *     description: |
 *       Unassigns interviews from a QC user based on qc_id and ac_code.
 *       Only unassigns interviews where audio_qc_status = 3 (Pending).
 *       
 *       **What it does:**
 *       - Finds interviews with audio_qc_status = 3, matching qc_id and ac_code
 *       - Sets qc_id = NULL
 *       - Sets audio_qc_assigned_date = NULL
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Table: interview
 *       
 *       **Conditions:**
 *       - audio_qc_status = 3 (Pending only)
 *       - qc_id = {provided qc_id}
 *       - ac_code = {provided ac_code}
 *     tags: [QC Assign AC]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_id
 *               - ac_code
 *             properties:
 *               qc_id:
 *                 type: integer
 *                 description: QC user ID
 *                 example: 4
 *               ac_code:
 *                 type: integer
 *                 description: Assembly Constituency code
 *                 example: 1
 *     responses:
 *       200:
 *         description: Interviews unassigned successfully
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
 *                     qc_id:
 *                       type: integer
 *                       example: 4
 *                     ac_code:
 *                       type: integer
 *                       example: 1
 *                     unassigned_count:
 *                       type: integer
 *                       example: 8
 *                 message:
 *                   type: string
 *                   example: "Successfully unassigned 8 interviews from QC user"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - No interviews found or invalid data
 *       401:
 *         description: Unauthorized
 *       422:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post('/qc/unassign-ac',
  requireAuthMiddleware,
  validateBody(QcUnassignAcDto),
  qcAssignAcController.unassignAcFromQc
);

/**
 * @swagger
 * /api/capi/qc/gps-unassign-ac:
 *   post:
 *     summary: Unassign AC interviews from GPS QC user
 *     description: |
 *       Unassigns interviews from a GPS QC user based on gps_qc_id and ac_code.
 *       Only unassigns interviews where gps_qc_status = 3 (Pending).
 *       
 *       **What it does:**
 *       - Finds interviews with gps_qc_status = 3, matching gps_qc_id and ac_code
 *       - Sets gps_qc_id = NULL
 *       - Sets gps_qc_assigned_date = NULL
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Table: interview
 *       
 *       **Conditions:**
 *       - gps_qc_status = 3 (Pending only)
 *       - gps_qc_id = {provided gps_qc_id}
 *       - ac_code = {provided ac_code}
 *     tags: [QC Assign AC]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_id
 *               - ac_code
 *             properties:
 *               qc_id:
 *                 type: integer
 *                 description: GPS QC user ID
 *                 example: 4
 *               ac_code:
 *                 type: integer
 *                 description: Assembly Constituency code
 *                 example: 1
 *     responses:
 *       200:
 *         description: GPS QC interviews unassigned successfully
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
 *                     qc_id:
 *                       type: integer
 *                       example: 4
 *                     ac_code:
 *                       type: integer
 *                       example: 1
 *                     unassigned_count:
 *                       type: integer
 *                       example: 8
 *                 message:
 *                   type: string
 *                   example: "Successfully unassigned 8 interviews from GPS QC user"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - No interviews found or invalid data
 *       401:
 *         description: Unauthorized
 *       422:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post('/qc/gps-unassign-ac',
  requireAuthMiddleware,
  validateBody(QcUnassignAcDto),
  qcAssignAcController.unassignAcFromGpsQc
);

/**
 * @swagger
 * /api/capi/interviews/qc-user/{qc_id}/statistics:
 *   get:
 *     summary: Get QC user interview statistics
 *     description: |
 *       Retrieves statistics for interviews assigned to a QC user.
 *       
 *       **Statistics Include:**
 *       - Total interviews assigned (status = 40, qc_id = {value})
 *       - Total pass (audio_qc_status = 1)
 *       - Total fail (audio_qc_status = 2)
 *       - Total pending (audio_qc_status = 3)
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Table: interview
 *       
 *       **Criteria:**
 *       - status = 40 (Under QC)
 *       - qc_id = {specified qc_id}
 *     tags: [QC Assign AC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: qc_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID
 *         example: 4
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
 *                 data:
 *                   type: array
 *                   description: AC-wise statistics for QC user
 *                   items:
 *                     type: object
 *                     properties:
 *                       ac_code:
 *                         type: number
 *                         example: 104
 *                       ac_name:
 *                         type: string
 *                         description: Assembly Constituency name
 *                         example: "Mekliganj"
 *                       total_assigned:
 *                         type: number
 *                         description: Total interviews assigned for this AC
 *                         example: 150
 *                       total_pass:
 *                         type: number
 *                         description: Interviews with audio_qc_status = 1
 *                         example: 100
 *                       total_fail:
 *                         type: number
 *                         description: Interviews with audio_qc_status = 2
 *                         example: 30
 *                       total_pending:
 *                         type: number
 *                         description: Interviews with audio_qc_status = 3
 *                         example: 20
 *                 message:
 *                   type: string
 *                   example: "QC user interview statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid QC ID
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Server error
 */
router.get('/interviews/qc-user/:qc_id/statistics',
  requireAuthMiddleware,
  qcAssignAcController.getQcUserStatistics
);

/**
 * @swagger
 * /api/capi/interviews/gps-qc-user/{gps_qc_id}/statistics:
 *   get:
 *     summary: Get GPS QC user interview statistics
 *     description: |
 *       Retrieves statistics for interviews assigned to a GPS QC user.
 *       
 *       **Statistics Include:**
 *       - Total interviews assigned (status = 40, gps_qc_id = {value})
 *       - Total pass (gps_qc_status = 1)
 *       - Total fail (gps_qc_status = 2)
 *       - Total pending (gps_qc_status = 3)
 *       
 *       **Database:**
 *       - Database: bh202504
 *       - Table: interview
 *       
 *       **Criteria:**
 *       - status = 40 (Under QC)
 *       - gps_qc_id = {specified gps_qc_id}
 *     tags: [QC Assign AC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gps_qc_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: GPS QC user ID
 *         example: 4
 *     responses:
 *       200:
 *         description: GPS QC user statistics retrieved successfully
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
 *                   description: AC-wise statistics for GPS QC user
 *                   items:
 *                     type: object
 *                     properties:
 *                       ac_code:
 *                         type: number
 *                         example: 104
 *                       ac_name:
 *                         type: string
 *                         description: Assembly Constituency name
 *                         example: "Mekliganj"
 *                       total_assigned:
 *                         type: number
 *                         description: Total interviews assigned for this AC
 *                         example: 150
 *                       total_pass:
 *                         type: number
 *                         description: Interviews with gps_qc_status = 1
 *                         example: 100
 *                       total_fail:
 *                         type: number
 *                         description: Interviews with gps_qc_status = 2
 *                         example: 30
 *                       total_pending:
 *                         type: number
 *                         description: Interviews with gps_qc_status = 3
 *                         example: 20
 *                 message:
 *                   type: string
 *                   example: "GPS QC user interview statistics retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid GPS QC ID
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Server error
 */
router.get('/interviews/gps-qc-user/:gps_qc_id/statistics',
  requireAuthMiddleware,
  qcAssignAcController.getGpsQcUserStatistics
);

/**
 * @swagger
 * /api/capi/interviews/qc-user/{qc_id}:
 *   get:
 *     summary: Get interview list for QC user with filters and pagination
 *     description: |
 *       Retrieves list of interviews assigned to a QC user with optional filtering by QC status.
 *       
 *       **Filters:**
 *       - audio_qc_status: Filter by audio QC status (1=Pass, 2=Fail, 3=Pending)
 *       - gps_qc_status: Filter by GPS QC status (1=Pass, 2=Fail, 3=Pending)
 *       - page: Page number (default: 1)
 *       - limit: Items per page (default: 10, max: 100)
 *       
 *       **Database:**
 *       - Table: interview (joined with master_ac)
 *       - Filters by qc_id and optionally by QC status
 *     tags: [QC Assign AC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: qc_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID
 *         example: 4
 *       - in: query
 *         name: audio_qc_status
 *         schema:
 *           type: integer
 *           enum: [1, 2, 3]
 *         description: Filter by audio QC status (1=Pass, 2=Fail, 3=Pending)
 *         example: 3
 *       - in: query
 *         name: gps_qc_status
 *         schema:
 *           type: integer
 *           enum: [1, 2, 3]
 *         description: Filter by GPS QC status (1=Pass, 2=Fail, 3=Pending)
 *         example: 3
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
 *         description: Items per page
 *         example: 10
 *     responses:
 *       200:
 *         description: Interview list retrieved successfully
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
 *                         type: number
 *                         example: 1
 *                       ac_name:
 *                         type: string
 *                         example: "Mekliganj"
 *                       server_id:
 *                         type: number
 *                         example: 12345
 *                 message:
 *                   type: string
 *                   example: "QC interview list retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/interviews/qc-user/:qc_id',
  requireAuthMiddleware,
  validateQuery(QcInterviewListQueryDto),
  qcAssignAcController.getQcInterviewList
);

/**
 * @swagger
 * /api/capi/interviews/{server_id}:
 *   put:
 *     summary: Update interview QC status
 *     description: |
 *       Updates the QC status for a specific interview.
 *       
 *       **Updatable Fields:**
 *       - audio_qc_status: Audio QC status (1=Pass, 2=Fail, 3=Pending)
 *       - gps_qc_status: GPS QC status (1=Pass, 2=Fail, 3=Pending)
 *       - status_reason_reject: Status reason for rejection
 *       - status: Interview status
 *       
 *       **At least one field must be provided.**
 *       
 *       **Database:**
 *       - Table: interview
 *       - Updates by server_id
 *     tags: [QC Assign AC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Interview server ID
 *         example: 308781
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               audio_qc_status:
 *                 type: integer
 *                 enum: [1, 2, 3]
 *                 description: Audio QC status (1=Pass, 2=Fail, 3=Pending)
 *                 example: 3
 *               gps_qc_status:
 *                 type: integer
 *                 enum: [1, 2, 3]
 *                 description: GPS QC status (1=Pass, 2=Fail, 3=Pending)
 *                 example: 1
 *               status_reason_reject:
 *                 type: integer
 *                 description: Status reason for rejection
 *                 example: 1
 *               status:
 *                 type: integer
 *                 description: Interview status
 *                 example: 40
 *               qc_q9:
 *                 type: string
 *                 description: QC Q9 field
 *                 example: "Some text value"
 *     responses:
 *       200:
 *         description: Interview QC status updated successfully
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
 *                     audio_qc_status:
 *                       type: number
 *                       example: 3
 *                     gps_qc_status:
 *                       type: number
 *                       example: 1
 *                 message:
 *                   type: string
 *                   example: "Interview QC status updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid parameters or validation errors
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Interview not found
 *       500:
 *         description: Server error
 */
router.put('/interviews/:server_id',
  requireAuthMiddleware,
  validateBody(UpdateInterviewQcStatusDto),
  qcAssignAcController.updateInterviewQcStatus
);

/**
 * @swagger
 * /api/capi/interviews/{server_id}/qc-details:
 *   get:
 *     summary: Get interview QC details for verification
 *     description: Retrieves QC-related fields from interview table
 *     tags: [QC Assign AC]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Interview QC details retrieved successfully
 *       404:
 *         description: Interview not found
 */
router.get('/interviews/:server_id/qc-details',
  requireAuthMiddleware,
  qcAssignAcController.getInterviewQcDetails
);

export default router;

