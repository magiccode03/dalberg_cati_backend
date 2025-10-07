import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { DropdownService } from '@/services/dropdown.service';

/**
 * Agency Selection Controller
 * Handles agency selection for role_id = 5 users
 */

// Initialize service
const dropdownService = new DropdownService();

// Store selected agency in memory (in production, use Redis or database)
const agencySelections = new Map<number, number>();

/**
 * @swagger
 * /api/agencies:
 *   get:
 *     summary: Get all agencies for agency selection
 *     description: Retrieve all agencies for the agency selection dropdown
 *     tags:
 *       - Agency Selection
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Agencies retrieved successfully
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
 *                     agencies:
 *                       type: object
 *                       additionalProperties:
 *                         type: string
 *                       example:
 *                         "1": "Agency A"
 *                         "2": "Agency B"
 *                         "5": "Survey Agency"
 *                         "10": "Field Agency"
 *                     all_option:
 *                       type: object
 *                       properties:
 *                         "0":
 *                           type: string
 *                           example: "All State Teams"
 *                 message:
 *                   type: string
 *                   example: "Agencies retrieved successfully"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export const getAgencies = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Getting agencies for selection', { userId: req.user?.id });

    // Get all agencies
    const agenciesResult = await dropdownService.getAgencies();
    
    // Add "All State Teams" option
    const agenciesWithAll = {
      "0": "All State Teams",
      ...agenciesResult.data
    };

    logger.info('Agencies retrieved successfully', { 
      userId: req.user?.id,
      count: Object.keys(agenciesWithAll).length 
    });

    return ResponseHelper.success(res, { 
      agencies: agenciesWithAll,
      all_option: { "0": "All State Teams" }
    }, 'Agencies retrieved successfully');
  } catch (error) {
    logger.error('Error getting agencies:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/agencies/current:
 *   get:
 *     summary: Get currently selected agency
 *     description: Get the currently selected agency for the user
 *     tags:
 *       - Agency Selection
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current agency retrieved successfully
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
 *                     selectedAgencyId:
 *                       type: number
 *                       example: 1
 *                     selectedAgencyName:
 *                       type: string
 *                       example: "Agency A"
 *                 message:
 *                   type: string
 *                   example: "Current agency retrieved successfully"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export const getCurrentAgency = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    logger.info('Getting current agency selection', { userId });

    const selectedAgencyId = agencySelections.get(userId) || 0;
    
    // Get agency name
    let selectedAgencyName = "All State Teams";
    if (selectedAgencyId > 0) {
      const agenciesResult = await dropdownService.getAgencies();
      selectedAgencyName = agenciesResult.data[selectedAgencyId.toString()] || "Unknown Agency";
    }

    logger.info('Current agency retrieved successfully', { 
      userId,
      selectedAgencyId,
      selectedAgencyName
    });

    return ResponseHelper.success(res, { 
      selectedAgencyId,
      selectedAgencyName
    }, 'Current agency retrieved successfully');
  } catch (error) {
    logger.error('Error getting current agency:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/agencies/select:
 *   post:
 *     summary: Select an agency for filtering
 *     description: Select an agency to filter data for role_id = 5 users
 *     tags:
 *       - Agency Selection
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               agencyId:
 *                 type: number
 *                 description: Agency ID to select (0 for "All State Teams")
 *                 example: 1
 *             required:
 *               - agencyId
 *     responses:
 *       200:
 *         description: Agency selected successfully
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
 *                     selectedAgencyId:
 *                       type: number
 *                       example: 1
 *                     selectedAgencyName:
 *                       type: string
 *                       example: "Agency A"
 *                 message:
 *                   type: string
 *                   example: "Agency selected successfully"
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export const selectAgency = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { agencyId } = req.body;

    logger.info('Selecting agency', { userId, agencyId });

    // Validate agencyId
    if (agencyId === undefined || agencyId === null) {
      return ResponseHelper.badRequest(res, 'Agency ID is required');
    }

    // Store the selected agency
    agencySelections.set(userId, agencyId);

    // Get agency name
    let selectedAgencyName = "All State Teams";
    if (agencyId > 0) {
      const agenciesResult = await dropdownService.getAgencies();
      selectedAgencyName = agenciesResult.data[agencyId.toString()] || "Unknown Agency";
    }

    logger.info('Agency selected successfully', { 
      userId,
      selectedAgencyId: agencyId,
      selectedAgencyName
    });

    return ResponseHelper.success(res, { 
      selectedAgencyId: agencyId,
      selectedAgencyName
    }, 'Agency selected successfully');
  } catch (error) {
    logger.error('Error selecting agency:', { error, userId: req.user?.id });
    next(error);
  }
};

// Export the agency selection service for use in other controllers
export const getSelectedAgencyId = (userId: number): number | null => {
  return agencySelections.get(userId) || null;
};
