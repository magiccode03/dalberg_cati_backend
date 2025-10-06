/**
 * Project Setting Service
 * Business logic for Project Setting operations
 */

import { logger } from '@/utils/logger';
import { IProjectSettingService, IProjectSettingRepository, IProjectSettingUpdate, IProjectSetting, IProjectSettingInstanceUpdate, IProjectSettingSampleUpdate, IProjectSettingDatesUpdate } from '@/interfaces/project-setting.interfaces';

export class ProjectSettingService implements IProjectSettingService {
  constructor(private projectSettingRepository: IProjectSettingRepository) {}

  /**
   * Get current project settings
   */
  async getProjectSetting(): Promise<IProjectSetting | null> {
    try {
      return await this.projectSettingRepository.getProjectSetting();
    } catch (error) {
      logger.error('Error in getProjectSetting service:', { error });
      throw error;
    }
  }

  /**
   * Update project settings
   */
  async updateProjectSetting(settings: IProjectSettingUpdate): Promise<boolean> {
    try {
      return await this.projectSettingRepository.updateProjectSetting(settings);
    } catch (error) {
      logger.error('Error in updateProjectSetting service:', { error, settings });
      throw error;
    }
  }

  /**
   * Update project setting instance fields
   */
  async updateProjectSettingInstance(settings: IProjectSettingInstanceUpdate): Promise<boolean> {
    try {
      return await this.projectSettingRepository.updateProjectSettingInstance(settings);
    } catch (error) {
      logger.error('Error in updateProjectSettingInstance service:', { error, settings });
      throw error;
    }
  }

  async updateProjectSettingSample(settings: IProjectSettingSampleUpdate): Promise<boolean> {
    try {
      return await this.projectSettingRepository.updateProjectSettingSample(settings);
    } catch (error) {
      logger.error('Error in updateProjectSettingSample service:', { error, settings });
      throw error;
    }
  }

  async updateProjectSettingDates(settings: IProjectSettingDatesUpdate): Promise<boolean> {
    try {
      return await this.projectSettingRepository.updateProjectSettingDates(settings);
    } catch (error) {
      logger.error('Error in updateProjectSettingDates service:', { error, settings });
      throw error;
    }
  }
}
