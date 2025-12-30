import { Response } from 'express';
import { TeleformUserService } from '@/services/teleform-user.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { NextFunction } from 'express';
import { 
  CreateTeleformUserDto, 
  UpdateTeleformUserDto, 
  TeleformUserQueryDto,
  TeleformUserVerificationDto 
} from '@/dto/teleform-user.dto';
import { AuthenticatedRequest } from '@/types';

/**
 * Teleform User Controller
 * Handles HTTP requests for teleform user management
 */
export class TeleformUserController {
  private service: TeleformUserService;

  constructor(service?: TeleformUserService) {
    this.service = service || new TeleformUserService();
  }

  /**
   * Create a new teleform user
   * POST /api/teleform-users
   */
  createTeleformUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      logger.info('Create teleform user request received', {
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(CreateTeleformUserDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Create the teleform user
      const newUser = await this.service.createTeleformUser(dto, req.user?.id);

      logger.info('Teleform user created successfully', {
        id: newUser.id,
        teleformUserId: newUser.teleform_user_id,
        userId: req.user?.id
      });

      ResponseHelper.created(res, newUser, MessageHelper.getSuccess('TELEFORM_USER', 'CREATE_SUCCESS'));
    } catch (error: any) {
      logger.error('Teleform user creation error', {
        error: error.message || error,
        statusCode: error.statusCode,
        userId: req.user?.id,
        body: req.body
      });

      // Handle AppError with proper status code and message
      if (error.statusCode && error.statusCode === 409) {
        return ResponseHelper.conflict(res, error.message);
      }
      
      if (error.statusCode) {
        return ResponseHelper.error(res, error.message, error.statusCode);
      }
      
      next(error);
    }
  };

  /**
   * Get teleform user by ID
   * GET /api/teleform-users/:id
   */
  getTeleformUserById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      logger.info('Get teleform user by ID request received', {
        id,
        userId: req.user?.id
      });

      const user = await this.service.getTeleformUserById(Number(id));

      logger.info('Teleform user retrieved successfully', {
        id: user.id,
        teleformUserId: user.teleform_user_id,
        userId: req.user?.id
      });

      ResponseHelper.success(res, user, MessageHelper.getSuccess('TELEFORM_USER', 'RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get teleform user by teleform_user_id
   * GET /api/teleform-users/teleform-id/:teleformUserId
   */
  getTeleformUserByTeleformId = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { teleformUserId } = req.params;

      logger.info('Get teleform user by teleform_user_id request received', {
        teleformUserId,
        userId: req.user?.id
      });

      const user = await this.service.getTeleformUserByTeleformId(Number(teleformUserId));

      logger.info('Teleform user retrieved by teleform_user_id', {
        id: user.id,
        teleformUserId: user.teleform_user_id,
        userId: req.user?.id
      });

      ResponseHelper.success(res, user, MessageHelper.getSuccess('TELEFORM_USER', 'RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get teleform user by mobile number
   * GET /api/teleform-users/mobile/:mobileNumber
   */
  getTeleformUserByMobileNumber = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { mobileNumber } = req.params;

      logger.info('Get teleform user by mobile number request received', {
        mobileNumber,
        userId: req.user?.id
      });

      const user = await this.service.getTeleformUserByMobileNumber(mobileNumber);

      logger.info('Teleform user retrieved by mobile number', {
        id: user.id,
        teleformUserId: user.teleform_user_id,
        mobileNumber: user.mobile_number,
        userId: req.user?.id
      });

      ResponseHelper.success(res, user, MessageHelper.getSuccess('TELEFORM_USER', 'RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all teleform users with filters
   * GET /api/teleform-users
   */
  getAllTeleformUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Get group ID from logged-in user
      const groupId = (req as any).user?.group ?? null;

      logger.info('Get all teleform users request received', {
        query: req.query,
        userId: req.user?.id,
        groupId
      });

      // Validate query parameters
      const dto = plainToInstance(TeleformUserQueryDto, req.query);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Query validation failed', errors);
        return;
      }

      const filters = {
        teleform_user_id: dto.teleform_user_id,
        mobile_number: dto.mobile_number,
        name: dto.name,
        form_id: dto.form_id,
        fill_form: dto.fill_form,
        data_entry: dto.data_entry,
        state_id: dto.state_id,
        qc: dto.qc,
        supervisor_id: dto.supervisor_id,
        agency_id: dto.agency_id,
        telecalling_group_id: dto.telecalling_group_id,
        under_training: dto.under_training,
        status: dto.status,
        page: dto.page,
        limit: dto.limit,
        search: dto.search
      };

      const users = await this.service.getAllTeleformUsers(filters, groupId);
      const total = await this.service.countTeleformUsers(filters, groupId);
      const totalPages = Math.ceil(total / (filters.limit || 10));

      logger.info('Teleform users retrieved successfully', {
        count: users.length,
        total,
        page: filters.page || 1,
        limit: filters.limit || 10,
        userId: req.user?.id
      });

      ResponseHelper.successWithPagination(res, users, {
        page: filters.page || 1,
        limit: filters.limit || 10,
        total
      }, MessageHelper.getSuccess('TELEFORM_USER', 'LIST_RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update teleform user
   * PUT /api/teleform-users/:id
   */
  updateTeleformUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      logger.info('Update teleform user request received', {
        id,
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(UpdateTeleformUserDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Update the teleform user
      const updatedUser = await this.service.updateTeleformUser(Number(id), dto, req.user?.id);

      logger.info('Teleform user updated successfully', {
        id: updatedUser.id,
        teleformUserId: updatedUser.teleform_user_id,
        updatedFields: Object.keys(dto),
        userId: req.user?.id
      });

      ResponseHelper.success(res, updatedUser, MessageHelper.getSuccess('TELEFORM_USER', 'UPDATED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete teleform user
   * DELETE /api/teleform-users/:id
   */
  deleteTeleformUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      logger.info('Delete teleform user request received', {
        id,
        userId: req.user?.id
      });

      await this.service.deleteTeleformUser(Number(id), req.user?.id);

      logger.info('Teleform user deleted successfully', {
        id,
        userId: req.user?.id
      });

      ResponseHelper.success(res, null, MessageHelper.getSuccess('TELEFORM_USER', 'DELETED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Verify teleform user
   * POST /api/teleform-users/verify
   */
  verifyTeleformUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      logger.info('Verify teleform user request received', {
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(TeleformUserVerificationDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Verify the teleform user
      const user = await this.service.verifyTeleformUser(dto);

      logger.info('Teleform user verified successfully', {
        id: user.id,
        teleformUserId: user.teleform_user_id,
        name: user.name,
        mobileNumber: user.mobile_number,
        userId: req.user?.id
      });

      ResponseHelper.success(res, user, MessageHelper.getSuccess('TELEFORM_USER', 'VERIFIED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all telecalling groups
   * GET /api/teleform-users/telecalling-groups
   */
  getAllTelecallingGroups = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      logger.info('Get all telecalling groups request received', {
        userId: req.user?.id
      });

      const groups = await this.service.getAllTelecallingGroups();

      logger.info('Telecalling groups retrieved successfully', {
        count: groups.length,
        userId: req.user?.id
      });

      ResponseHelper.success(res, groups, 'Telecalling groups retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all states
   * GET /api/teleform-users/states
   */
  getAllStates = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      logger.info('Get all states request received', {
        userId: req.user?.id
      });

      const states = await this.service.getAllStates();

      logger.info('States retrieved successfully', {
        count: states.length,
        userId: req.user?.id
      });

      ResponseHelper.success(res, states, 'States retrieved successfully');
    } catch (error) {
      next(error);
    }
  };
}
