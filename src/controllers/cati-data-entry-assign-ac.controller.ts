import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { CatiDataEntryAssignAcService } from '@/services/cati-data-entry-assign-ac.service';
import { CatiDataEntryAssignAcDto, CatiDataEntryUnassignAcDto } from '@/dto/cati-data-entry-assign-ac.dto';
import { validate } from 'class-validator';
// No custom error types required here

const service = new CatiDataEntryAssignAcService();

export const assignAcToDataEntry = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Assigning AC to Data-Entry user', { userId: req.user?.id, body: req.body });
    const dto = new CatiDataEntryAssignAcDto();
    Object.assign(dto, req.body);
    const errors = await validate(dto);
    if (errors.length > 0) {
      const errorMessages = errors.map(err => Object.values(err.constraints || {}).join(', '));
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    const result = await service.assignAcToDataEntry({ teleform_user_id: dto.teleform_user_id, ac_code: dto.ac_code });
    if (!result.success) return ResponseHelper.badRequest(res, result.message);
    return ResponseHelper.success(res, result, 'Data-Entry interviews assigned successfully');
  } catch (error) {
    logger.error('Error assigning AC to Data-Entry user', { error, body: req.body });
    next(error);
  }
};

export const unassignDataEntryFromAc = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Unassigning Data-Entry user from AC', { userId: req.user?.id, body: req.body });
    const dto = new CatiDataEntryUnassignAcDto();
    Object.assign(dto, req.body);
    const errors = await validate(dto);
    if (errors.length > 0) {
      const errorMessages = errors.map(err => Object.values(err.constraints || {}).join(', '));
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    const result = await service.unassignAcFromDataEntry({ teleform_user_id: dto.teleform_user_id, ac_code: dto.ac_code });
    return ResponseHelper.success(res, result, 'Data-Entry interviews unassigned successfully');
  } catch (error) {
    logger.error('Error unassigning Data-Entry user from AC', { error, body: req.body });
    next(error);
  }
};
