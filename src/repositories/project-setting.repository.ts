/**
 * Project Setting Repository
 * Database operations for Project Setting API
 */

import { executeAnalyticsUpdate, executeAnalyticsQueryOne } from '@/database/analytics';
import { logger } from '@/utils/logger';
import { IProjectSettingRepository, IProjectSettingUpdate, IProjectSetting, IProjectSettingInstanceUpdate, IProjectSettingSampleUpdate, IProjectSettingDatesUpdate } from '@/interfaces/project-setting.interfaces';

export class ProjectSettingRepository implements IProjectSettingRepository {

  /**
   * Get current project settings from survey_setting table
   */
  async getProjectSetting(): Promise<IProjectSetting | null> {
    try {
      const query = `
        SELECT 
          id,
          form_id,
          project_name,
          pm_ids,
          audio_qc_form_id,
          audio_re_qc_form_id,
          voice_broadcast_announcement_id,
          instance_loi,
          instance_audio1,
          instance_audio2,
          instance_audio3,
          quality_check_type,
          total_sample,
          ac_sample,
          pollingstation_sample,
          enumerator_sample,
          female_quota,
          ps_cricle_radius,
          survey_start_date,
          survey_end_date,
          qc_theme,
          client_theme,
          pmt_theme,
          quality_theme
        FROM survey_setting 
        WHERE id = 1
      `;

      const result = await executeAnalyticsQueryOne<IProjectSetting>(query, []);
      return result;

    } catch (error) {
      logger.error('Error fetching project settings:', { error });
      throw error;
    }
  }

  /**
   * Update project settings in survey_setting table
   */
  async updateProjectSetting(settings: IProjectSettingUpdate): Promise<boolean> {
    try {
      const {
        form_id,
        project_name,
        pm_ids,
        audio_qc_form_id,
        audio_re_qc_form_id,
        voice_broadcast_announcement_id
      } = settings;

      // Update query for survey_setting table
      const updateQuery = `
        UPDATE survey_setting 
        SET 
          form_id = ?,
          project_name = ?,
          pm_ids = ?,
          audio_qc_form_id = ?,
          audio_re_qc_form_id = ?,
          voice_broadcast_announcement_id = ?
        WHERE id = 1
      `;

      const result = await executeAnalyticsUpdate(updateQuery, [
        form_id,
        project_name,
        pm_ids,
        audio_qc_form_id,
        audio_re_qc_form_id,
        voice_broadcast_announcement_id
      ]);

      // Check if the update was successful
      const affectedRows = result.affectedRows;

      if (affectedRows === 0) {
        // If no rows were affected, try to insert a new record
        const insertQuery = `
          INSERT INTO survey_setting (
            form_id,
            project_name,
            pm_ids,
            audio_qc_form_id,
            audio_re_qc_form_id,
            voice_broadcast_announcement_id
          ) VALUES (?, ?, ?, ?, ?, ?)
        `;

        const insertResult = await executeAnalyticsUpdate(insertQuery, [
          form_id,
          project_name,
          pm_ids,
          audio_qc_form_id,
          audio_re_qc_form_id,
          voice_broadcast_announcement_id
        ]);

        if (insertResult.affectedRows === 0) {
          throw new Error('Failed to update or insert project settings');
        }
      }

      logger.info('Project settings updated successfully', { settings });
      return true;

    } catch (error) {
      logger.error('Error updating project settings:', { error, settings });
      throw error;
    }
  }

  /**
   * Update project setting instance fields in survey_setting table
   */
  async updateProjectSettingInstance(settings: IProjectSettingInstanceUpdate): Promise<boolean> {
    try {
      const {
        instance_loi,
        instance_audio1,
        instance_audio2,
        instance_audio3,
        quality_check_type
      } = settings;

      // Update query for instance fields in survey_setting table
      const updateQuery = `
        UPDATE survey_setting 
        SET 
          instance_loi = ?,
          instance_audio1 = ?,
          instance_audio2 = ?,
          instance_audio3 = ?,
          quality_check_type = ?
        WHERE id = 1
      `;

      const result = await executeAnalyticsUpdate(updateQuery, [
        instance_loi,
        instance_audio1,
        instance_audio2,
        instance_audio3,
        quality_check_type
      ]);

      // Check if the update was successful
      const affectedRows = result.affectedRows;

      if (affectedRows === 0) {
        // If no rows were affected, try to insert a new record
        const insertQuery = `
          INSERT INTO survey_setting (
            instance_loi,
            instance_audio1,
            instance_audio2,
            instance_audio3,
            quality_check_type
          ) VALUES (?, ?, ?, ?, ?)
        `;

        const insertResult = await executeAnalyticsUpdate(insertQuery, [
          instance_loi,
          instance_audio1,
          instance_audio2,
          instance_audio3,
          quality_check_type
        ]);

        if (insertResult.affectedRows === 0) {
          throw new Error('Failed to update or insert project setting instance');
        }
      }

      logger.info('Project setting instance updated successfully', { settings });
      return true;

    } catch (error) {
      logger.error('Error updating project setting instance:', { error, settings });
      throw error;
    }
  }

  /**
   * Update project setting sample fields
   */
  async updateProjectSettingSample(settings: IProjectSettingSampleUpdate): Promise<boolean> {
    try {
      const {
        total_sample,
        ac_sample,
        pollingstation_sample,
        enumerator_sample,
        female_quota,
        ps_cricle_radius
      } = settings;

      const updateQuery = `
        UPDATE survey_setting 
        SET 
          total_sample = ?,
          ac_sample = ?,
          pollingstation_sample = ?,
          enumerator_sample = ?,
          female_quota = ?,
          ps_cricle_radius = ?
        WHERE id = 1
      `;

      const result = await executeAnalyticsUpdate(updateQuery, [
        total_sample,
        ac_sample,
        pollingstation_sample,
        enumerator_sample,
        female_quota,
        ps_cricle_radius
      ]);

      const affectedRows = result.affectedRows;

      if (affectedRows === 0) {
        const insertQuery = `
          INSERT INTO survey_setting (
            total_sample,
            ac_sample,
            pollingstation_sample,
            enumerator_sample,
            female_quota,
            ps_cricle_radius
          ) VALUES (?, ?, ?, ?, ?, ?)
        `;

        const insertResult = await executeAnalyticsUpdate(insertQuery, [
          total_sample,
          ac_sample,
          pollingstation_sample,
          enumerator_sample,
          female_quota,
          ps_cricle_radius
        ]);

        if (insertResult.affectedRows === 0) {
          throw new Error('Failed to update or insert project setting sample');
        }
      }

      logger.info('Project setting sample updated successfully', { settings });
      return true;

    } catch (error) {
      logger.error('Error updating project setting sample:', { error, settings });
      throw error;
    }
  }

  /**
   * Update project setting dates fields
   */
  async updateProjectSettingDates(settings: IProjectSettingDatesUpdate): Promise<boolean> {
    try {
      const {
        survey_start_date,
        survey_end_date
      } = settings;

      // Build dynamic update query based on provided fields
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (survey_start_date !== undefined) {
        updateFields.push('survey_start_date = ?');
        updateValues.push(survey_start_date);
      }

      if (survey_end_date !== undefined) {
        updateFields.push('survey_end_date = ?');
        updateValues.push(survey_end_date);
      }

      if (updateFields.length === 0) {
        logger.warn('No date fields provided for update');
        return true;
      }

      const updateQuery = `
        UPDATE survey_setting 
        SET ${updateFields.join(', ')}
        WHERE id = 1
      `;

      const result = await executeAnalyticsUpdate(updateQuery, updateValues);

      const affectedRows = result.affectedRows;

      if (affectedRows === 0) {
        // If no existing record, create one with only the provided fields
        const insertFields: string[] = [];
        const insertValues: any[] = [];
        const insertPlaceholders: string[] = [];

        if (survey_start_date !== undefined) {
          insertFields.push('survey_start_date');
          insertValues.push(survey_start_date);
          insertPlaceholders.push('?');
        }

        if (survey_end_date !== undefined) {
          insertFields.push('survey_end_date');
          insertValues.push(survey_end_date);
          insertPlaceholders.push('?');
        }

        if (insertFields.length > 0) {
          const insertQuery = `
            INSERT INTO survey_setting (
              ${insertFields.join(', ')}
            ) VALUES (${insertPlaceholders.join(', ')})
          `;

          const insertResult = await executeAnalyticsUpdate(insertQuery, insertValues);

          if (insertResult.affectedRows === 0) {
            throw new Error('Failed to update or insert project setting dates');
          }
        }
      }

      logger.info('Project setting dates updated successfully', { settings });
      return true;

    } catch (error) {
      logger.error('Error updating project setting dates:', { error, settings });
      throw error;
    }
  }
}
