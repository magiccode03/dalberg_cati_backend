/**
 * QC Agency Progress Detail Routes
 * Based on comprehensive API documentation from qc_agency_progress_report.md
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { 
  getQcAgencyProgressDetail, 
  getQcAgencyProgressDetailFilterOptions,
  downloadQcAgencyProgressDetail,
  downloadQcAgencyRejectProgressDetail 
} from '@/controllers/qc-agency-progress-detail.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: QC Agency Progress
 *     description: QC Agency Progress Detail API endpoints
 */

// Apply authentication middleware to all routes
router.use(requireAuthMiddleware);

/**
 * GET /api/cati/ppm/qc/agency/progress/detail
 * Get QC Agency Progress Detail with filtering, pagination, and sorting
 */
router.get('/detail', getQcAgencyProgressDetail);

/**
 * GET /api/cati/ppm/qc/agency/progress/detail/download
 * Download QC Agency Progress Detail as CSV
 */
router.get('/detail/download', downloadQcAgencyProgressDetail);

/**
 * GET /api/cati/ppm/qc/agency/progress/detail/reject/download
 * Download QC Agency Reject Progress Detail as CSV
 */
router.get('/detail/reject/download', downloadQcAgencyRejectProgressDetail);

/**
 * GET /api/cati/ppm/qc/agency/progress/detail/filter-options
 * Get available filter options for QC Agency Progress Detail
 */
router.get('/detail/filter-options', getQcAgencyProgressDetailFilterOptions);

export default router;
