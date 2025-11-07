import { Request, Response } from 'express';
import { DropdownService } from '@/services/dropdown.service';
import { asyncHandler } from '@/utils/error-handler';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';

/**
 * Dropdown Controller
 * Handles HTTP requests for dropdown data
 * Based on interview_log_related_api.md specifications
 */
export class DropdownController {
  private service: DropdownService;

  constructor() {
    this.service = new DropdownService();
  }

  /**
   * @swagger
   * /api/dropdown/agencies:
   *   get:
   *     summary: Get all agencies for agency filter dropdown
   *     description: Retrieve all agencies for the interview log agency filter dropdown
   *     tags:
   *       - Dropdown APIs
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
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 data:
   *                   type: object
   *                   additionalProperties:
   *                     type: string
   *                   example:
   *                     "1": "Agency A"
   *                     "2": "Agency B"
   *                     "5": "Survey Agency"
   *                     "10": "Field Agency"
   *       500:
   *         description: Internal server error
   */
  getAgencies = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || 'unknown';
    
    try {
      logger.info('DropdownController: Getting agencies', { userId });
      const result = await this.service.getAgencies();
      
      logger.info('DropdownController: Successfully retrieved agencies', { 
        userId, 
        count: Object.keys(result.data).length 
      });
      
      res.json(result);
    } catch (error) {
      logger.error('DropdownController: Error getting agencies', { error, userId });
      ResponseHelper.internalError(res, 'Failed to retrieve agencies');
    }
  });

  /**
   * @swagger
   * /api/dropdown/ac-list:
   *   get:
   *     summary: Get all Assembly Constituencies
   *     description: Retrieve all Assembly Constituencies for the AC filter dropdown
   *     tags:
   *       - Dropdown APIs
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: AC list retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 data:
   *                   type: object
   *                   additionalProperties:
   *                     type: string
   *                   example:
   *                     "101": "New Delhi"
   *                     "102": "Chandni Chowk"
   *                     "103": "Karol Bagh"
   *                     "104": "Rajouri Garden"
   *       500:
   *         description: Internal server error
   */
  getACList = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || 'unknown';
    const agencyId = (req as any).user?.agency;
    
    try {
      logger.info('DropdownController: Getting AC list', { userId, agencyId });
      
      const result = await this.service.getACList(agencyId);
      
      logger.info('DropdownController: Successfully retrieved AC list', { 
        userId,
        agencyId,
        count: Object.keys(result.data).length 
      });
      
      res.json(result);
    } catch (error) {
      logger.error('DropdownController: Error getting AC list', { error, userId, agencyId });
      ResponseHelper.internalError(res, 'Failed to retrieve AC list');
    }
  });

  /**
   * @swagger
   * /api/dropdown/polling-stations:
   *   get:
   *     summary: Get polling stations
   *     description: Retrieve polling stations, optionally filtered by AC code
   *     tags:
   *       - Dropdown APIs
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: ac_code
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: "Assembly Constituency code to filter polling stations"
   *     responses:
   *       200:
   *         description: Polling stations retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 data:
   *                   type: object
   *                   additionalProperties:
   *                     type: string
   *                   example:
   *                     "1": "Government School No. 1"
   *                     "2": "Community Center"
   *                     "3": "Municipal Office"
   *                     "4": "Primary Health Center"
   *       400:
   *         description: Bad request - Invalid ac_code parameter
   *       500:
   *         description: Internal server error
   */
  getPollingStations = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || 'unknown';
    const acCode = req.query.ac_code ? Number(req.query.ac_code) : undefined;
    
    // Validate ac_code if provided
    if (acCode !== undefined && (isNaN(acCode) || acCode < 1)) {
      return ResponseHelper.badRequest(res, 'Invalid ac_code parameter. Must be a positive integer.');
    }
    
    try {
      logger.info('DropdownController: Getting polling stations', { userId, acCode });
      const result = await this.service.getPollingStations(acCode);
      
      logger.info('DropdownController: Successfully retrieved polling stations', { 
        userId, 
        acCode,
        count: Object.keys(result.data).length 
      });
      
      res.json(result);
    } catch (error) {
      logger.error('DropdownController: Error getting polling stations', { error, userId, acCode });
      ResponseHelper.internalError(res, 'Failed to retrieve polling stations');
    }
  });

  /**
   * @swagger
   * /api/dropdown/users:
   *   get:
   *     summary: Get all users
   *     description: Retrieve all users without any filtering
   *     tags:
   *       - Dropdown APIs
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Users retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 data:
   *                   type: object
   *                   additionalProperties:
   *                     type: string
   *                   example:
   *                     "USER001": "USER001"
   *                     "USER002": "USER002"
   *                     "USER005": "USER005"
   *                     "SUPERVISOR01": "SUPERVISOR01"
   *       500:
   *         description: Internal server error
   */
  getUsers = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || 'unknown';
    const userAgencyId = (req as any).user?.agency;
    const isPpmUser = (req as any).user?.role_id === 3 && (req as any).user?.role_name === 'ppm';
    
    try {
      logger.info('DropdownController: Getting all users', { userId, userAgencyId, isPpmUser });
      const result = await this.service.getUsers(userAgencyId, isPpmUser);
      
      logger.info('DropdownController: Successfully retrieved all users', { 
        userId, 
        userAgencyId,
        isPpmUser,
        count: Object.keys(result.data).length 
      });
      
      res.json(result);
    } catch (error) {
      logger.error('DropdownController: Error getting users', { error, userId, userAgencyId });
      ResponseHelper.internalError(res, 'Failed to retrieve users');
    }
  });

  /**
   * @swagger
   * /api/dropdown/interviewers:
   *   get:
   *     summary: Get all interviewers
   *     description: Retrieve all interviewers without any filtering
   *     tags:
   *       - Dropdown APIs
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Interviewers retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 data:
   *                   type: object
   *                   additionalProperties:
   *                     type: string
   *                   example:
   *                     "INT1": "INT1"
   *                     "INT2": "INT2"
   *                     "INT5": "INT5"
   *                     "INT10": "INT10"
   *       500:
   *         description: Internal server error
   */
  getInterviewers = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || 'unknown';
    const userAgencyId = (req as any).user?.agency;
    const isPpmUser = (req as any).user?.role_id === 3 && (req as any).user?.role_name === 'ppm';
    
    try {
      logger.info('DropdownController: Getting all interviewers', { userId, userAgencyId, isPpmUser });
      const result = await this.service.getInterviewers(userAgencyId, isPpmUser);
      
      logger.info('DropdownController: Successfully retrieved all interviewers', { 
        userId, 
        userAgencyId,
        isPpmUser,
        count: Object.keys(result.data).length 
      });
      
      res.json(result);
    } catch (error) {
      logger.error('DropdownController: Error getting interviewers', { error, userId, userAgencyId });
      ResponseHelper.internalError(res, 'Failed to retrieve interviewers');
    }
  });

  /**
   * @swagger
   * /api/dropdown/qc-agency:
   *   get:
   *     summary: Get all QC agencies for QC agency filter dropdown
   *     description: Retrieve all active QC agencies for the QC agency filter dropdown with formatted display text
   *     tags:
   *       - Dropdown APIs
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: QC agencies retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 data:
   *                   type: object
   *                   additionalProperties:
   *                     type: string
   *                   example:
   *                     "1": "QC Agency A (supervisor1)"
   *                     "2": "QC Agency B (supervisor2)"
   *                     "3": "QC Agency C"
   *                     "4": "Field QC Agency (field_supervisor)"
   *       500:
   *         description: Internal server error
   */
  getQCAgencies = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || 'unknown';
    
    try {
      logger.info('DropdownController: Getting QC agencies', { userId });
      const result = await this.service.getQCAgencies();
      
      logger.info('DropdownController: Successfully retrieved QC agencies', { 
        userId, 
        count: Object.keys(result.data).length 
      });
      
      res.json(result);
    } catch (error) {
      logger.error('DropdownController: Error getting QC agencies', { error, userId });
      ResponseHelper.internalError(res, 'Failed to retrieve QC agencies');
    }
  });

  /**
   * @swagger
   * /api/dropdown/qc-users:
   *   get:
   *     summary: Get all QC users for QC user filter dropdown
   *     description: Retrieve all active QC users for the QC user filter dropdown
   *     tags:
   *       - Dropdown APIs
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: QC users retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 data:
   *                   type: object
   *                   additionalProperties:
   *                     type: string
   *                   example:
   *                     "100": "John Doe"
   *                     "101": "Jane Smith"
   *                     "102": "Bob Johnson"
   *       500:
   *         description: Internal server error
   */
  getQCUsers = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id || 'unknown';
    
    try {
      logger.info('DropdownController: Getting QC users', { userId });
      const result = await this.service.getQCUsers();
      
      logger.info('DropdownController: Successfully retrieved QC users', { 
        userId, 
        count: Object.keys(result.data).length 
      });
      
      res.json(result);
    } catch (error) {
      logger.error('DropdownController: Error getting QC users', { error, userId });
      ResponseHelper.internalError(res, 'Failed to retrieve QC users');
    }
  });
}

// Export controller instance
export const dropdownController = new DropdownController();
