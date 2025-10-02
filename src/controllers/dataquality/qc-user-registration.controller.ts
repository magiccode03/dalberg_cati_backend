import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { QCUserRegistrationService } from '@/services/dataquality/qc-user-registration.service';
import { IQCUserRegistrationResponse, IQCUserFilters } from '@/interfaces/dataquality/qc-user-registration.interfaces';

const qcUserRegistrationService = new QCUserRegistrationService();

/**
 * @swagger
 * /api/qc-user-registration:
 *   get:
 *     summary: Get QC user registration and management information (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Retrieves a comprehensive list of Quality Control (QC) users within agencies for survey data collection projects.
 *       Supports advanced filtering, searching, and viewing QC users with various access permissions.
 *       
 *       **Database Tables Used:**
 *       - `qc_user`: Main table for QC user information and access permissions.
 *       - `qc_agency`: Agency information for QC users.
 *       - `qc_user_ac_interviewer`: AC assignments and interviewer details for QC users.
 *       
 *       **Access Permissions:**
 *       - GPS QC: Location-based quality control access
 *       - Audio QC: Audio recording quality control access
 *       - Tele QC: Telephone-based quality control access
 *       - Re-checking: Re-verification and re-checking access
 *       
 *       **Key Features:**
 *       - Advanced filtering by QC ID, name, mobile number, status, and access permissions
 *       - AC assignment tracking with interviewer details
 *       - Comprehensive statistics including user counts and permission breakdowns
 *       - Status management (Active/Inactive users)
 *       - Search capabilities on name and mobile number
 *       - Agency context filtering
 *     tags: [QC User Registration]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: qc_id
 *         schema:
 *           type: integer
 *         description: Filter by specific QC user ID
 *         example: 101
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Search by QC user name (partial match)
 *         example: "John"
 *       - in: query
 *         name: mobile_number
 *         schema:
 *           type: string
 *         description: Search by mobile number (partial match)
 *         example: "9876543210"
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *           enum: [1, 2]
 *         description: Filter by user status (1=Active, 2=Inactive)
 *         example: 1
 *       - in: query
 *         name: gps
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Filter by GPS QC access permission (1=Enabled, 0=Disabled)
 *         example: 1
 *       - in: query
 *         name: audio
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Filter by Audio QC access permission (1=Enabled, 0=Disabled)
 *         example: 1
 *       - in: query
 *         name: clientaudiocheck
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Filter by Re-checking access permission (1=Enabled, 0=Disabled)
 *         example: 1
 *     responses:
 *       200:
 *         description: QC user registration data retrieved successfully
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
 *                     qc_users:
 *                       type: array
 *                       description: List of QC users with their details and permissions
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: number
 *                             example: 1
 *                           qc_id:
 *                             type: number
 *                             description: Unique QC user identifier
 *                             example: 101
 *                           name:
 *                             type: string
 *                             example: "John Doe"
 *                           mobile_number:
 *                             type: string
 *                             example: "9876543210"
 *                           audio:
 *                             type: number
 *                             description: Audio QC permission (1=Enabled, 0=Disabled)
 *                             example: 1
 *                           gps:
 *                             type: number
 *                             description: GPS QC permission (1=Enabled, 0=Disabled)
 *                             example: 1
 *                           tele:
 *                             type: number
 *                             description: Tele QC permission (1=Enabled, 0=Disabled)
 *                             example: 0
 *                           agency_id:
 *                             type: number
 *                             example: 1
 *                           status:
 *                             type: string
 *                             description: User status (Active/Inactive)
 *                             example: "Active"
 *                           clientaudiocheck:
 *                             type: number
 *                             description: Re-checking permission (1=Enabled, 0=Disabled)
 *                             example: 0
 *                           access_permissions:
 *                             type: object
 *                             description: Structured access permissions
 *                             properties:
 *                               audio_qc:
 *                                 type: boolean
 *                                 example: true
 *                               gps_qc:
 *                                 type: boolean
 *                                 example: true
 *                               tele_qc:
 *                                 type: boolean
 *                                 example: false
 *                               rechecking:
 *                                 type: boolean
 *                                 example: false
 *                           assigned_ac_count:
 *                             type: number
 *                             description: Number of assigned Assembly Constituencies
 *                             example: 3
 *                           assigned_ac_interviewers:
 *                             type: string
 *                             description: Comma-separated list of AC:Interviewer assignments
 *                             example: "101:1,102:2,103:3"
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                             example: "2024-01-15T10:30:00Z"
 *                           updated_at:
 *                             type: string
 *                             format: date-time
 *                             example: "2024-01-15T10:30:00Z"
 *                     statistics:
 *                       type: object
 *                       description: QC user statistics and counts
 *                       properties:
 *                         total_users:
 *                           type: number
 *                           description: Total number of QC users
 *                           example: 25
 *                         active_users:
 *                           type: number
 *                           description: Number of active QC users
 *                           example: 20
 *                         inactive_users:
 *                           type: number
 *                           description: Number of inactive QC users
 *                           example: 5
 *                         audio_qc_users:
 *                           type: number
 *                           description: Number of users with Audio QC access
 *                           example: 15
 *                         gps_qc_users:
 *                           type: number
 *                           description: Number of users with GPS QC access
 *                           example: 12
 *                         rechecking_users:
 *                           type: number
 *                           description: Number of users with Re-checking access
 *                           example: 8
 *                     filters_applied:
 *                       type: object
 *                       description: Filters that were applied to the query
 *                       properties:
 *                         qc_id:
 *                           type: number
 *                           example: 101
 *                         name:
 *                           type: string
 *                           example: "John"
 *                         mobile_number:
 *                           type: string
 *                           example: "9876543210"
 *                         status:
 *                           type: number
 *                           example: 1
 *                         gps:
 *                           type: number
 *                           example: 1
 *                         audio:
 *                           type: number
 *                           example: 1
 *                         clientaudiocheck:
 *                           type: number
 *                           example: 1
 *                     pagination:
 *                       type: object
 *                       description: Pagination information
 *                       properties:
 *                         total_count:
 *                           type: number
 *                           example: 20
 *                         page_count:
 *                           type: number
 *                           example: 1
 *                         current_page:
 *                           type: number
 *                           example: 1
 *                         per_page:
 *                           type: number
 *                           example: 20
 *                 message:
 *                   type: string
 *                   example: "QC user registration data retrieved successfully"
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
export const getQCUserRegistration = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching QC user registration data', { userId: req.user?.id });

    // Extract query parameters as filters
    const filters: IQCUserFilters = {
      qc_id: req.query.qc_id ? Number(req.query.qc_id) : undefined,
      name: req.query.name as string,
      mobile_number: req.query.mobile_number as string,
      status: req.query.status ? Number(req.query.status) : undefined,
      gps: req.query.gps ? Number(req.query.gps) : undefined,
      audio: req.query.audio ? Number(req.query.audio) : undefined,
      clientaudiocheck: req.query.clientaudiocheck ? Number(req.query.clientaudiocheck) : undefined,
    };

    const response: IQCUserRegistrationResponse = await qcUserRegistrationService.getQCUserRegistration(filters);

    logger.info('QC user registration data retrieved successfully', { 
      userId: req.user?.id,
      totalUsers: response.qc_users.length,
      activeUsers: response.statistics.active_users,
      filtersApplied: Object.keys(filters).filter(key => filters[key as keyof IQCUserFilters] !== undefined)
    });

    return ResponseHelper.success(res, response, 'QC user registration data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching QC user registration data:', { error, userId: req.user?.id });
    next(error);
  }
};
