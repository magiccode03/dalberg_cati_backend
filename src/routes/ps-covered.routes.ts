/**
 * PS Covered Routes
 * PRIMARY USED IN PMT DASHBOARD - Route definitions for PS Covered functionality
 * Based on comprehensive API documentation from pscoverd.md
 */

import { Router } from 'express';
import { getPSCoveredReport, getPSCoveredTypes } from '@/controllers/ps-covered.controller';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { PSCoveredReportDto } from '@/dto/ps-covered.dto';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: PS Covered Reports
 *   description: PS Covered reporting system for tracking polling station coverage statistics
 */

/**
 * @swagger
 * /api/ps-covered:
 *   get:
 *     summary: Get PS Covered report (PRIMARY USED IN PMT DASHBOARD)
 *     description: Retrieve polling station coverage statistics with detailed insights into interview completion rates, interviewer performance, and quality control metrics at the polling station level
 *     tags: [PS Covered Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: ps_covered
 *         required: true
 *         schema:
 *           type: string
 *           enum: [pscovered, noofpscoveredover20, noofpscoveredover30, pscovered_valid, noofpscoveredover20_valid, noofpscoveredover30_valid]
 *         description: Type of PS coverage report
 *         example: "pscovered"
 *       - in: query
 *         name: report_days
 *         required: false
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, dby, l3, l7, l15, currentmonth, custom]
 *         description: Report period for data filtering
 *         example: "all"
 *       - in: query
 *         name: custom_date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for custom period (YYYY-MM-DD) - Required when report_days=custom
 *         example: "2024-01-01"
 *       - in: query
 *         name: custom_date_end
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for custom period (YYYY-MM-DD) - Required when report_days=custom
 *         example: "2024-01-31"
 *       - in: query
 *         name: district_code
 *         required: false
 *         schema:
 *           type: string
 *         description: District filter (optional)
 *         example: "001"
 *       - in: query
 *         name: ac_code
 *         required: false
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: string
 *               enum: [all]
 *         description: Assembly Constituency filter (optional) - use "all" to show all ACs
 *         example: 1
 *       - in: query
 *         name: pc_code
 *         required: false
 *         schema:
 *           type: string
 *         description: Parliamentary Constituency filter (optional)
 *         example: "001"
 *       - in: query
 *         name: interviewer_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Interviewer filter (optional)
 *         example: "INT001"
 *       - in: query
 *         name: supervisor_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Supervisor filter (optional)
 *         example: "SUP001"
 *       - in: query
 *         name: enumerator_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Enumerator filter (optional)
 *         example: "ENU001"
 *       - in: query
 *         name: mandal_id
 *         required: false
 *         schema:
 *           type: string
 *         description: Mandal filter (optional)
 *         example: "MAN001"
 *     responses:
 *       200:
 *         description: PS Covered report retrieved successfully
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
 *                     title:
 *                       type: string
 *                       description: Report title based on ps_covered type
 *                       example: "PS Covered Report"
 *                     ps_covered_type:
 *                       type: string
 *                       description: Type of PS coverage report
 *                       example: "pscovered"
 *                     total_ps_covered:
 *                       type: number
 *                       description: Total number of polling stations covered
 *                       example: 150
 *                     ps_list:
 *                       type: array
 *                       description: List of polling stations with detailed metrics
 *                       items:
 *                         type: object
 *                         properties:
 *                           sr_no:
 *                             type: number
 *                             description: Sequential number
 *                             example: 1
 *                           ps_code:
 *                             type: string
 *                             description: Polling Station Code
 *                             example: "001"
 *                           no_of_interviewers_worked:
 *                             type: number
 *                             description: Count of unique interviewers
 *                             example: 3
 *                           completed_interviews:
 *                             type: number
 *                             description: Total interview count
 *                             example: 45
 *                           valid_interviews:
 *                             type: number
 *                             description: Completed interviews with status=10
 *                             example: 42
 *                           interviews_under_qc:
 *                             type: number
 *                             description: QC pending interviews
 *                             example: 2
 *                           rejected_interviews:
 *                             type: number
 *                             description: Rejected interviews
 *                             example: 1
 *                           interviewers:
 *                             type: array
 *                             description: Interviewer sub-table for each PS
 *                             items:
 *                               type: object
 *                               properties:
 *                                 interviewer_id:
 *                                   type: string
 *                                   description: Unique identifier
 *                                   example: "INT001"
 *                                 full_interviews:
 *                                   type: number
 *                                   description: Total interviews by that interviewer
 *                                   example: 15
 *                     applied_filters:
 *                       type: object
 *                       description: Applied filters for the report
 *                 message:
 *                   type: string
 *                   example: "PS Covered report retrieved successfully"
 *       400:
 *         description: Bad request - Invalid parameters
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
router.get('/', requireAuthMiddleware, validateQuery(PSCoveredReportDto), getPSCoveredReport);

/**
 * @swagger
 * /api/ps-covered/types:
 *   get:
 *     summary: Get available PS Covered report types
 *     description: Retrieve list of available PS coverage report types for dropdown selection
 *     tags: [PS Covered Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PS Covered types retrieved successfully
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
 *                   description: List of available PS coverage types
 *                   items:
 *                     type: object
 *                     properties:
 *                       value:
 *                         type: string
 *                         description: PS coverage type value
 *                         example: "pscovered"
 *                       label:
 *                         type: string
 *                         description: PS coverage type label
 *                         example: "Basic PS Coverage"
 *                       description:
 *                         type: string
 *                         description: PS coverage type description
 *                         example: "Shows all polling stations with interviews"
 *                 message:
 *                   type: string
 *                   example: "PS Covered types retrieved successfully"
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
router.get('/types', requireAuthMiddleware, getPSCoveredTypes);

export default router;
