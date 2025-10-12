import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { DataQualityService } from '@/services/dataquality/dataquality.service';
import { AgencyFilterService } from '@/services/agency-filter.service';

/**
 * Data Quality Controller
 * PRIMARY USED IN PMT DASHBOARD - Data quality analytics and progress tracking
 */

// Initialize services
const dataQualityService = new DataQualityService();
const agencyFilterService = new AgencyFilterService();

/**
 * @swagger
 * /api/dataquality:
 *   get:
 *     summary: Get data quality and fieldwork progress summary (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Provides comprehensive fieldwork progress summary and AC-wise progress tracking for survey data collection projects.
 *       This endpoint delivers high-level progress metrics and detailed constituency-level progress information.
 *       
 *       **Core Components:**
 *       - **Summary Level Metrics**: Total sample size, sample achieved (numbers and percentage), AC completion status
 *       - **AC-wise Progress Details**: Detailed progress tracking for each Assembly Constituency including target vs achieved samples
 *       
 *       **Status Constants Used:**
 *       - 10 = Valid, 30 = Received, 40 = Under QC, 50 = GPS Pass, 60 = QC Completed, 70 = Under Re-QC, 80 = Re-QC Completed
 *       - 20 = Rejected (excluding auto-rejections with status_reason_reject IN 21,22,50,24)
 *       
 *       **Key Features:**
 *       - Real-time progress tracking with color-coded status indicators
 *       - Dynamic target sample calculations based on project configuration
 *       - Comprehensive completion percentage calculations
 *       - Rejection analysis separating manual vs automatic rejections
 *       - Performance optimized queries with proper indexing
 *     tags: [Data Quality Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID to filter data (optional, overrides selected agency)
 *         example: 1
 *     responses:
 *       200:
 *         description: Data quality information retrieved successfully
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
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_sample:
 *                           type: number
 *                           description: Total sample size from survey configuration
 *                           example: 5000
 *                         sample_achieved_numbers:
 *                           type: number
 *                           description: Total number of interviews achieved with valid statuses
 *                           example: 3250
 *                         sample_achieved_percentage:
 *                           type: number
 *                           description: Percentage of sample achieved (rounded to 2 decimal places)
 *                           example: 65.0
 *                         acs_completed:
 *                           type: number
 *                           description: Number of ACs that have achieved their target sample
 *                           example: 15
 *                         acs_in_progress:
 *                           type: number
 *                           description: Number of ACs with 10 < achieved < target sample
 *                           example: 8
 *                         acs_yet_to_initiate:
 *                           type: number
 *                           description: Number of ACs with less than 10 interviews
 *                           example: 2
 *                     ac_wise_progress:
 *                       type: array
 *                       description: Detailed progress tracking for each Assembly Constituency
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: number
 *                             description: Assembly Constituency code
 *                             example: 1
 *                           ac_name:
 *                             type: string
 *                             description: Assembly Constituency name
 *                             example: "Valmiki Nagar"
 *                           district_name:
 *                             type: string
 *                             description: District name
 *                             example: "Patna"
 *                           target_sample:
 *                             type: number
 *                             description: Target sample size for this AC
 *                             example: 200
 *                           valid_interviews:
 *                             type: number
 *                             description: Number of valid interviews (status = 10)
 *                             example: 150
 *                           under_qc_interviews:
 *                             type: number
 *                             description: Number of interviews under QC (status IN 30,40,50,60,70,80)
 *                             example: 25
 *                           total_achieved:
 *                             type: number
 *                             description: Total valid + under QC interviews
 *                             example: 175
 *                           rejected_interviews:
 *                             type: number
 *                             description: Number of rejected interviews (excluding auto-rejections)
 *                             example: 5
 *                           reject:
 *                             type: number
 *                             description: Total number of rejected interviews (all status = 20)
 *                             example: 8
 *                           reject_auto:
 *                             type: number
 *                             description: Number of auto-rejected interviews (status_reason_reject IN 21,22,50,24)
 *                             example: 3
 *                           completion_percentage:
 *                             type: number
 *                             description: Completion percentage (rounded to 1 decimal place)
 *                             example: 87.5
 *                           status:
 *                             type: string
 *                             enum: [completed, in_progress, yet_to_initiate]
 *                             description: AC completion status based on achieved vs target sample
 *                             example: "completed"
 *                 message:
 *                   type: string
 *                   example: "Data quality information retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getDataQuality = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching data quality information', { userId: req.user?.id });

    // Get agency_id from query parameter or selected agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);
    const agencyFilter = await agencyFilterService.getAgencyFilterCondition(req.user?.role_id, selectedAgencyId);

    // Use service layer for business logic with agency filtering
    const response = await dataQualityService.getDataQuality(agencyFilter);

    logger.info('Data quality information retrieved successfully', { 
      userId: req.user?.id,
      totalSample: response.summary.total_sample,
      sampleAchieved: response.summary.sample_achieved_numbers,
      totalACs: response.ac_wise_progress.length,
      completedACs: response.summary.acs_completed,
      inProgressACs: response.summary.acs_in_progress,
      yetToInitiateACs: response.summary.acs_yet_to_initiate,
      agencyFilter: agencyFilter?.condition,
      selectedAgencyId
    });

    return ResponseHelper.success(res, response, 'Data quality information retrieved successfully');
  } catch (error) {
    logger.error('Error fetching data quality information:', { error, userId: req.user?.id });
    next(error);
  }
};
