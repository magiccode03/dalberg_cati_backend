import { BaseService } from './base.service';
import { TeleformUserRepository } from '@/repositories/teleform-user.repository';
import { AppError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import {
  ITeleformUser,
  ICreateTeleformUserData,
  IUpdateTeleformUserData,
  ITeleformUserFilters,
  ITeleformUserVerification,
  ITeleformUserService
} from '@/interfaces/teleform-user.interfaces';

export class TeleformUserService extends BaseService implements ITeleformUserService {
  private teleformUserRepository: TeleformUserRepository;

  constructor() {
    super();
    this.teleformUserRepository = new TeleformUserRepository();
  }

  /**
   * Create a new teleform user
   */
  async createTeleformUser(data: ICreateTeleformUserData, createdBy?: number): Promise<ITeleformUser> {
    try {
      this.logInfo('Creating teleform user', { 
        teleformUserId: data.teleform_user_id,
        name: data.name,
        mobileNumber: data.mobile_number,
        createdBy 
      });

      // Check if teleform_user_id already exists
      const existingUser = await this.teleformUserRepository.findByTeleformId(data.teleform_user_id);
      if (existingUser) {
        throw new AppError(`Teleform user with ID ${data.teleform_user_id} already exists`, 409);
      }

      // Check if mobile number already exists
      // const existingMobile = await this.teleformUserRepository.findByMobileNumber(data.mobile_number);
      // if (existingMobile) {
      //   throw new AppError(`Mobile number ${data.mobile_number} is already registered`, 409);
      // }

      // Create the user
      const createData = { ...data, created_by: createdBy };
      const newUser = await this.teleformUserRepository.create(createData);

      this.logInfo('Teleform user created successfully', { 
        id: newUser.id,
        teleformUserId: newUser.teleform_user_id 
      });

      return newUser;
    } catch (error) {
      this.logError('Error creating teleform user', { error, data, createdBy });
      throw error;
    }
  }

  /**
   * Get teleform user by ID
   */
  async getTeleformUserById(id: number): Promise<ITeleformUser> {
    try {
      this.logInfo('Getting teleform user by ID', { id });

      const user = await this.teleformUserRepository.findById(id);
      if (!user) {
        throw new AppError('Teleform user not found', 404);
      }

      this.logInfo('Teleform user retrieved successfully', { 
        id: user.id,
        teleformUserId: user.teleform_user_id,
        name: user.name 
      });

      return user;
    } catch (error) {
      this.logError('Error getting teleform user by ID', { error, id });
      throw error;
    }
  }

  /**
   * Get teleform user by teleform_user_id
   */
  async getTeleformUserByTeleformId(teleformUserId: number): Promise<ITeleformUser> {
    try {
      this.logInfo('Getting teleform user by teleform_user_id', { teleformUserId });

      const user = await this.teleformUserRepository.findByTeleformId(teleformUserId);
      if (!user) {
        throw new AppError('Teleform user not found', 404);
      }

      this.logInfo('Teleform user retrieved by teleform_user_id', { 
        id: user.id,
        teleformUserId: user.teleform_user_id,
        name: user.name 
      });

      return user;
    } catch (error) {
      this.logError('Error getting teleform user by teleform_user_id', { error, teleformUserId });
      throw error;
    }
  }

  /**
   * Get teleform user by mobile number
   */
  async getTeleformUserByMobileNumber(mobileNumber: string): Promise<ITeleformUser> {
    try {
      this.logInfo('Getting teleform user by mobile number', { mobileNumber });

      const user = await this.teleformUserRepository.findByMobileNumber(mobileNumber);
      if (!user) {
        throw new AppError('Teleform user not found', 404);
      }

      this.logInfo('Teleform user retrieved by mobile number', { 
        id: user.id,
        teleformUserId: user.teleform_user_id,
        name: user.name,
        mobileNumber: user.mobile_number 
      });

      return user;
    } catch (error) {
      this.logError('Error getting teleform user by mobile number', { error, mobileNumber });
      throw error;
    }
  }

  /**
   * Get all teleform users with filters
   */
  async getAllTeleformUsers(filters?: ITeleformUserFilters, groupId?: number | null): Promise<ITeleformUser[]> {
    try {
      this.logInfo('Getting all teleform users', { filters, groupId });

      const users = await this.teleformUserRepository.findAll(filters, groupId);

      this.logInfo('Teleform users retrieved successfully', { 
        count: users.length,
        filters,
        groupId
      });

      return users;
    } catch (error) {
      this.logError('Error getting all teleform users', { error, filters, groupId });
      throw error;
    }
  }

  /**
   * Update teleform user
   */
  async updateTeleformUser(id: number, data: IUpdateTeleformUserData, updatedBy?: number): Promise<ITeleformUser> {
    try {
      this.logInfo('Updating teleform user', { id, data, updatedBy });

      // Check if user exists
      const existingUser = await this.teleformUserRepository.findById(id);
      if (!existingUser) {
        throw new AppError('Teleform user not found', 404);
      }

      // Check if mobile number is being updated and if it already exists
      if (data.mobile_number && data.mobile_number !== existingUser.mobile_number) {
        const existingMobile = await this.teleformUserRepository.findByMobileNumber(data.mobile_number);
        if (existingMobile && existingMobile.id !== id) {
          throw new AppError(`Mobile number ${data.mobile_number} is already registered`, 409);
        }
      }

      // Update the user
      const updateData = { ...data, updated_by: updatedBy };
      const updatedUser = await this.teleformUserRepository.update(id, updateData);

      this.logInfo('Teleform user updated successfully', { 
        id: updatedUser.id,
        teleformUserId: updatedUser.teleform_user_id,
        updatedFields: Object.keys(data) 
      });

      return updatedUser;
    } catch (error) {
      this.logError('Error updating teleform user', { error, id, data, updatedBy });
      throw error;
    }
  }

  /**
   * Delete teleform user
   */
  async deleteTeleformUser(id: number, deletedBy?: number): Promise<void> {
    try {
      this.logInfo('Deleting teleform user', { id, deletedBy });

      // Check if user exists
      const existingUser = await this.teleformUserRepository.findById(id);
      if (!existingUser) {
        throw new AppError('Teleform user not found', 404);
      }

      // Delete the user
      await this.teleformUserRepository.delete(id);

      this.logInfo('Teleform user deleted successfully', { 
        id,
        teleformUserId: existingUser.teleform_user_id,
        name: existingUser.name 
      });
    } catch (error) {
      this.logError('Error deleting teleform user', { error, id, deletedBy });
      throw error;
    }
  }

  /**
   * Verify teleform user by teleform_user_id or mobile_number
   */
  async verifyTeleformUser(verification: ITeleformUserVerification): Promise<ITeleformUser> {
    try {
      this.logInfo('Verifying teleform user', { verification });

      if (!verification.teleform_user_id && !verification.mobile_number) {
        throw new AppError('Either teleform_user_id or mobile_number must be provided for verification', 400);
      }

      const user = await this.teleformUserRepository.verify(verification);
      if (!user) {
        throw new AppError('Teleform user not found or inactive', 404);
      }

      this.logInfo('Teleform user verified successfully', { 
        id: user.id,
        teleformUserId: user.teleform_user_id,
        name: user.name,
        mobileNumber: user.mobile_number 
      });

      return user;
    } catch (error) {
      this.logError('Error verifying teleform user', { error, verification });
      throw error;
    }
  }

  /**
   * Count teleform users with filters
   */
  async countTeleformUsers(filters?: ITeleformUserFilters, groupId?: number | null): Promise<number> {
    try {
      this.logInfo('Counting teleform users', { filters, groupId });

      const count = await this.teleformUserRepository.count(filters, groupId);

      this.logInfo('Teleform users counted successfully', { count, filters, groupId });
      return count;
    } catch (error) {
      this.logError('Error counting teleform users', { error, filters, groupId });
      throw error;
    }
  }

  /**
   * Get all telecalling groups
   * Returns all groups from telecalling_group table with user counts
   */
  async getAllTelecallingGroups(): Promise<Array<{ id: number; telecalling_group_id: number; telecalling_group_name: string; user_count: number }>> {
    try {
      this.logInfo('Getting all telecalling groups');
      
      const groups = await this.teleformUserRepository.getAllTelecallingGroups();
      
      this.logInfo('Telecalling groups retrieved successfully', { count: groups.length });
      return groups;
    } catch (error) {
      this.logError('Error getting telecalling groups', { error });
      throw error;
    }
  }

  /**
   * Get all states
   * Returns all active states from master_state table
   */
  async getAllStates(): Promise<Array<{ id: number; state_name: string; status: number }>> {
    try {
      this.logInfo('Getting all states');
      
      const states = await this.teleformUserRepository.getAllStates();
      
      this.logInfo('States retrieved successfully', { count: states.length });
      return states;
    } catch (error) {
      this.logError('Error getting states', { error });
      throw error;
    }
  }
}
