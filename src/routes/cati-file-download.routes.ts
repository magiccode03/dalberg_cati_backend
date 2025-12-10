/**
 * CATI File Download Routes
 * API routes for downloading CATI interview files
 * 
 * Endpoint: GET /api/cati/interview/:filename
 * Download specific CATI interview file (ZIP or CSV)
 */

import { Router } from 'express';
import { CatiFileDownloadController } from '@/controllers/cati-file-download.controller';

const router = Router();
const controller = new CatiFileDownloadController();

/**
 * @swagger
 * /api/cati/interview/{filename}:
 *   get:
 *     summary: Download a CATI interview file
 *     description: Downloads a specific CATI interview file (ZIP). The file is streamed directly from the server from downloads/cati/ directory.
 *     tags:
 *       - CATI File Download
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the file to download (e.g., cati_all_interviews_data.zip or cati_all_valid_interviews_data.zip, cati_all_rejected_interviews_data.zip)
 *     responses:
 *       200:
 *         description: File download successful
 *         content:
 *           application/zip:
 *             schema:
 *               type: string
 *               format: binary
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Disposition:
 *             description: Attachment filename
 *             schema:
 *               type: string
 *               example: attachment; filename="cati_all_interviews_data.zip"
 *           Content-Length:
 *             description: File size in bytes
 *             schema:
 *               type: integer
 *           Content-Type:
 *             description: File MIME type
 *             schema:
 *               type: string
 *               example: application/zip
 *       404:
 *         description: File not found
 *       500:
 *         description: Internal server error
 */
router.get('/:filename', controller.downloadFile);

export default router;
