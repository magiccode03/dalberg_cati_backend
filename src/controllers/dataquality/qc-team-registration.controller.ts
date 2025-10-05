import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { QCTeamRegistrationService } from '@/services/dataquality/qc-team-registration.service';
import { QCTeamRegistrationCreateDto, QCTeamRegistrationUpdateDto } from '@/dto/dataquality/qc-team-registration.dto';
import { validate } from 'class-validator';

/**
 * QC Team Registration Controller
 * PRIMARY USED IN PMT DASHBOARD - QC team registration and agency management
 */

// Initialize service
const qcTeamRegistrationService = new QCTeamRegistrationService();

/**
 * @swagger
 * /api/qc-team-registration:
 *   get:
 *     summary: Get QC team registration and agency information (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Retrieves and displays Quality Control (QC) agencies and their associated users for survey data collection projects.
 *       This endpoint provides comprehensive information about QC agencies, their supervisors, and user counts.
 *       
 *       **Core Components:**
 *       - **QC Agency Listing**: Organizational units responsible for quality control of survey data
 *       - **Supervisor User Information**: User account details for each agency supervisor
 *       - **User Count Tracking**: Automatic calculation of total QC users associated with each agency
 *       
 *       **Database Tables Used:**
 *       - qc_agency: Main agency information
 *       - user: Core user management
 *       - user_profile: User profile details
 *       - user_organization: Organization permissions
 *       - qc_user: QC user associations
 *       
 *       **Key Features:**
 *       - Complete agency listing with supervisor details
 *       - User count tracking per agency
 *       - Status display (Active/Inactive)
 *       - Organization permissions for supervisors
 *       - Comprehensive relationship loading
 *     tags: [QC Team Registration]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: QC team registration information retrieved successfully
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
 *                       type: array
 *                       description: List of QC agencies with complete details
 *                       items:
 *                         type: object
 *                         properties:
 *                           agency_id:
 *                             type: number
 *                             description: Unique agency identifier
 *                             example: 1
 *                           agency_name:
 *                             type: string
 *                             description: Name of the QC agency
 *                             example: "QC Agency 1"
 *                           supervisor_username:
 *                             type: string
 *                             description: Username of the agency supervisor
 *                             example: "qc_supervisor_1"
 *                           status:
 *                             type: string
 *                             enum: [Active, Inactive]
 *                             description: Agency status
 *                             example: "Active"
 *                           supervisor_details:
 *                             type: object
 *                             properties:
 *                               user_id:
 *                                 type: number
 *                                 description: Supervisor user ID
 *                                 example: 101
 *                               username:
 *                                 type: string
 *                                 description: Supervisor username
 *                                 example: "qc_supervisor_1"
 *                               email:
 *                                 type: string
 *                                 description: Supervisor email address
 *                                 example: "qc_supervisor_1@conv.co.in"
 *                               first_name:
 *                                 type: string
 *                                 description: Supervisor first name
 *                                 example: "QC"
 *                               last_name:
 *                                 type: string
 *                                 description: Supervisor last name
 *                                 example: "Supervisor 1"
 *                               confirmed_at:
 *                                 type: string
 *                                 format: date-time
 *                                 description: Account confirmation timestamp
 *                                 example: "2024-01-15T10:30:00Z"
 *                               user_created_at:
 *                                 type: string
 *                                 format: date-time
 *                                 description: User account creation timestamp
 *                                 example: "2024-01-15T10:30:00Z"
 *                               default_login_route:
 *                                 type: string
 *                                 description: Default login route for user
 *                                 example: "/qc/dashboard"
 *                               is_enumerator:
 *                                 type: boolean
 *                                 description: Whether user is an enumerator
 *                                 example: false
 *                               organization_permissions:
 *                                 type: object
 *                                 properties:
 *                                   admin:
 *                                     type: boolean
 *                                     description: Admin permissions
 *                                     example: true
 *                                   create_project:
 *                                     type: boolean
 *                                     description: Create project permissions
 *                                     example: true
 *                                   manage_projects:
 *                                     type: boolean
 *                                     description: Manage projects permissions
 *                                     example: false
 *                                   create_user:
 *                                     type: boolean
 *                                     description: Create user permissions
 *                                     example: false
 *                                   manage_users:
 *                                     type: boolean
 *                                     description: Manage users permissions
 *                                     example: true
 *                                   enumerator:
 *                                     type: boolean
 *                                     description: Enumerator permissions
 *                                     example: false
 *                           total_users:
 *                             type: number
 *                             description: Total number of QC users in this agency
 *                             example: 5
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                             description: Agency creation timestamp
 *                             example: "2024-01-15T10:30:00Z"
 *                           updated_at:
 *                             type: string
 *                             format: date-time
 *                             description: Agency last update timestamp
 *                             example: "2024-01-15T10:30:00Z"
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total_count:
 *                           type: number
 *                           description: Total number of agencies
 *                           example: 1
 *                         page_count:
 *                           type: number
 *                           description: Total number of pages
 *                           example: 1
 *                         current_page:
 *                           type: number
 *                           description: Current page number
 *                           example: 1
 *                         per_page:
 *                           type: number
 *                           description: Number of items per page
 *                           example: 20
 *                 message:
 *                   type: string
 *                   example: "QC team registration information retrieved successfully"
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
export const getQCTeamRegistration = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching QC team registration information', { userId: req.user?.id });

    // Use service layer for business logic
    const response = await qcTeamRegistrationService.getQCTeamRegistration();

    logger.info('QC team registration information retrieved successfully', { 
      userId: req.user?.id,
      totalAgencies: response.agencies.length,
      activeAgencies: response.agencies.filter(agency => agency.status === 'Active').length,
      inactiveAgencies: response.agencies.filter(agency => agency.status === 'Inactive').length,
      totalUsers: response.agencies.reduce((sum, agency) => sum + agency.total_users, 0)
    });

    return ResponseHelper.success(res, response, 'QC team registration information retrieved successfully');
  } catch (error) {
    logger.error('Error fetching QC team registration information:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc-team-registration/newregistration:
 *   post:
 *     summary: Create new QC team registration (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Creates a new QC team registration with agency and user account.
 *       Creates user account in main database and agency record in analytics database.
 *     tags:
 *       - QC Team Registration
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - agency_name
 *               - status
 *               - unique_id
 *               - password
 *             properties:
 *               agency_name:
 *                 type: string
 *                 description: Name of the agency
 *                 example: "Test Agency"
 *               status:
 *                 type: number
 *                 description: Agency status (1=Active, 0=Inactive)
 *                 enum: [0, 1]
 *                 example: 1
 *               unique_id:
 *                 type: string
 *                 description: Unique identifier for the user
 *                 example: "AGENCY001"
 *               password:
 *                 type: string
 *                 description: Password for the user account
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: QC team registration created successfully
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
 *                   example: "QC team registration created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     agency_id:
 *                       type: number
 *                       example: 5
 *                     user_id:
 *                       type: number
 *                       example: 10
 *                     agency_name:
 *                       type: string
 *                       example: "Test Agency"
 *                     status:
 *                       type: number
 *                       example: 1
 *                     unique_id:
 *                       type: string
 *                       example: "AGENCY001"
 *       400:
 *         description: Bad request - validation errors
 *       500:
 *         description: Server error
 */
export const createQCTeamRegistration = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Create and validate DTO
    const createDto = new QCTeamRegistrationCreateDto();
    Object.assign(createDto, req.body);

    const errors = await validate(createDto);
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    logger.info('Creating QC team registration', { userId: req.user?.id });

    const result = await qcTeamRegistrationService.createQCTeamRegistration(createDto);

    if (!result.success) {
      return ResponseHelper.badRequest(res, result.message);
    }

    logger.info('QC team registration created successfully', { 
      userId: req.user?.id,
      agencyId: result.data?.agency_id,
      user_id: result.data?.user_id,
      agency_name: result.data?.agency_name
    });

    return ResponseHelper.success(res, result.data, result.message);
  } catch (error) {
    logger.error('Error creating QC team registration:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc-team-registration/update/{agencyId}:
 *   put:
 *     summary: Update QC team registration (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Updates an existing QC team registration with new agency and user information.
 *       Updates both user account in main database and agency record in analytics database.
 *     tags:
 *       - QC Team Registration
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: agencyId
 *         required: true
 *         schema:
 *           type: number
 *         description: Agency ID to update
 *         example: 5
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - agency_name
 *               - status
 *               - unique_id
 *             properties:
 *               agency_name:
 *                 type: string
 *                 description: Name of the agency
 *                 example: "Updated Agency"
 *               status:
 *                 type: number
 *                 description: Agency status (1=Active, 0=Inactive)
 *                 enum: [0, 1]
 *                 example: 1
 *               unique_id:
 *                 type: string
 *                 description: Unique identifier for the user
 *                 example: "AGENCY001"
 *               password:
 *                 type: string
 *                 description: New password for the user account (optional)
 *                 example: "newpassword123"
 *     responses:
 *       200:
 *         description: QC team registration updated successfully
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
 *                   example: "QC team registration updated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     agency_id:
 *                       type: number
 *                       example: 5
 *                     user_id:
 *                       type: number
 *                       example: 10
 *                     agency_name:
 *                       type: string
 *                       example: "Updated Agency"
 *                     status:
 *                       type: number
 *                       example: 1
 *                     unique_id:
 *                       type: string
 *                       example: "AGENCY001"
 *       400:
 *         description: Bad request - validation errors
 *       404:
 *         description: Agency not found
 *       500:
 *         description: Server error
 */
export const updateQCTeamRegistration = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const agencyId = parseInt(req.params.agencyId, 10);
    
    // Validate agency ID
    if (!agencyId || agencyId <= 0) {
      return ResponseHelper.badRequest(res, 'Invalid agency ID');
    }

    // Create and validate DTO
    const updateDto = new QCTeamRegistrationUpdateDto();
    Object.assign(updateDto, req.body);

    const errors = await validate(updateDto);
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    logger.info('Updating QC team registration', { agencyId, userId: req.user?.id });

    const result = await qcTeamRegistrationService.updateQCTeamRegistration(agencyId, updateDto);

    if (!result.success) {
      if (result.message.includes('not found')) {
        return ResponseHelper.notFound(res, result.message);
      }
      return ResponseHelper.badRequest(res, result.message);
    }

    logger.info('QC team registration updated successfully', { 
      agencyId,
      userId: req.user?.id,
      user_id: result.data?.user_id,
      agency_name: result.data?.agency_name
    });

    return ResponseHelper.success(res, result.data, result.message);
  } catch (error) {
    logger.error('Error updating QC team registration:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/qc-team-registration/{agencyId}:
 *   get:
 *     summary: Get QC team registration by agency ID (PRIMARY USED IN PMT DASHBOARD)
 *     description: Fetches a single QC team registration with agency and user details for editing
 *     tags:
 *       - QC Team Registration
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: agencyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Agency ID to fetch
 *         example: 1
 *     responses:
 *       200:
 *         description: QC team registration fetched successfully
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
 *                   example: "QC team registration fetched successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     agency_id:
 *                       type: number
 *                       example: 1
 *                     agency_name:
 *                       type: string
 *                       example: "Test QC Agency"
 *                     status:
 *                       type: number
 *                       description: "1=Active, 0=Inactive"
 *                       example: 1
 *                     unique_id:
 *                       type: string
 *                       example: "testuser"
 *                     password:
 *                       type: string
 *                       description: "Blank for security"
 *                       example: ""
 *       400:
 *         description: Bad request - Invalid agency ID
 *       401:
 *         description: Unauthorized - Authentication required
 *       404:
 *         description: QC team registration not found
 *       500:
 *         description: Server error
 */
export const getQCTeamRegistrationById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const agencyId = parseInt(req.params.agencyId, 10);
    
    if (!agencyId || agencyId <= 0) {
      return ResponseHelper.badRequest(res, 'Invalid agency ID');
    }

    logger.info('Getting QC team registration by ID', { agencyId, userId: req.user?.id });
    
    const result = await qcTeamRegistrationService.getQCTeamRegistrationById(agencyId);
    
    if (!result) {
      return ResponseHelper.notFound(res, 'QC team registration not found');
    }

    logger.info('QC team registration fetched successfully', { 
      agencyId, 
      userId: req.user?.id,
      agency_name: result.agency_name
    });

    return ResponseHelper.success(res, result, 'QC team registration fetched successfully');
  } catch (error) {
    logger.error('Error fetching QC team registration by ID:', { error, userId: req.user?.id });
    next(error);
  }
};
