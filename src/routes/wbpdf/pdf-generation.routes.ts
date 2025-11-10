/**
 * PDF Generation Routes
 * Routes for generating and downloading the West Bengal Survey Report PDF
 */

import { Router } from 'express';
import {
  generateReportPDF,
  downloadReportPDF,
  getPDFStatus
} from '@/controllers/wbpdf/pdf-generation.controller';
import { requireAuthMiddleware } from '@/middleware/auth';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: PDF Generation
 *   description: West Bengal Survey Report PDF generation and download
 */

/**
 * @swagger
 * /api/wbpdf/generate:
 *   post:
 *     summary: Generate West Bengal Survey Report PDF
 *     description: Triggers the PDF generation process. This will regenerate combined.html and create a new PDF file.
 *     tags: [PDF Generation]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF generated successfully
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
 *                     message:
 *                       type: string
 *                       example: "PDF generated successfully"
 *                     pdfPath:
 *                       type: string
 *                       example: "/path/to/report_pdf/west_bengal_survey_report.pdf"
 *                     fileSize:
 *                       type: string
 *                       example: "2.45 MB"
 *                     generatedAt:
 *                       type: string
 *                       format: date-time
 *                 message:
 *                   type: string
 *                   example: "PDF generated successfully"
 *       500:
 *         description: PDF generation failed
 *       504:
 *         description: PDF generation timed out
 */
router.post('/generate', requireAuthMiddleware, generateReportPDF);

/**
 * @swagger
 * /api/wbpdf/download:
 *   get:
 *     summary: Download the generated PDF
 *     description: Downloads the West Bengal Survey Report PDF file
 *     tags: [PDF Generation]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF file download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: PDF file not found
 */
router.get('/download', requireAuthMiddleware, downloadReportPDF);

/**
 * @swagger
 * /api/wbpdf/status:
 *   get:
 *     summary: Get PDF generation status
 *     description: Check if PDF file exists and get its details
 *     tags: [PDF Generation]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF status retrieved successfully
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
 *                     exists:
 *                       type: boolean
 *                       example: true
 *                     path:
 *                       type: string
 *                       example: "/path/to/report_pdf/west_bengal_survey_report.pdf"
 *                     fileSize:
 *                       type: string
 *                       example: "2.45 MB"
 *                     lastModified:
 *                       type: string
 *                       format: date-time
 *                     created:
 *                       type: string
 *                       format: date-time
 */
router.get('/status', requireAuthMiddleware, getPDFStatus);

export default router;

