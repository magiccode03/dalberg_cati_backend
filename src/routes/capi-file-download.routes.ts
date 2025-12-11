/**
 * CAPI File Download Routes
 * API routes for downloading CAPI instance files
 * 
 * Endpoint: GET /api/capi/instance/download/:filename
 * Download specific CAPI instance file (ZIP or CSV)
 */

import { Router } from 'express';
import { CapiFileDownloadController } from '@/controllers/capi-file-download.controller';

const router = Router();
const controller = new CapiFileDownloadController();

/**
 * @swagger
 * /api/capi/instance/download/{filename}:
 *   get:
 *     summary: Download a CAPI instance file
 *     description: Downloads a specific CAPI instance file (ZIP). The file is streamed directly from the server from downloads/capi/ directory.
 *     tags:
 *       - CAPI File Download
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the file to download (e.g., capi_all_instances_data.zip or capi_all_valid_instances_data.zip, capi_all_rejected_instances_data.zip)
 *     responses:
 *       200:
 *         description: File download successful
 *         content:
 *           applicaPion/zip:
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
 *               example: attachment; filename="capi_all_instances_data.zip"
 *           Content-Length:
 *             description: File size in bytes
 *             schema:
 *               type: integer
 *           Content-Type:
 *             description: File MIME type
 *             schema:
 *               type: string
 *               example: applicaPion/zip
 *       404:
 *         description: File not found
 *       500:
 *         description: Internal server error
 */
router.get('/:filename', controller.downloadFile);

export default router;
