import { Router } from 'express';
import { demographicsCasteController } from '@/controllers/fd/demographics-caste.controller';
import { requireAuthMiddleware } from '@/middleware/auth';

/**
 * Demographics Caste Routes
 * Routes for caste-wise demographic analysis API
 */
const router = Router();

// Apply authentication middleware to all routes
router.use(requireAuthMiddleware);

/**
 * @swagger
 * tags:
 *   name: Demographics Caste
 *   description: "Caste-wise demographic analysis endpoints. Provides detailed caste coverage tracking with population percentages, achievement rates, and coverage differences across different administrative levels (AC, PC, District, Zone)."
 */

/**
 * Get caste counts for all administrative levels
 * Returns only the count of entities (ACs, PCs, Districts, Zones)
 */
router.get('/counts', demographicsCasteController.getCasteCounts);

/**
 * Main caste analysis endpoint
 * Supports multiple modes:
 * - Navigation tiles (no progress_type)
 * - Table view (with progress_type)
 * - Filtered view (with psu_caste_met)
 */
router.get('/', demographicsCasteController.getCasteAnalysis);

/**
 * Export caste data to CSV/Excel
 * Supports all the same filters as the main endpoint
 */
router.get('/download', demographicsCasteController.exportCasteData);

export default router;
