import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { QCUserRegistrationService } from '@/services/dataquality/qc-user-registration.service';
import { IQCUserRegistrationResponse, IQCUserFilters, IQCUserUpdateResult, IQCUserCreateResult, IQCAssignmentDropdownOptions, IQCAssignmentResult, IQCUserVerifyRequest, IQCUserVerifyResult } from '@/interfaces/dataquality/qc-user-registration.interfaces';
import { QCUserUpdateDto, QCAssignmentDto, QCUserVerifyDto } from '@/dto/dataquality/qc-user-registration.dto';
import { validate } from 'class-validator';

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
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 20
 *         description: Number of records per page (max 1000)
 *         example: 20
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
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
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

/**
 * @swagger
 * /api/qc-user-registration/{qcUserId}:
 *   put:
 *     summary: Update QC user registration information (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Updates an existing Quality Control (QC) user's information including permissions and status.
 *       
 *       **Required Fields:**
 *       - `qc_id`: Unique QC identifier
 *       - `name`: QC user name
 *       - `mobile_number`: Contact number (10 digits)
 *       - `status`: User status (1=Active, 2=Inactive)
 *       
 *       **Optional Permission Fields:**
 *       - `audio`: Audio QC permission (0=Disabled, 1=Enabled)
 *       - `gps`: GPS QC permission (0=Disabled, 1=Enabled)
 *       - `clientaudiocheck`: Re-checking permission (0=Disabled, 1=Enabled)
 *       - `tele`: Tele QC permission (0=Disabled, 1=Enabled)
 *       
 *       **Validation Rules:**
 *       - QC ID must be unique across all users
 *       - Mobile number must be exactly 10 digits
 *       - Status must be 1 (Active) or 2 (Inactive)
 *       - Permission fields default to 0 (Disabled) if not provided
 *       
 *       **Database Updates:**
 *       - Updates `qc_user` table with new information
 *       - Validates QC ID uniqueness
 *       - Updates timestamp automatically
 *     tags: [QC User Registration]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: qcUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID to update
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_id
 *               - name
 *               - mobile_number
 *               - status
 *             properties:
 *               qc_id:
 *                 type: integer
 *                 example: 101
 *                 description: Unique QC identifier
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *                 description: QC user name (max 60 characters)
 *               mobile_number:
 *                 type: string
 *                 example: "9876543210"
 *                 description: Mobile number (exactly 10 digits)
 *               status:
 *                 type: integer
 *                 example: 1
 *                 description: User status (1=Active, 2=Inactive)
 *                 enum: [1, 2]
 *               audio:
 *                 type: integer
 *                 example: 1
 *                 description: Audio QC permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *               gps:
 *                 type: integer
 *                 example: 1
 *                 description: GPS QC permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *               clientaudiocheck:
 *                 type: integer
 *                 example: 0
 *                 description: Re-checking permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *               tele:
 *                 type: integer
 *                 example: 0
 *                 description: Tele QC permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *     responses:
 *       200:
 *         description: QC user updated successfully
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
 *                     id:
 *                       type: number
 *                       example: 1
 *                     qc_id:
 *                       type: number
 *                       example: 101
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     mobile_number:
 *                       type: string
 *                       example: "9876543210"
 *                     status:
 *                       type: number
 *                       example: 1
 *                     audio:
 *                       type: number
 *                       example: 1
 *                     gps:
 *                       type: number
 *                       example: 1
 *                     tele:
 *                       type: number
 *                       example: 0
 *                     clientaudiocheck:
 *                       type: number
 *                       example: 0
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *                 message:
 *                   type: string
 *                   example: "QC user updated successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - validation errors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Validation failed"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                         example: "mobile_number"
 *                       message:
 *                         type: string
 *                         example: "Mobile number must be exactly 10 digits"
 *       404:
 *         description: QC user not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "QC user not found"
 *       409:
 *         description: Conflict - QC ID already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "QC ID already exists. Please choose a different QC ID."
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const updateQCUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const qcUserId = parseInt(req.params.qcUserId, 10);
    
    // Validate QC user ID
    if (!qcUserId || qcUserId <= 0) {
      return ResponseHelper.badRequest(res, 'Invalid QC user ID');
    }

    logger.info('Updating QC user', { qcUserId, userId: req.user?.id });

    // Create DTO and validate
    const updateDto = new QCUserUpdateDto();
    Object.assign(updateDto, req.body);

    const validationErrors = await validate(updateDto);
    if (validationErrors.length > 0) {
      const errorMessages = validationErrors.map(error => ({
        field: error.property,
        message: Object.values(error.constraints || {}).join(', ')
      }));

      return ResponseHelper.badRequest(res, 'Validation failed');
    }

    // Call service to update QC user
    const result: IQCUserUpdateResult = await qcUserRegistrationService.updateQCUser(qcUserId, updateDto);

    if (!result.success) {
      if (result.message.includes('not found')) {
        return ResponseHelper.notFound(res, result.message);
      } else if (result.message.includes('already exists')) {
        return ResponseHelper.conflict(res, result.message);
      } else {
        return ResponseHelper.badRequest(res, result.message);
      }
    }

    logger.info('QC user updated successfully', { 
      qcUserId, 
      userId: req.user?.id,
      updatedData: result.data
    });

    return ResponseHelper.success(res, result.data, result.message);
  } catch (error) {
    logger.error('Error updating QC user:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc-user-registration/{qcUserId}:
 *   get:
 *     summary: Get QC user by ID (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Retrieves a single Quality Control (QC) user's information by their ID.
 *       This endpoint is used to fetch existing QC user data for editing/updating purposes.
 *       
 *       **Use Cases:**
 *       - Load existing QC user data for editing
 *       - Display current QC user information
 *       - Pre-populate update forms with current values
 *       
 *       **Response includes:**
 *       - Basic user information (ID, QC ID, name, mobile number)
 *       - Status and permissions (audio, GPS, tele, re-checking)
 *       - AC assignments and interviewer details
 *       - Access permissions breakdown
 *     tags: [QC User Registration]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: qcUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC user ID to retrieve
 *         example: 1
 *     responses:
 *       200:
 *         description: QC user data retrieved successfully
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
 *                     id:
 *                       type: number
 *                       example: 1
 *                     qc_id:
 *                       type: number
 *                       example: 101
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     mobile_number:
 *                       type: string
 *                       example: "9876543210"
 *                     audio:
 *                       type: number
 *                       example: 1
 *                     gps:
 *                       type: number
 *                       example: 1
 *                     tele:
 *                       type: number
 *                       example: 0
 *                     agency_id:
 *                       type: number
 *                       example: 1
 *                     status:
 *                       type: string
 *                       example: "Active"
 *                     clientaudiocheck:
 *                       type: number
 *                       example: 0
 *                     access_permissions:
 *                       type: object
 *                       properties:
 *                         audio_qc:
 *                           type: boolean
 *                           example: true
 *                         gps_qc:
 *                           type: boolean
 *                           example: true
 *                         tele_qc:
 *                           type: boolean
 *                           example: false
 *                         rechecking:
 *                           type: boolean
 *                           example: false
 *                     assigned_ac_count:
 *                       type: number
 *                       example: 3
 *                     assigned_ac_interviewers:
 *                       type: string
 *                       example: "101:1,102:2,103:3"
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *                 message:
 *                   type: string
 *                   example: "QC user data retrieved successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: QC user not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "QC user not found"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQCUserById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const qcUserId = parseInt(req.params.qcUserId, 10);
    
    // Validate QC user ID
    if (!qcUserId || qcUserId <= 0) {
      return ResponseHelper.badRequest(res, 'Invalid QC user ID');
    }

    logger.info('Fetching QC user by ID', { qcUserId, userId: req.user?.id });

    const qcUser = await qcUserRegistrationService.getQCUserById(qcUserId);

    if (!qcUser) {
      return ResponseHelper.notFound(res, 'QC user not found');
    }

    logger.info('QC user data retrieved successfully', { 
      qcUserId, 
      userId: req.user?.id,
      qcId: qcUser.qc_id,
      name: qcUser.name
    });

    return ResponseHelper.success(res, qcUser, 'QC user data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching QC user by ID:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc-user-registration/newregistration:
 *   post:
 *     summary: Create new QC user registration (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Creates a new Quality Control (QC) user with specified permissions and settings.
 *       This endpoint allows administrators to register new QC users for survey data collection projects.
 *     tags:
 *       - QC User Registration
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_id
 *               - name
 *               - mobile_number
 *               - status
 *             properties:
 *               qc_id:
 *                 type: number
 *                 description: Unique QC user identifier
 *                 example: 101
 *               name:
 *                 type: string
 *                 description: Full name of the QC user
 *                 minLength: 1
 *                 maxLength: 60
 *                 example: "John Doe"
 *               mobile_number:
 *                 type: string
 *                 description: 10-digit mobile number
 *                 pattern: '^\d{10}$'
 *                 example: "9876543210"
 *               status:
 *                 type: number
 *                 description: User status
 *                 enum: [1, 2]
 *                 example: 1
 *               audio:
 *                 type: number
 *                 description: Audio permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *                 example: 1
 *               gps:
 *                 type: number
 *                 description: GPS permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *                 example: 1
 *               tele:
 *                 type: number
 *                 description: Tele permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *                 example: 0
 *               clientaudiocheck:
 *                 type: number
 *                 description: Client audio check permission (0=Disabled, 1=Enabled)
 *                 enum: [0, 1]
 *                 example: 1
 *     responses:
 *       200:
 *         description: QC user created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "QC user created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: number
 *                       example: 12
 *                     qc_id:
 *                       type: number
 *                       example: 101
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     mobile_number:
 *                       type: string
 *                       example: "9876543210"
 *                     status:
 *                       type: number
 *                       example: 1
 *                     audio:
 *                       type: number
 *                       example: 1
 *                     gps:
 *                       type: number
 *                       example: 1
 *                     tele:
 *                       type: number
 *                       example: 0
 *                     clientaudiocheck:
 *                       type: number
 *                       example: 1
 *       400:
 *         description: Bad request - validation errors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "QC ID, name, mobile number, and status are required"
 *       409:
 *         description: Conflict - QC ID already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "QC ID already exists. Please choose a different QC ID."
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const createQCUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Create and validate DTO
    const createDto = new QCUserUpdateDto();
    Object.assign(createDto, req.body);

    const errors = await validate(createDto);
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    logger.info('Creating QC user', { userId: req.user?.id });

    const result = await qcUserRegistrationService.createQCUser(createDto);

    if (!result.success) {
      if (result.message.includes('already exists')) {
        return ResponseHelper.conflict(res, result.message);
      }
      return ResponseHelper.badRequest(res, result.message);
    }

    logger.info('QC user created successfully', { 
      userId: req.user?.id,
      qcUserId: result.data?.id,
      qcId: result.data?.qc_id,
      name: result.data?.name
    });

    return ResponseHelper.success(res, result.data, result.message);
  } catch (error) {
    logger.error('Error creating QC user:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc-user-registration/{qcUserId}/assignment-options:
 *   get:
 *     summary: Get QC user assignment dropdown options (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Retrieves dropdown options for AC codes and interviewers for QC user assignment.
 *       Returns available AC codes filtered by QC agency and interviewers who have conducted interviews.
 *       Includes current assignments and prevents duplicate assignments across QC users.
 *     tags:
 *       - QC User Registration
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: qcUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: QC User ID to get assignment options for
 *         example: 1
 *     responses:
 *       200:
 *         description: Assignment dropdown options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Assignment dropdown options retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     ac_codes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: number
 *                             example: 123
 *                           label:
 *                             type: string
 *                             example: "AC Name (123)"
 *                     interviewers:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: string
 *                             example: "123_456"
 *                           label:
 *                             type: string
 *                             example: "AC Name (123) - 456"
 *                     current_assignments:
 *                       type: object
 *                       properties:
 *                         ac_codes:
 *                           type: array
 *                           items:
 *                             type: number
 *                           example: [123, 124]
 *                         interviewers:
 *                           type: array
 *                           items:
 *                             type: string
 *                           example: ["123_456", "124_789"]
 *       400:
 *         description: Bad request - Invalid QC user ID
 *       401:
 *         description: Unauthorized - Authentication required
 *       404:
 *         description: QC user not found
 *       500:
 *         description: Server error
 */
export const getQCAssignmentDropdownOptions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const qcUserId = parseInt(req.params.qcUserId, 10);
    
    if (!qcUserId || qcUserId <= 0) {
      return ResponseHelper.badRequest(res, 'Invalid QC user ID');
    }

    logger.info('Getting QC assignment dropdown options', { qcUserId, userId: req.user?.id });
    
    const result = await qcUserRegistrationService.getQCAssignmentDropdownOptions(qcUserId);
    
    logger.info('QC assignment dropdown options retrieved successfully', { 
      qcUserId, 
      userId: req.user?.id,
      acCodesCount: result.ac_codes.length,
      interviewersCount: result.interviewers.length
    });

    return ResponseHelper.success(res, result, 'Assignment dropdown options retrieved successfully');
  } catch (error) {
    logger.error('Error getting QC assignment dropdown options:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc-user-registration/assignacinterviewer:
 *   put:
 *     summary: Assign AC codes and interviewers to QC user
 *     description: |
 *       Assigns Assembly Constituency (AC) codes and specific interviewers to a QC user.
 *       This API manages the assignment relationships in the qc_user_ac_interviewer table.
 *       
 *       **Assignment Logic:**
 *       - Deactivates all existing assignments for the QC user
 *       - Creates new assignments based on provided AC codes and interviewer IDs
 *       - Supports AC-only assignments (without specific interviewers)
 *       - Handles interviewer-specific assignments within ACs
 *       
 *       **Database Operations:**
 *       - Updates existing assignments to status = 0 (deactivated)
 *       - Inserts new assignments with status = 1 (active)
 *       - Uses ON DUPLICATE KEY UPDATE for conflict resolution
 *       
 *       **Request Format:**
 *       - qc_user_id: QC user identifier
 *       - ac_codes: Array of AC codes to assign
 *       - interviewer_ids: Array of interviewer IDs in format "ac_code_interviewer_id"
 *       
 *       **Example Request:**
 *       ```json
 *       {
 *         "qc_user_id": 101,
 *         "ac_codes": [123, 124, 125],
 *         "interviewer_ids": ["123_456", "123_789", "124_101", "125_202"]
 *       }
 *       ```
 *       
 *       **Response Format:**
 *       ```json
 *       {
 *         "success": true,
 *         "message": "AC and interviewer assignments updated successfully",
 *         "data": {
 *           "success": true,
 *           "message": "AC and interviewer assignments updated successfully",
 *           "assigned_count": 4,
 *           "assignments": [
 *             {
 *               "qc_user_id": 101,
 *               "ac_code": 123,
 *               "interviewer_id": "456"
 *             },
 *             {
 *               "qc_user_id": 101,
 *               "ac_code": 123,
 *               "interviewer_id": "789"
 *             }
 *           ]
 *         }
 *       }
 *       ```
 *     tags:
 *       - QC User Registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_user_id
 *               - ac_codes
 *               - interviewer_ids
 *             properties:
 *               qc_user_id:
 *                 type: integer
 *                 description: QC user identifier
 *                 example: 101
 *               ac_codes:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Array of AC codes to assign
 *                 example: [123, 124, 125]
 *               interviewer_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of interviewer IDs in format "ac_code_interviewer_id"
 *                 example: ["123_456", "123_789", "124_101"]
 *     responses:
 *       200:
 *         description: AC and interviewer assignments updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "AC and interviewer assignments updated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     message:
 *                       type: string
 *                       example: "AC and interviewer assignments updated successfully"
 *                     assigned_count:
 *                       type: integer
 *                       example: 4
 *                     assignments:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           qc_user_id:
 *                             type: integer
 *                             example: 101
 *                           ac_code:
 *                             type: integer
 *                             example: 123
 *                           interviewer_id:
 *                             type: string
 *                             example: "456"
 *       400:
 *         description: Bad request - Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Invalid QC user ID"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal server error occurred while assigning AC and interviewer"
 */
export const assignACInterviewer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if request body exists and is valid
    if (!req.body || typeof req.body !== 'object') {
      return ResponseHelper.badRequest(res, 'Invalid request body. Please provide valid JSON data.');
    }

    // Check for required fields
    if (!req.body.qc_user_id) {
      return ResponseHelper.badRequest(res, 'qc_user_id is required');
    }

    if (!req.body.ac_codes || !Array.isArray(req.body.ac_codes)) {
      return ResponseHelper.badRequest(res, 'ac_codes must be an array');
    }

    if (!req.body.interviewer_ids || !Array.isArray(req.body.interviewer_ids)) {
      return ResponseHelper.badRequest(res, 'interviewer_ids must be an array');
    }

    const assignmentData = new QCAssignmentDto();
    Object.assign(assignmentData, req.body);

    // Validate the request data
    const errors = await validate(assignmentData);
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    logger.info('Assigning AC and interviewer to QC user', { 
      qc_user_id: assignmentData.qc_user_id,
      ac_codes_count: assignmentData.ac_codes.length,
      interviewer_ids_count: assignmentData.interviewer_ids.length,
      userId: req.user?.id 
    });

    const result = await qcUserRegistrationService.assignACInterviewer(assignmentData);

    logger.info('AC and interviewer assignment completed successfully', { 
      qc_user_id: assignmentData.qc_user_id,
      assigned_count: result.assigned_count,
      userId: req.user?.id 
    });

    return ResponseHelper.success(res, result, 'AC and interviewer assignments updated successfully');
  } catch (error) {
    logger.error('Error assigning AC and interviewer:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc-user-registration/verify:
 *   post:
 *     summary: Verify QC user by QC ID and mobile number combination
 *     description: |
 *       Verifies a Quality Control (QC) user by validating the combination of QC ID and mobile number.
 *       This endpoint is typically used for authentication or verification purposes.
 *       
 *       **Verification Logic:**
 *       - Checks if the QC ID and mobile number combination exists
 *       - Only returns active users (status = 1)
 *       - Returns user details and access permissions if verification is successful
 *       
 *       **Use Cases:**
 *       - QC user login verification
 *       - Mobile app authentication
 *       - Access control validation
 *       - User identity confirmation
 *     tags: [QC User Registration]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qc_id
 *               - mobile_number
 *             properties:
 *               qc_id:
 *                 type: integer
 *                 description: QC user ID to verify
 *                 example: 101
 *               mobile_number:
 *                 type: string
 *                 description: Mobile number (exactly 10 digits)
 *                 example: "9876543210"
 *     responses:
 *       200:
 *         description: QC user verification result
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
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     message:
 *                       type: string
 *                       example: "QC user verified successfully"
 *                     data:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: number
 *                           example: 1
 *                         qc_id:
 *                           type: number
 *                           example: 101
 *                         name:
 *                           type: string
 *                           example: "John Doe"
 *                         mobile_number:
 *                           type: string
 *                           example: "9876543210"
 *                         status:
 *                           type: string
 *                           example: "Active"
 *                         access_permissions:
 *                           type: object
 *                           properties:
 *                             audio_qc:
 *                               type: boolean
 *                               example: true
 *                             gps_qc:
 *                               type: boolean
 *                               example: true
 *                             tele_qc:
 *                               type: boolean
 *                               example: false
 *                             rechecking:
 *                               type: boolean
 *                               example: false
 *                         agency_id:
 *                           type: number
 *                           example: 1
 *                 message:
 *                   type: string
 *                   example: "QC user verification completed"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 data:
 *                   type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: false
 *                     message:
 *                       type: string
 *                       example: "Invalid QC ID and mobile number combination or user is inactive"
 *                 message:
 *                   type: string
 *                   example: "QC user verification failed"
 *       422:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
export const verifyQCUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Verifying QC user', { body: req.body });

    // Create and validate DTO
    const verifyDto = new QCUserVerifyDto();
    Object.assign(verifyDto, req.body);

    const errors = await validate(verifyDto);
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    const verifyData: IQCUserVerifyRequest = {
      qc_id: verifyDto.qc_id,
      mobile_number: verifyDto.mobile_number
    };

    const result: IQCUserVerifyResult = await qcUserRegistrationService.verifyQCUser(verifyData);

    if (result.success) {
      logger.info('QC user verification successful', { 
        qc_id: verifyData.qc_id,
        user_id: result.data?.id,
        name: result.data?.name
      });
      return ResponseHelper.success(res, result, 'QC user verification completed');
    } else {
      logger.warn('QC user verification failed', { 
        qc_id: verifyData.qc_id,
        message: result.message
      });
      return ResponseHelper.success(res, result, 'QC user verification completed');
    }
  } catch (error) {
    logger.error('Error verifying QC user:', { error, body: req.body });
    next(error);
  }
};
