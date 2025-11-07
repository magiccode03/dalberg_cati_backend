import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DataEntryUserService } from '@/services/data-entry-user.service';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types';
import {
  CreateDataEntryUserDto,
  UpdateDataEntryUserDto,
  DataEntryUserQueryDto,
  DataEntryUserVerificationDto
} from '@/dto/data-entry-user.dto';

export class DataEntryUserController {
  private service: DataEntryUserService;

  constructor() {
    this.service = new DataEntryUserService();
  }

  /**
   * Create a new data entry user
   * POST /api/data-entry-users
   */
  createDataEntryUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      logger.info('Create data entry user request received', {
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(CreateDataEntryUserDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Create the data entry user
      const user = await this.service.createDataEntryUser(dto, req.user?.id);

      logger.info('Data entry user created successfully', {
        id: user.id,
        dataEntryUserId: user.data_entry_user_id,
        name: user.name,
        userId: req.user?.id
      });

      ResponseHelper.success(res, user, MessageHelper.getSuccess('DATA_ENTRY_USER', 'CREATED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get data entry user by ID
   * GET /api/data-entry-users/:id
   */
  getDataEntryUserById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        ResponseHelper.badRequest(res, 'Invalid user ID');
        return;
      }

      logger.info('Get data entry user by ID request received', {
        id,
        userId: req.user?.id
      });

      const user = await this.service.getDataEntryUserById(id);

      logger.info('Data entry user retrieved successfully', {
        id: user.id,
        dataEntryUserId: user.data_entry_user_id,
        name: user.name,
        userId: req.user?.id
      });

      ResponseHelper.success(res, user, MessageHelper.getSuccess('DATA_ENTRY_USER', 'RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all data entry users with filters
   * GET /api/data-entry-users
   */
  getAllDataEntryUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      logger.info('Get all data entry users request received', {
        query: req.query,
        userId: req.user?.id
      });

      // Validate query parameters
      const dto = plainToInstance(DataEntryUserQueryDto, req.query);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Get users and count
      const [users, totalCount] = await Promise.all([
        this.service.getAllDataEntryUsers(dto),
        this.service.countDataEntryUsers(dto)
      ]);

      // Calculate pagination
      const page = dto.page || 1;
      const limit = dto.limit || 20;
      const totalPages = Math.ceil(totalCount / limit);

      const pagination = {
        current_page: page,
        total_pages: totalPages,
        total_count: totalCount,
        limit: limit,
        has_next: page < totalPages,
        has_previous: page > 1
      };

      logger.info('Data entry users retrieved successfully', {
        count: users.length,
        totalCount,
        page,
        limit,
        userId: req.user?.id
      });

      ResponseHelper.success(res, {
        users,
        pagination
      }, MessageHelper.getSuccess('DATA_ENTRY_USER', 'RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update data entry user
   * PUT /api/data-entry-users/:id
   */
  updateDataEntryUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        ResponseHelper.badRequest(res, 'Invalid user ID');
        return;
      }

      logger.info('Update data entry user request received', {
        id,
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(UpdateDataEntryUserDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Update the data entry user
      const user = await this.service.updateDataEntryUser(id, dto, req.user?.id);

      logger.info('Data entry user updated successfully', {
        id: user.id,
        dataEntryUserId: user.data_entry_user_id,
        name: user.name,
        userId: req.user?.id
      });

      ResponseHelper.success(res, user, MessageHelper.getSuccess('DATA_ENTRY_USER', 'UPDATED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete data entry user
   * DELETE /api/data-entry-users/:id
   */
  deleteDataEntryUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        ResponseHelper.badRequest(res, 'Invalid user ID');
        return;
      }

      logger.info('Delete data entry user request received', {
        id,
        userId: req.user?.id
      });

      // Delete the data entry user
      await this.service.deleteDataEntryUser(id, req.user?.id);

      logger.info('Data entry user deleted successfully', {
        id,
        userId: req.user?.id
      });

      ResponseHelper.success(res, null, MessageHelper.getSuccess('DATA_ENTRY_USER', 'DELETED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Verify data entry user
   * POST /api/data-entry-users/verify
   */
  verifyDataEntryUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      logger.info('Verify data entry user request received', {
        body: req.body,
        userId: req.user?.id
      });

      // Validate request body
      const dto = plainToInstance(DataEntryUserVerificationDto, req.body);
      const errors = await validate(dto);

      if (errors.length > 0) {
        ResponseHelper.validationError(res, 'Validation failed', errors);
        return;
      }

      // Verify the data entry user
      const user = await this.service.verifyDataEntryUser(dto);

      logger.info('Data entry user verified successfully', {
        id: user.id,
        dataEntryUserId: user.data_entry_user_id,
        name: user.name,
        mobileNumber: user.mobile_number,
        userId: req.user?.id
      });

      ResponseHelper.success(res, user, MessageHelper.getSuccess('DATA_ENTRY_USER', 'VERIFIED'));
    } catch (error) {
      next(error);
    }
  };
}

export const dataEntryUserController = new DataEntryUserController();
