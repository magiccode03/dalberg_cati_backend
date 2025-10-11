/**
 * Interview Masters Controller
 * API endpoints for interviewer_user management
 * Database: convergentview_portal (main database)
 */

import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { InterviewMastersService } from '@/services/interview-masters.service';
import { 
  InterviewMastersQueryDto,
  InterviewMastersListResponseDto,
  InterviewMasterDto,
  InterviewMasterStatsDto,
  InterviewMasterUpdateDto,
  InterviewMasterACUpdateDto,
  InterviewMasterUpdateResponseDto,
  InterviewMasterUpdateFormDto,
  SingleUserACAssignmentDto,
  BulkACAssignmentDto,
  BulkACAssignmentResponseDto,
  InterviewAssignedListQueryDto
} from '@/dto/interview-masters.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

/**
 * Interview Masters Controller
 */
export class InterviewMastersController {
  private interviewMastersService: InterviewMastersService;

  constructor() {
    this.interviewMastersService = new InterviewMastersService();
  }

  /**
   * @swagger
   * /api/interview-masters:
   *   get:
   *     summary: Get all interview masters with pagination and filters
   *     tags: [Interview Masters]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           default: 1
   *         description: Page number for pagination
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 100
   *           default: 20
   *         description: Number of items per page
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *         description: Search by fullname or login_id
   *       - in: query
   *         name: is_active
   *         schema:
   *           type: boolean
   *         description: Filter by active status
   *       - in: query
   *         name: login_id
   *         schema:
   *           type: string
   *         description: Filter by specific login ID
   *       - in: query
   *         name: fullname
   *         schema:
   *           type: string
   *         description: Filter by fullname (partial match)
   *     responses:
   *       200:
   *         description: Interview masters retrieved successfully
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
   *                     total:
   *                       type: integer
   *                       example: 150
   *                     page:
   *                       type: integer
   *                       example: 1
   *                     limit:
   *                       type: integer
   *                       example: 20
   *                     total_pages:
   *                       type: integer
   *                       example: 8
   *                     data:
   *                       type: array
   *                       items:
   *                         $ref: '#/components/schemas/InterviewMaster'
   *                 message:
   *                   type: string
   *                   example: "Interview masters retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *                 requestId:
   *                   type: string
   *       400:
   *         description: Bad request - Invalid query parameters
   *       500:
   *         description: Server error
   */
  async getInterviewMasters(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const queryDto = plainToClass(InterviewMastersQueryDto, req.query);
      
      // Validate query parameters
      const validationErrors = await validate(queryDto);
      if (validationErrors.length > 0) {
        const errorMessages = validationErrors.map(error => 
          Object.values(error.constraints || {}).join(', ')
        ).join('; ');
        ResponseHelper.badRequest(res, `Invalid query parameters: ${errorMessages}`);
        return;
      }

      const result = await this.interviewMastersService.getInterviewMasters(queryDto);

      ResponseHelper.success(res, result, 'Interview masters retrieved successfully');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-masters/{id}:
   *   get:
   *     summary: Get interview master by ID
   *     tags: [Interview Masters]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: Interview master ID
   *     responses:
   *       200:
   *         description: Interview master retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   $ref: '#/components/schemas/InterviewMaster'
   *                 message:
   *                   type: string
   *                   example: "Interview master retrieved successfully"
   *       404:
   *         description: Interview master not found
   *       500:
   *         description: Server error
   */
  async getInterviewMasterById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id, 10);

      if (isNaN(id) || id <= 0) {
        ResponseHelper.badRequest(res, 'Invalid interview master ID');
        return;
      }

      const result = await this.interviewMastersService.getInterviewMasterById(id);

      if (!result) {
        ResponseHelper.notFound(res, 'Interview master not found');
        return;
      }

      ResponseHelper.success(res, result, 'Interview master retrieved successfully');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-masters/login/{login_id}:
   *   get:
   *     summary: Get interview master by login ID
   *     tags: [Interview Masters]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: login_id
   *         required: true
   *         schema:
   *           type: string
   *         description: Interview master login ID
   *     responses:
   *       200:
   *         description: Interview master retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   $ref: '#/components/schemas/InterviewMaster'
   *                 message:
   *                   type: string
   *                   example: "Interview master retrieved successfully"
   *       404:
   *         description: Interview master not found
   *       500:
   *         description: Server error
   */
  async getInterviewMasterByLoginId(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { login_id } = req.params;

      if (!login_id || login_id.trim().length === 0) {
        ResponseHelper.badRequest(res, 'Login ID is required');
        return;
      }

      const result = await this.interviewMastersService.getInterviewMasterByLoginId(login_id);

      if (!result) {
        ResponseHelper.notFound(res, 'Interview master not found');
        return;
      }

      ResponseHelper.success(res, result, 'Interview master retrieved successfully');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-masters/stats:
   *   get:
   *     summary: Get interview masters statistics
   *     tags: [Interview Masters]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Interview masters statistics retrieved successfully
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
   *                     total_interviewers:
   *                       type: integer
   *                       example: 150
   *                     active_interviewers:
   *                       type: integer
   *                       example: 145
   *                     inactive_interviewers:
   *                       type: integer
   *                       example: 5
   *                     total_data_submitted:
   *                       type: integer
   *                       example: 2500
   *                     average_data_per_interviewer:
   *                       type: number
   *                       example: 16.67
   *                 message:
   *                   type: string
   *                   example: "Interview masters statistics retrieved successfully"
   *       500:
   *         description: Server error
   */
  async getInterviewMasterStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await this.interviewMastersService.getInterviewMasterStats();

      ResponseHelper.success(res, result, 'Interview masters statistics retrieved successfully');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-masters/search:
   *   get:
   *     summary: Search interview masters by name or login ID
   *     tags: [Interview Masters]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: q
   *         required: true
   *         schema:
   *           type: string
   *         description: Search term (name or login ID)
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 50
   *           default: 10
   *         description: Maximum number of results
   *     responses:
   *       200:
   *         description: Search results retrieved successfully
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
   *                   items:
   *                     $ref: '#/components/schemas/InterviewMaster'
   *                 message:
   *                   type: string
   *                   example: "Search results retrieved successfully"
   *       400:
   *         description: Bad request - Missing search term
   *       500:
   *         description: Server error
   */
  async searchInterviewMasters(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { q: searchTerm, limit } = req.query;

      if (!searchTerm || typeof searchTerm !== 'string' || searchTerm.trim().length === 0) {
        ResponseHelper.badRequest(res, 'Search term is required');
        return;
      }

      const limitNum = limit ? parseInt(limit as string, 10) : 10;
      if (isNaN(limitNum) || limitNum <= 0 || limitNum > 50) {
        ResponseHelper.badRequest(res, 'Limit must be between 1 and 50');
        return;
      }

      const result = await this.interviewMastersService.searchInterviewMasters(searchTerm.trim(), limitNum);

      ResponseHelper.success(res, result, 'Search results retrieved successfully');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-masters/update:
   *   get:
   *     summary: Get interview master data for update form
   *     description: Retrieve interview master data including AC assignments for the update form
   *     tags:
   *       - Interview Masters
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: user_id
   *         required: true
   *         schema:
   *           type: integer
   *         description: User ID of the interview master
   *     responses:
   *       200:
   *         description: Interview master data retrieved successfully for update form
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
   *                     user_id:
   *                       type: integer
   *                       example: 1
   *                     fullname:
   *                       type: string
   *                       example: "Manindra Mistry"
   *                     login_id:
   *                       type: string
   *                       example: "9153508491"
   *                     total_data_submitted:
   *                       type: integer
   *                       example: 0
   *                     is_active:
   *                       type: boolean
   *                       example: true
   *                     assigned_ac:
   *                       type: array
   *                       items:
   *                         type: integer
   *                       example: [101, 102, 103]
   *                     updated_at:
   *                       type: string
   *                       format: date-time
   *                 message:
   *                   type: string
   *                   example: "Interview master data retrieved for update form"
   *       404:
   *         description: Interview master not found
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Server error
   */
  async getInterviewMasterForUpdate(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user_id = parseInt(req.query.user_id as string, 10);

      if (isNaN(user_id) || user_id <= 0) {
        ResponseHelper.badRequest(res, 'Invalid user_id parameter');
        return;
      }

      const result = await this.interviewMastersService.getInterviewMasterForUpdate(user_id);

      if (!result) {
        ResponseHelper.notFound(res, 'Interview master not found');
        return;
      }

      ResponseHelper.success(res, result, 'Interview master data retrieved for update form');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-masters/update:
   *   put:
   *     summary: Update interview master AC assignments
   *     description: Update AC assignments for interview master with multiple selection capability. Uses enumerator_user table from bh202504 database for AC assignments.
   *     tags:
   *       - Interview Masters
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: user_id
   *         required: true
   *         schema:
   *           type: integer
   *         description: User ID of the interview master to update
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - assigned_ac
   *             properties:
   *               assigned_ac:
   *                 type: array
   *                 items:
   *                   type: integer
   *                 description: Array of assigned AC codes (multiple selection)
   *                 example: [101, 102, 103, 104]
   *     responses:
   *       200:
   *         description: Interview master AC assignments updated successfully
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
   *                     user_id:
   *                       type: integer
   *                       example: 1
   *                     fullname:
   *                       type: string
   *                       example: "Manindra Mistry"
   *                     login_id:
   *                       type: string
   *                       example: "9153508491"
   *                     total_data_submitted:
   *                       type: integer
   *                       example: 0
   *                     is_active:
   *                       type: boolean
   *                       example: true
   *                     assigned_ac:
   *                       type: array
   *                       items:
   *                         type: integer
   *                       example: [101, 102, 103, 104]
   *                     updated_at:
   *                       type: string
   *                       format: date-time
   *                 message:
   *                   type: string
   *                   example: "Interview master updated successfully"
   *       400:
   *         description: Bad request - Invalid input data
   *       404:
   *         description: Interview master not found
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Server error
   */
  async updateInterviewMaster(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user_id = parseInt(req.query.user_id as string, 10);

      if (isNaN(user_id) || user_id <= 0) {
        ResponseHelper.badRequest(res, 'Invalid user_id parameter');
        return;
      }

      const updateDto = plainToClass(InterviewMasterACUpdateDto, req.body);
      
      // Validate request body
      const validationErrors = await validate(updateDto);
      if (validationErrors.length > 0) {
        const errorMessages = validationErrors.map(error => 
          Object.values(error.constraints || {}).join(', ')
        ).join('; ');
        ResponseHelper.badRequest(res, `Invalid request data: ${errorMessages}`);
        return;
      }

      // Convert to the format expected by the service
      const updateData = {
        assigned_ac: updateDto.assigned_ac
      };

      // Get the logged-in user's agency ID for update operations
      const userAgencyId = req.user?.agency;
      const userId = req.user?.id;
      
      // For agency users: use their agency_id
      // For admin users: use user_id + 1000 to avoid conflicts with agency IDs
      const agencyIdForAssignment = userAgencyId || (userId ? userId + 1000 : 1);
      
      const result = await this.interviewMastersService.updateInterviewMaster(user_id, updateData, agencyIdForAssignment);

      ResponseHelper.success(res, result, 'Interview master AC assignments updated successfully');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-masters/assigned-ac:
   *   get:
   *     summary: Get AC assignments for a specific interview master
   *     description: Retrieve AC assignments for a specific interview master using user_id parameter. Uses enumerator_user table from bh202504 database.
   *     tags:
   *       - Interview Masters
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: user_id
   *         required: true
   *         schema:
   *           type: integer
   *         description: User ID of the interview master
   *         example: 1
   *     responses:
   *       200:
   *         description: AC assignments retrieved successfully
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
   *                     user_id:
   *                       type: integer
   *                       example: 1
   *                     fullname:
   *                       type: string
   *                       example: "Manindra Mistry"
   *                     assigned_ac:
   *                       type: array
   *                       items:
   *                         type: integer
   *                       example: [101, 102, 103]
   *                 message:
   *                   type: string
   *                   example: "AC assignments retrieved successfully"
   *       400:
   *         description: Bad request - Invalid user_id parameter
   *       404:
   *         description: Interview master not found
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Server error
   */
  async getAssignedACs(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user_id = parseInt(req.query.user_id as string, 10);

      if (isNaN(user_id) || user_id <= 0) {
        ResponseHelper.badRequest(res, 'Invalid user_id parameter');
        return;
      }

      const result = await this.interviewMastersService.getInterviewMasterForUpdate(user_id);

      if (!result) {
        ResponseHelper.notFound(res, 'Interview master not found');
        return;
      }

      const responseData = {
        user_id: result.user_id,
        fullname: result.fullname,
        assigned_ac: result.assigned_ac
      };

      ResponseHelper.success(res, responseData, 'AC assignments retrieved successfully');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-masters/assigned-ac:
   *   post:
   *     summary: Assign ACs to a specific interview master
   *     description: Assign AC codes to a specific interview master using user_id parameter. Uses enumerator_user table from bh202504 database for AC assignments.
   *     tags:
   *       - Interview Masters
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: user_id
   *         required: true
   *         schema:
   *           type: integer
   *         description: User ID of the interview master
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - assigned_ac
   *             properties:
   *               assigned_ac:
   *                 type: array
   *                 items:
   *                   type: integer
   *                 description: Array of assigned AC codes
   *                 example: [101, 102, 103]
   *     responses:
   *       200:
   *         description: AC assignments updated successfully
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
   *                     user_id:
   *                       type: integer
   *                       example: 1
   *                     fullname:
   *                       type: string
   *                       example: "Manindra Mistry"
   *                     login_id:
   *                       type: string
   *                       example: "9153508491"
   *                     total_data_submitted:
   *                       type: integer
   *                       example: 0
   *                     is_active:
   *                       type: boolean
   *                       example: true
   *                     assigned_ac:
   *                       type: array
   *                       items:
   *                         type: integer
   *                       example: [101, 102, 103]
   *                     updated_at:
   *                       type: string
   *                       format: date-time
   *                 message:
   *                   type: string
   *                   example: "AC assignments updated successfully"
   *       400:
   *         description: Bad request - Invalid input data
   *       404:
   *         description: Interview master not found
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Server error
   */
  async assignACs(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user_id = parseInt(req.query.user_id as string, 10);

      if (isNaN(user_id) || user_id <= 0) {
        ResponseHelper.badRequest(res, 'Invalid user_id parameter');
        return;
      }

      // Get the logged-in user's agency ID
      const userAgencyId = req.user?.agency;
      const userId = req.user?.id;
      
      // For agency users: use their agency_id
      // For admin users: use user_id + 1000 to avoid conflicts with agency IDs
      const agencyIdForAssignment = userAgencyId || (userId ? userId + 1000 : 1);

      const assignmentDto = plainToClass(SingleUserACAssignmentDto, req.body);
      
      // Validate request body
      const validationErrors = await validate(assignmentDto);
      if (validationErrors.length > 0) {
        const errorMessages = validationErrors.map(error => 
          Object.values(error.constraints || {}).join(', ')
        ).join('; ');
        ResponseHelper.badRequest(res, `Invalid request data: ${errorMessages}`);
        return;
      }

      // Convert to the format expected by the service
      const updateData = {
        assigned_ac: assignmentDto.assigned_ac
      };

      const result = await this.interviewMastersService.updateInterviewMaster(user_id, updateData, agencyIdForAssignment);

      ResponseHelper.success(res, result, 'AC assignments updated successfully');

    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/interview-assigned/list:
   *   get:
   *     summary: Get interview assigned list with AC assignments
   *     description: Retrieve list of all active interviewers with their assigned AC codes. Uses interviewer_user table from convergentview_portal database and enumerator_user table from bh202504 database.
   *     tags:
   *       - Interview Masters
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: fullname
   *         schema:
   *           type: string
   *         description: Filter by fullname (partial match)
   *       - in: query
   *         name: login_id
   *         schema:
   *           type: string
   *         description: Filter by login_id (partial match)
   *       - in: query
   *         name: agency_name
   *         schema:
   *           type: string
   *         description: Filter by agency_name (partial match, only for PPM users)
   *     responses:
   *       200:
   *         description: Interview assigned list retrieved successfully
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
   *                     total:
   *                       type: integer
   *                       example: 150
   *                     data:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           user_id:
   *                             type: integer
   *                             example: 1
   *                           fullname:
   *                             type: string
   *                             example: "Manindra Mistry"
   *                           login_id:
   *                             type: string
   *                             example: "9153508491"
   *                           assigned_ac:
   *                             type: array
   *                             items:
   *                               type: integer
   *                             example: [101, 102, 103]
   *                           agency_name:
   *                             type: string
   *                             description: Agency name (only included for PPM users)
   *                             example: "ABC Agency"
   *                 message:
   *                   type: string
   *                   example: "Interview assigned list retrieved successfully"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *                 requestId:
   *                   type: string
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Server error
   */
  async getInterviewAssignedList(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate query parameters
      const queryDto = plainToClass(InterviewAssignedListQueryDto, req.query);
      const validationErrors = await validate(queryDto);
      if (validationErrors.length > 0) {
        const errorMessages = validationErrors.map(error => 
          Object.values(error.constraints || {}).join(', ')
        ).join('; ');
        ResponseHelper.badRequest(res, `Invalid query parameters: ${errorMessages}`);
        return;
      }

      // Get the logged-in user's agency ID, user ID, and role
      const userAgencyId = req.user?.agency;
      const userId = req.user?.id;
      const userRoleId = req.user?.role_id;
      const userRoleName = req.user?.role?.name;
      
      // Check if user has ppm role - if yes, show all records
      const isPpmUser = userRoleId === 3 || userRoleName === 'ppm';
      
      // Prepare search parameters
      const searchParams = {
        fullname: queryDto.fullname?.trim() || undefined,
        login_id: queryDto.login_id?.trim() || undefined,
        agency_name: queryDto.agency_name?.trim() || undefined
      };
      
      // Pass agency ID, user ID, ppm flag, and search parameters for filtering
      const result = await this.interviewMastersService.getInterviewAssignedList(userAgencyId, userId, isPpmUser, searchParams);

      ResponseHelper.success(res, result, 'Interview assigned list retrieved successfully');

    } catch (error) {
      next(error);
    }
  }
}

/**
 * Factory function to create InterviewMastersController instance
 */
export function getInterviewMastersController(): InterviewMastersController {
  return new InterviewMastersController();
}
