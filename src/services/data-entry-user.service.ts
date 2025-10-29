import { DataEntryUserRepository } from '@/repositories/data-entry-user.repository';
import { logger } from '@/utils/logger';
import { AppError } from '@/utils/errors';
import {
  IDataEntryUser,
  ICreateDataEntryUserData,
  IUpdateDataEntryUserData,
  IDataEntryUserFilters,
  IDataEntryUserVerification,
  IDataEntryUserService
} from '@/interfaces/data-entry-user.interfaces';

export class DataEntryUserService implements IDataEntryUserService {
  private dataEntryUserRepository: DataEntryUserRepository;

  constructor() {
    this.dataEntryUserRepository = new DataEntryUserRepository();
  }

  private logInfo(method: string, message: string, data?: any): void {
    logger.info(`[DataEntryUserService.${method}] ${message}`, data);
  }

  private logError(message: string, data?: any): void {
    logger.error(`[DataEntryUserService] ${message}`, data);
  }

  /**
   * Create a new data entry user
   */
  async createDataEntryUser(data: ICreateDataEntryUserData, createdBy?: number): Promise<IDataEntryUser> {
    try {
      this.logInfo('createDataEntryUser', 'Creating data entry user', { data, createdBy });

      // Check if data entry user ID already exists
      const existingById = await this.dataEntryUserRepository.findByDataEntryId(data.data_entry_user_id);
      if (existingById) {
        throw new AppError('Data entry user ID already exists', 400);
      }

      // Check if mobile number already exists
      const existingByMobile = await this.dataEntryUserRepository.findByMobileNumber(data.mobile_number);
      if (existingByMobile) {
        throw new AppError('Mobile number already exists', 400);
      }

      // Add created_by to data
      const userData = { ...data, created_by: createdBy };

      const user = await this.dataEntryUserRepository.create(userData);

      this.logInfo('createDataEntryUser', 'Data entry user created successfully', { 
        id: user.id, 
        dataEntryUserId: user.data_entry_user_id,
        name: user.name 
      });

      return user;
    } catch (error) {
      this.logError('Error creating data entry user', { error, data });
      throw error;
    }
  }

  /**
   * Get data entry user by ID
   */
  async getDataEntryUserById(id: number): Promise<IDataEntryUser> {
    try {
      this.logInfo('getDataEntryUserById', 'Getting data entry user by ID', { id });

      const user = await this.dataEntryUserRepository.findById(id);
      if (!user) {
        throw new AppError('Data entry user not found', 404);
      }

      this.logInfo('getDataEntryUserById', 'Data entry user found by ID', { id, name: user.name });
      return user;
    } catch (error) {
      this.logError('Error getting data entry user by ID', { error, id });
      throw error;
    }
  }

  /**
   * Get data entry user by data entry user ID
   */
  async getDataEntryUserByDataEntryId(dataEntryUserId: number): Promise<IDataEntryUser> {
    try {
      this.logInfo('getDataEntryUserByDataEntryId', 'Getting data entry user by data entry user ID', { dataEntryUserId });

      const user = await this.dataEntryUserRepository.findByDataEntryId(dataEntryUserId);
      if (!user) {
        throw new AppError('Data entry user not found', 404);
      }

      this.logInfo('getDataEntryUserByDataEntryId', 'Data entry user found by data entry user ID', { dataEntryUserId, name: user.name });
      return user;
    } catch (error) {
      this.logError('Error getting data entry user by data entry user ID', { error, dataEntryUserId });
      throw error;
    }
  }

  /**
   * Get data entry user by mobile number
   */
  async getDataEntryUserByMobileNumber(mobileNumber: string): Promise<IDataEntryUser> {
    try {
      this.logInfo('getDataEntryUserByMobileNumber', 'Getting data entry user by mobile number', { mobileNumber });

      const user = await this.dataEntryUserRepository.findByMobileNumber(mobileNumber);
      if (!user) {
        throw new AppError('Data entry user not found', 404);
      }

      this.logInfo('getDataEntryUserByMobileNumber', 'Data entry user found by mobile number', { mobileNumber, name: user.name });
      return user;
    } catch (error) {
      this.logError('Error getting data entry user by mobile number', { error, mobileNumber });
      throw error;
    }
  }

  /**
   * Get all data entry users with filters
   */
  async getAllDataEntryUsers(filters?: IDataEntryUserFilters): Promise<IDataEntryUser[]> {
    try {
      this.logInfo('getAllDataEntryUsers', 'Getting all data entry users', { filters });

      const users = await this.dataEntryUserRepository.findAll(filters);

      this.logInfo('getAllDataEntryUsers', 'Data entry users retrieved successfully', { count: users.length, filters });
      return users;
    } catch (error) {
      this.logError('Error getting all data entry users', { error, filters });
      throw error;
    }
  }

  /**
   * Update data entry user
   */
  async updateDataEntryUser(id: number, data: IUpdateDataEntryUserData, updatedBy?: number): Promise<IDataEntryUser> {
    try {
      this.logInfo('updateDataEntryUser', 'Updating data entry user', { id, data, updatedBy });

      // Check if user exists
      const existingUser = await this.dataEntryUserRepository.findById(id);
      if (!existingUser) {
        throw new AppError('Data entry user not found', 404);
      }

      // Check if new data entry user ID already exists (if being updated)
      if (data.data_entry_user_id && data.data_entry_user_id !== existingUser.data_entry_user_id) {
        const existingById = await this.dataEntryUserRepository.findByDataEntryId(data.data_entry_user_id);
        if (existingById) {
          throw new AppError('Data entry user ID already exists', 400);
        }
      }

      // Check if new mobile number already exists (if being updated)
      if (data.mobile_number && data.mobile_number !== existingUser.mobile_number) {
        const existingByMobile = await this.dataEntryUserRepository.findByMobileNumber(data.mobile_number);
        if (existingByMobile) {
          throw new AppError('Mobile number already exists', 400);
        }
      }

      // Add updated_by to data
      const updateData = { ...data, updated_by: updatedBy };

      const user = await this.dataEntryUserRepository.update(id, updateData);

      this.logInfo('updateDataEntryUser', 'Data entry user updated successfully', { 
        id, 
        updatedFields: Object.keys(data) 
      });

      return user;
    } catch (error) {
      this.logError('Error updating data entry user', { error, id, data });
      throw error;
    }
  }

  /**
   * Delete data entry user
   */
  async deleteDataEntryUser(id: number, deletedBy?: number): Promise<void> {
    try {
      this.logInfo('deleteDataEntryUser', 'Deleting data entry user', { id, deletedBy });

      // Check if user exists
      const existingUser = await this.dataEntryUserRepository.findById(id);
      if (!existingUser) {
        throw new AppError('Data entry user not found', 404);
      }

      await this.dataEntryUserRepository.delete(id);

      this.logInfo('deleteDataEntryUser', 'Data entry user deleted successfully', { id });
    } catch (error) {
      this.logError('Error deleting data entry user', { error, id });
      throw error;
    }
  }

  /**
   * Verify data entry user by data_entry_user_id or mobile_number
   */
  async verifyDataEntryUser(verification: IDataEntryUserVerification): Promise<IDataEntryUser> {
    try {
      this.logInfo('verifyDataEntryUser', 'Verifying data entry user', { verification });

      if (!verification.data_entry_user_id && !verification.mobile_number) {
        throw new AppError('Either data_entry_user_id or mobile_number must be provided for verification', 400);
      }

      const user = await this.dataEntryUserRepository.verify(verification);
      if (!user) {
        throw new AppError('Data entry user not found or inactive', 404);
      }

      this.logInfo('verifyDataEntryUser', 'Data entry user verified successfully', { 
        id: user.id, 
        dataEntryUserId: user.data_entry_user_id,
        name: user.name 
      });

      return user;
    } catch (error) {
      this.logError('Error verifying data entry user', { error, verification });
      throw error;
    }
  }

  /**
   * Count data entry users with filters
   */
  async countDataEntryUsers(filters?: IDataEntryUserFilters): Promise<number> {
    try {
      this.logInfo('countDataEntryUsers', 'Counting data entry users', { filters });

      const count = await this.dataEntryUserRepository.count(filters);

      this.logInfo('countDataEntryUsers', 'Data entry users counted successfully', { count, filters });
      return count;
    } catch (error) {
      this.logError('Error counting data entry users', { error, filters });
      throw error;
    }
  }
}
