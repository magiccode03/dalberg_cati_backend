import { Router } from 'express';
import { authenticateMiddleware } from '@/middleware/auth';
import { getCatiQcAcList, getTotalRecordsQc } from '@/controllers/cati-qc-ac-list.controller';
import { assignAcToQc } from '@/controllers/cati-qc-assign-ac.controller';
import { getQcUserStatistics } from '@/controllers/cati-qc-user-statistics.controller';
import { CatiSurveyAssignmentController } from '@/controllers/cati-survey-assignment.controller';

const router = Router();
const catiSurveyAssignmentController = new CatiSurveyAssignmentController();

/**
 * @swagger
 * tags:
 *   name: CATI QC Management
 *   description: CATI Quality Control management endpoints
 */

/**
 * GET /api/cati/qc/ac-list
 * Get CATI QC AC list with statistics
 */
router.get('/ac-list', authenticateMiddleware, getCatiQcAcList);

/**
 * POST /api/cati/qc/assign-ac
 * Assign interviews to QC user
 */
router.post('/assign-ac', authenticateMiddleware, assignAcToQc);

/**
 * @swagger
 * GET /api/cati/qc/totalrecordsqc
 * Get totals across all QC records (not AC-wise)
 */
router.get('/totalrecordsqc', authenticateMiddleware, getTotalRecordsQc);

/**
 * GET /api/cati/qc/teleform-user/:teleformUserId/statistics
 * Get QC user statistics with AC-wise breakdown
 */
router.get('/teleform-user/:teleformUserId/statistics', authenticateMiddleware, getQcUserStatistics);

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
 *     tags: [CATI QC Management]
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
router.post('/unassign-data', authenticateMiddleware, catiSurveyAssignmentController.unassignQcUserFromSurvey);

export default router;

