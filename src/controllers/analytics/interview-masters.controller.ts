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
  InterviewMasterStatsDto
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
}

/**
 * Factory function to create InterviewMastersController instance
 */
export function getInterviewMastersController(): InterviewMastersController {
  return new InterviewMastersController();
}
