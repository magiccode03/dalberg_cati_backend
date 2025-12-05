import { Request, Response } from 'express';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { CatiTeamsService } from '@/services/cati/teams.service';
import { ICatiTeamsService, ICreateCatiTeam, IUpdateCatiTeam } from '@/interfaces/cati-teams.interface';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCatiTeamDto, UpdateCatiTeamDto, CatiTeamListQueryDto } from '@/dto/cati-teams.dto';
import { logger } from '@/utils/logger';

export class CatiTeamsController {
  private service: ICatiTeamsService;

  constructor() {
    this.service = new CatiTeamsService();
  }

  listTeams = async (req: Request, res: Response) => {
    try {
      const dto = plainToInstance(CatiTeamListQueryDto, req.query);
      const errors = await validate(dto as any);
      if (errors.length > 0) {
        return ResponseHelper.validationError(res, 'Validation failed', errors);
      }

      const page = (dto as any).page || 1;
      const limit = (dto as any).limit || 50;
      const search = (dto as any).search;

      const result = await this.service.list(search, page, limit);
      return ResponseHelper.success(res, result, MessageHelper.getGeneralSuccess('DATA_RETRIEVED'));
    } catch (error: any) {
      logger.error('Error listing CATI teams', { error });
      return ResponseHelper.internalError(res, error.message);
    }
  };

  getTeam = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const parsed = parseInt(id as string, 10);
      if (isNaN(parsed)) return ResponseHelper.badRequest(res, 'Invalid id');

      const team = await this.service.getById(parsed);
      return ResponseHelper.success(res, team, MessageHelper.getGeneralSuccess('DATA_RETRIEVED'));
    } catch (error: any) {
      logger.error('Error getting CATI team', { error });
      return ResponseHelper.internalError(res, error.message);
    }
  };

  createTeam = async (req: Request, res: Response) => {
    try {
      const dto = plainToInstance(CreateCatiTeamDto, req.body);
      const errors = await validate(dto as any);
      if (errors.length > 0) {
        return ResponseHelper.validationError(res, 'Validation failed', errors);
      }

      const createdBy = (req as any).user?.id || 0;
      const payload: ICreateCatiTeam = {
        name: dto.name,
        username: dto.username,
        password: dto.password,
        role_id: dto.role_id,
        group: dto.group,
        is_active: dto.is_active,
      };
      const created = await this.service.create(payload, createdBy);

      return ResponseHelper.created(res, created, MessageHelper.getGeneralSuccess('OPERATION_COMPLETED'));
    } catch (error: any) {
      logger.error('Error creating CATI team', { error });
      // handle unique username
      if (error.message && error.message.includes('exists')) {
        return ResponseHelper.conflict(res, error.message);
      }
      return ResponseHelper.internalError(res, error.message);
    }
  };

  updateTeam = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const parsed = parseInt(id as string, 10);
      if (isNaN(parsed)) return ResponseHelper.badRequest(res, 'Invalid id');

      const dto = plainToInstance(UpdateCatiTeamDto, req.body);
      const errors = await validate(dto as any);
      if (errors.length > 0) {
        return ResponseHelper.validationError(res, 'Validation failed', errors);
      }

      const payload: Partial<IUpdateCatiTeam> = {
        name: dto.name,
        username: dto.username,
        password: dto.password,
        role_id: dto.role_id,
        group: dto.group,
        is_active: dto.is_active,
      };
      const updated = await this.service.update(parsed, payload);
      return ResponseHelper.success(res, updated, MessageHelper.getGeneralSuccess('OPERATION_COMPLETED'));
    } catch (error: any) {
      logger.error('Error updating CATI team', { error });
      return ResponseHelper.internalError(res, error.message);
    }
  };
}

export default new CatiTeamsController();
