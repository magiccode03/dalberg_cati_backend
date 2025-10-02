import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { QCTeamRegistrationService } from '@/services/dataquality/qc-team-registration.service';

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
