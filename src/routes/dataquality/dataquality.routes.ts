/**
 * Data Quality Routes
 * PRIMARY USED IN PMT DASHBOARD - Route definitions for data quality functionality
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { asyncHandler } from '@/utils/error-handler';
import { getDataQuality } from '@/controllers/dataquality/dataquality.controller';
import { getQCTeamRegistration, getQCTeamRegistrationById, createQCTeamRegistration, updateQCTeamRegistration } from '@/controllers/dataquality/qc-team-registration.controller';
import { getQCUserRegistration, getQCUserById, updateQCUser, createQCUser, getQCAssignmentDropdownOptions, assignACInterviewer, verifyQCUser } from '@/controllers/dataquality/qc-user-registration.controller';
import { getQCUserProgress } from '@/controllers/dataquality/qc-user-progress.controller';
import { getInterviewList } from '@/controllers/dataquality/interview-list.controller';
import { getQCUserPendingData } from '@/controllers/dataquality/qc-user-pending-data.controller';
import { getACWisePendingData } from '@/controllers/dataquality/ac-wise-pending-data.controller';
import { getInterviewDateWiseReport } from '@/controllers/dataquality/interview-date-wise.controller';
import { getEnumeratorWiseReport } from '@/controllers/dataquality/enumerator-wise.controller';
import { getAcWiseReport } from '@/controllers/dataquality/ac-wise-report.controller';
import { getAssignedAcReport } from '@/controllers/dataquality/assigned-ac-report.controller';
import { DemographicPCController } from '@/controllers/dataquality/demographic-pc.controller';
import { DataQualityDto } from '@/dto/dataquality/dataquality.dto';
import { QCUserRegistrationQueryDto } from '@/dto/dataquality/qc-user-registration.dto';
import { QCUserProgressQueryDto } from '@/dto/dataquality/qc-user-progress.dto';
import { InterviewListDto } from '@/dto/dataquality/interview-list.dto';
import { QCUserPendingDataDto } from '@/dto/dataquality/qc-user-pending-data.dto';
import { ACWisePendingDataDto } from '@/dto/dataquality/ac-wise-pending-data.dto';
import { InterviewDateWiseDto } from '@/dto/dataquality/interview-date-wise.dto';
import { EnumeratorWiseDto } from '@/dto/dataquality/enumerator-wise.dto';
import { AssignedAcReportDto } from '@/dto/dataquality/assigned-ac-report.dto';
import { DemographicPCDto } from '@/dto/dataquality/demographic-pc.dto';
import qcInterviewProgressDetailRoutes from './qc-interview-progress-detail.routes';

const router = Router();
const demographicPCController = new DemographicPCController();

/**
 * @swagger
 * tags:
 *   - name: Data Quality Analytics
 *     description: Data quality and fieldwork progress tracking APIs
 *   - name: QC Team Registration
 *     description: QC team registration and agency management APIs
 *   - name: QC User Registration
 *     description: QC user registration and management APIs
 *   - name: QC User Progress
 *     description: QC user progress and performance tracking APIs
 *   - name: Interview List
 *     description: Interview list with QC information APIs
 *   - name: QC User Pending Data
 *     description: QC user pending data and assignment APIs
 *   - name: AC-wise Pending Data
 *     description: AC-wise pending data and QC breakdown APIs
 *   - name: Interview Date Wise Report
 *     description: Interview date wise report and statistics APIs
 *   - name: Enumerator Wise Report
 *     description: Enumerator wise report and statistics APIs
 *   - name: AC Wise Report
 *     description: AC wise report and statistics APIs
 *   - name: Assigned AC Report
 *     description: Assigned AC report and QC user assignment APIs
 *   - name: Demographic PC
 *     description: Demographic PC analysis APIs for gender, age, locality, religion, social category, and caste
 */

/**
 * GET /api/dataquality
 * Get data quality and fieldwork progress summary
 */
router.get(
  '/',
  requireAuthMiddleware,
  asyncHandler(getDataQuality)
);

/**
 * GET /api/qc-team-registration
 * Get QC team registration and agency information
 */
router.get(
  '/qc-team-registration',
  requireAuthMiddleware,
  asyncHandler(getQCTeamRegistration)
);

/**
 * POST /api/qc-team-registration/newregistration
 * Create new QC team registration
 */
router.post(
  '/qc-team-registration/newregistration',
  requireAuthMiddleware,
  asyncHandler(createQCTeamRegistration)
);

/**
 * GET /api/qc-team-registration/{agencyId}
 * Get QC team registration by agency ID
 */
router.get(
  '/qc-team-registration/:agencyId',
  requireAuthMiddleware,
  asyncHandler(getQCTeamRegistrationById)
);

/**
 * PUT /api/qc-team-registration/update/{agencyId}
 * Update QC team registration
 */
router.put(
  '/qc-team-registration/update/:agencyId',
  requireAuthMiddleware,
  asyncHandler(updateQCTeamRegistration)
);

/**
 * GET /api/qc-user-registration
 * Get QC user registration and management information
 */
router.get(
  '/qc-user-registration',
  requireAuthMiddleware,
  validateQuery(QCUserRegistrationQueryDto),
  asyncHandler(getQCUserRegistration)
);

/**
 * @swagger
 * /api/qc-user-registration/newregistration:
 *   post:
 *     summary: Create new QC user registration (PRIMARY USED IN PMT DASHBOARD)
 *     description: Creates a new Quality Control (QC) user with specified permissions and settings
 *     tags:
 *       - QC User Registration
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
 *               - name
 *               - mobile_number
 *               - status
 *             properties:
 *               qc_id:
 *                 type: number
 *                 description: Unique QC user identifier
 *                 example: 101
 *               name:
 *                 type: string
 *                 description: Full name of the QC user
 *                 example: "John Doe"
 *               mobile_number:
 *                 type: string
 *                 description: 10-digit mobile number
 *                 example: "9876543210"
 *               status:
 *                 type: number
 *                 description: User status (1=Active, 2=Inactive)
 *                 enum: [1, 2]
 *                 example: 1
 *               audio:
 *                 type: number
 *                 description: Audio permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *                 example: 1
 *               gps:
 *                 type: number
 *                 description: GPS permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *                 example: 1
 *               tele:
 *                 type: number
 *                 description: Tele permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *                 example: 0
 *               clientaudiocheck:
 *                 type: number
 *                 description: Client audio check permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *                 example: 1
 *     responses:
 *       200:
 *         description: QC user created successfully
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
 *                   example: "QC user created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: number
 *                       example: 12
 *                     qc_id:
 *                       type: number
 *                       example: 101
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     mobile_number:
 *                       type: string
 *                       example: "9876543210"
 *                     status:
 *                       type: number
 *                       example: 1
 *                     audio:
 *                       type: number
 *                       example: 1
 *                     gps:
 *                       type: number
 *                       example: 1
 *                     tele:
 *                       type: number
 *                       example: 0
 *                     clientaudiocheck:
 *                       type: number
 *                       example: 1
 *       400:
 *         description: Bad request - validation errors
 *       409:
 *         description: Conflict - QC ID already exists
 *       500:
 *         description: Server error
 */
router.post(
  '/qc-user-registration/newregistration',
  requireAuthMiddleware,
  asyncHandler(createQCUser)
);

/**
 * GET /api/qc-user-registration/{qcUserId}
 * Get QC user by ID for editing
 */
router.get(
  '/qc-user-registration/:qcUserId',
  requireAuthMiddleware,
  asyncHandler(getQCUserById)
);

/**
 * PUT /api/qc-user-registration/{qcUserId}
 * Update QC user registration information
 */
router.put(
  '/qc-user-registration/:qcUserId',
  requireAuthMiddleware,
  asyncHandler(updateQCUser)
);

/**
 * GET /api/qc-user-registration/{qcUserId}/assignment-options
 * Get QC user assignment dropdown options
 */
router.get(
  '/qc-user-registration/:qcUserId/assignment-options',
  requireAuthMiddleware,
  asyncHandler(getQCAssignmentDropdownOptions)
);

/**
 * @swagger
 * /api/qc-user-registration/assignacinterviewer:
 *   put:
 *     summary: Assign AC codes and interviewers to QC user
 *     description: |
 *       Assigns Assembly Constituency (AC) codes and specific interviewers to a QC user.
 *       This API manages the assignment relationships in the qc_user_ac_interviewer table.
 *       
 *       **Assignment Logic:**
 *       - Deactivates all existing assignments for the QC user
 *       - Creates new assignments based on provided AC codes and interviewer IDs
 *       - Supports AC-only assignments (without specific interviewers)
 *       - Handles interviewer-specific assignments within ACs
 *       
 *       **Database Operations:**
 *       - Updates existing assignments to status = 0 (deactivated)
 *       - Inserts new assignments with status = 1 (active)
 *       - Uses ON DUPLICATE KEY UPDATE for conflict resolution
 *       
 *       **Request Format:**
 *       - qc_user_id: QC user identifier
 *       - ac_codes: Array of AC codes to assign
 *       - interviewer_ids: Array of interviewer IDs in format "ac_code_interviewer_id"
 *       
 *       **Example Request:**
 *       ```json
 *       {
 *         "qc_user_id": 101,
 *         "ac_codes": [123, 124, 125],
 *         "interviewer_ids": ["123_456", "123_789", "124_101", "125_202"]
 *       }
 *       ```
 *       
 *       **Response Format:**
 *       ```json
 *       {
 *         "success": true,
 *         "message": "AC and interviewer assignments updated successfully",
 *         "data": {
 *           "success": true,
 *           "message": "AC and interviewer assignments updated successfully",
 *           "assigned_count": 4,
 *           "assignments": [
 *             {
 *               "qc_user_id": 101,
 *               "ac_code": 123,
 *               "interviewer_id": "456"
 *             },
 *             {
 *               "qc_user_id": 101,
 *               "ac_code": 123,
 *               "interviewer_id": "789"
 *             }
 *           ]
 *         }
 *       }
 *       ```
 *     tags:
 *       - QC User Registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_user_id
 *               - ac_codes
 *               - interviewer_ids
 *             properties:
 *               qc_user_id:
 *                 type: integer
 *                 description: QC user identifier
 *                 example: 101
 *               ac_codes:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Array of AC codes to assign
 *                 example: [123, 124, 125]
 *               interviewer_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of interviewer IDs in format "ac_code_interviewer_id"
 *                 example: ["123_456", "123_789", "124_101"]
 *     responses:
 *       200:
 *         description: AC and interviewer assignments updated successfully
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
 *                   example: "AC and interviewer assignments updated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     message:
 *                       type: string
 *                       example: "AC and interviewer assignments updated successfully"
 *                     assigned_count:
 *                       type: integer
 *                       example: 4
 *                     assignments:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           qc_user_id:
 *                             type: integer
 *                             example: 101
 *                           ac_code:
 *                             type: integer
 *                             example: 123
 *                           interviewer_id:
 *                             type: string
 *                             example: "456"
 *       400:
 *         description: Bad request - Invalid input data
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
 *                   example: "Invalid QC user ID"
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
 *                   example: "Internal server error occurred while assigning AC and interviewer"
 */
router.put(
  '/qc-user-registration/assignacinterviewer',
  requireAuthMiddleware,
  asyncHandler(assignACInterviewer)
);

/**
 * @swagger
 * /api/qc-user-registration/verify:
 *   post:
 *     summary: Verify QC user by QC ID and mobile number combination
 *     description: |
 *       Verifies a Quality Control (QC) user by validating the combination of QC ID and mobile number.
 *       This endpoint is typically used for authentication or verification purposes.
 *       
 *       **Verification Logic:**
 *       - Checks if the QC ID and mobile number combination exists
 *       - Only returns active users (status = 1)
 *       - Returns user details and access permissions if verification is successful
 *       
 *       **Use Cases:**
 *       - QC user login verification
 *       - Mobile app authentication
 *       - Access control validation
 *       - User identity confirmation
 *     tags:
 *       - QC User Registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_id
 *               - mobile_number
 *             properties:
 *               qc_id:
 *                 type: integer
 *                 description: QC user ID to verify
 *                 example: 101
 *               mobile_number:
 *                 type: string
 *                 description: Mobile number (exactly 10 digits)
 *                 example: "9876543210"
 *     responses:
 *       200:
 *         description: QC user verification result (success or failure)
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
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     message:
 *                       type: string
 *                       example: "QC user verified successfully"
 *                     data:
 *                       type: object
 *                       nullable: true
 *                       description: User data (only present if verification successful)
 *                       properties:
 *                         id:
 *                           type: number
 *                           example: 1
 *                         qc_id:
 *                           type: number
 *                           example: 101
 *                         name:
 *                           type: string
 *                           example: "John Doe"
 *                         mobile_number:
 *                           type: string
 *                           example: "9876543210"
 *                         status:
 *                           type: string
 *                           example: "Active"
 *                         access_permissions:
 *                           type: object
 *                           properties:
 *                             audio_qc:
 *                               type: boolean
 *                               example: true
 *                             gps_qc:
 *                               type: boolean
 *                               example: true
 *                             tele_qc:
 *                               type: boolean
 *                               example: false
 *                             rechecking:
 *                               type: boolean
 *                               example: false
 *                         agency_id:
 *                           type: number
 *                           example: 1
 *                 message:
 *                   type: string
 *                   example: "QC user verification completed"
 *       400:
 *         description: Bad request - Validation errors
 *       500:
 *         description: Server error
 */
router.post(
  '/qc-user-registration/verify',
  asyncHandler(verifyQCUser)
);

/**
 * GET /api/progress/qc-user-progress
 * Get QC user progress and performance tracking data
 */
router.get(
  '/progress/qc-user-progress',
  requireAuthMiddleware,
  validateQuery(QCUserProgressQueryDto),
  asyncHandler(getQCUserProgress)
);

/**
 * GET /api/progress/interview-list
 * Get interview list with QC information
 */
router.get(
  '/progress/interview-list',
  requireAuthMiddleware,
  validateQuery(InterviewListDto),
  asyncHandler(getInterviewList)
);

/**
 * GET /api/progress/qc-user-pending-data
 * Get QC user pending data and assignments
 */
router.get(
  '/progress/qc-user-pending-data',
  requireAuthMiddleware,
  validateQuery(QCUserPendingDataDto),
  asyncHandler(getQCUserPendingData)
);

/**
 * GET /api/ac-wise-pending-data
 * Get AC-wise pending data and QC breakdowns
 */
router.get(
  '/ac-wise-pending-data',
  requireAuthMiddleware,
  validateQuery(ACWisePendingDataDto),
  asyncHandler(getACWisePendingData)
);

/**
 * GET /api/report/interview-date-wise
 * Get interview date wise report and statistics
 */
router.get(
  '/report/interview-date-wise',
  requireAuthMiddleware,
  validateQuery(InterviewDateWiseDto),
  asyncHandler(getInterviewDateWiseReport)
);

/**
 * GET /api/report/enumerator-wise
 * Get enumerator wise report and statistics
 */
router.get(
  '/report/enumerator-wise',
  requireAuthMiddleware,
  validateQuery(EnumeratorWiseDto),
  asyncHandler(getEnumeratorWiseReport)
);

/**
 * GET /api/report/acwisereport
 * Get AC wise report and statistics
 */
router.get(
  '/report/acwisereport',
  requireAuthMiddleware,
  asyncHandler(getAcWiseReport)
);

/**
 * GET /api/report/assigned-ac
 * Get assigned AC report for QC users
 */
router.get(
  '/report/assigned-ac',
  requireAuthMiddleware,
  validateQuery(AssignedAcReportDto),
  asyncHandler(getAssignedAcReport)
);

/**
 * GET /api/demographicpc/genderwise
 * Get gender-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/genderwise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getGenderWise
);

/**
 * GET /api/demographicpc/agewise
 * Get age-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/agewise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getAgeWise
);

/**
 * GET /api/demographicpc/localitywise
 * Get locality-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/localitywise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getLocalityWise
);

/**
 * GET /api/demographicpc/religionwise
 * Get religion-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/religionwise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getReligionWise
);

/**
 * GET /api/demographicpc/socialcategorywise
 * Get social category-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/socialcategorywise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getSocialCategoryWise
);

/**
 * GET /api/demographicpc/castewise
 * Get caste-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/castewise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getCasteWise
);

/**
 * Mount QC Interview Progress Detail routes
 * /api/capi/dqm/qc/interview/progress/detail
 */
router.use('/capi/dqm/qc/interview/progress/detail', qcInterviewProgressDetailRoutes);

export default router;
