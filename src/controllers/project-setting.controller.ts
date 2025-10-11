/**
 * Project Setting Controller
 * Handles HTTP requests for Project Setting API endpoints
 */

import { Request, Response } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { IProjectSettingService } from '@/interfaces/project-setting.interfaces';
import { ProjectSettingUpdateDto, ProjectSettingInstanceUpdateDto, ProjectSettingSampleUpdateDto, ProjectSettingDatesUpdateDto } from '@/dto/project-setting.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class ProjectSettingController {
  constructor(private projectSettingService: IProjectSettingService) {}

  /**
   * Get current project settings
   */
  getProjectSetting = asyncHandler(async (req: Request, res: Response) => {
    try {
      const settings = await this.projectSettingService.getProjectSetting();

      if (settings) {
        res.json({
          success: true,
          data: settings,
          message: 'Project settings retrieved successfully',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      } else {
        res.json({
          success: true,
          data: null,
          message: 'No project settings found',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

    } catch (error) {
      console.error('Error in getProjectSetting controller:', { error });
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Update project settings
   */
  updateProjectSetting = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Validate request body
      const updateDto = plainToClass(ProjectSettingUpdateDto, req.body);
      const validationErrors = await validate(updateDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const {
        form_id,
        project_name,
        pm_ids,
        audio_qc_form_id,
        audio_re_qc_form_id,
        voice_broadcast_announcement_id
      } = updateDto;

      // Update the project settings
      const success = await this.projectSettingService.updateProjectSetting({
        form_id,
        project_name,
        pm_ids,
        audio_qc_form_id,
        audio_re_qc_form_id,
        voice_broadcast_announcement_id
      });

      if (success) {
        res.json({
          success: true,
          data: {
            form_id,
            project_name,
            pm_ids,
            audio_qc_form_id,
            audio_re_qc_form_id,
            voice_broadcast_announcement_id,
            message: 'Project settings updated successfully'
          },
          message: 'Project settings updated successfully',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to update project settings',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

    } catch (error) {
      console.error('Error in updateProjectSetting controller:', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * Update project setting instance fields
   */
  updateProjectSettingInstance = asyncHandler(async (req: Request, res: Response) => {
    try {
      // Validate request body
      const updateDto = plainToClass(ProjectSettingInstanceUpdateDto, req.body);
      const validationErrors = await validate(updateDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const {
        instance_loi,
        instance_audio1,
        instance_audio2,
        instance_audio3,
        quality_check_type
      } = updateDto;

      // Update the project setting instance
      const success = await this.projectSettingService.updateProjectSettingInstance({
        instance_loi,
        instance_audio1,
        instance_audio2,
        instance_audio3,
        quality_check_type
      });

      if (success) {
        // Fetch the updated data from database
        const updatedSettings = await this.projectSettingService.getProjectSetting();
        
        res.json({
          success: true,
          data: updatedSettings,
          message: 'Project setting instance updated successfully',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to update project setting instance',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

    } catch (error) {
      console.error('Error in updateProjectSettingInstance controller:', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  updateProjectSettingSample = asyncHandler(async (req: Request, res: Response) => {
    try {
      const updateDto = plainToClass(ProjectSettingSampleUpdateDto, req.body);
      const validationErrors = await validate(updateDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const {
        total_sample,
        ac_sample,
        pollingstation_sample,
        enumerator_sample,
        female_quota,
        ps_cricle_radius
      } = updateDto;

      const success = await this.projectSettingService.updateProjectSettingSample({
        total_sample,
        ac_sample,
        pollingstation_sample,
        enumerator_sample,
        female_quota,
        ps_cricle_radius
      });

      if (success) {
        // Fetch the updated data from database
        const updatedSettings = await this.projectSettingService.getProjectSetting();

        res.json({
          success: true,
          data: updatedSettings,
          message: 'Project setting sample updated successfully',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to update project setting sample',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

    } catch (error) {
      console.error('Error in updateProjectSettingSample controller:', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  updateProjectSettingDates = asyncHandler(async (req: Request, res: Response) => {
    try {
      const updateDto = plainToClass(ProjectSettingDatesUpdateDto, req.body);
      const validationErrors = await validate(updateDto);

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors.map(err => ({
            field: err.property,
            errors: Object.values(err.constraints || {})
          })),
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const {
        survey_start_date,
        survey_end_date
      } = updateDto;

      const updateData: any = {};
      
      if (survey_start_date) {
        updateData.survey_start_date = new Date(survey_start_date);
      }
      
      if (survey_end_date) {
        updateData.survey_end_date = new Date(survey_end_date);
      }

      const success = await this.projectSettingService.updateProjectSettingDates(updateData);

      if (success) {
        // Fetch the updated data from database
        const updatedSettings = await this.projectSettingService.getProjectSetting();

        res.json({
          success: true,
          data: updatedSettings,
          message: 'Project setting dates updated successfully',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to update project setting dates',
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

    } catch (error) {
      console.error('Error in updateProjectSettingDates controller:', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });
}
