import { Request, Response } from 'express';
import { InstanceService } from '@/services/instance.service';
import { ResponseHelper } from '@/utils/response';
import { ValidationError, NotFoundError } from '@/utils/errors';
import { logger } from '@/utils/logger';

export class InstanceController {
  private instanceService: InstanceService;

  constructor() {
    this.instanceService = new InstanceService();
  }

  /**
   * Get instance by server_id
   */
  getInstanceByServerId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { server_id } = req.params;
      const parsedServerId = parseInt(server_id, 10);

      if (isNaN(parsedServerId) || parsedServerId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid server ID provided');
      }

      logger.info('Instance Controller: Fetching instance', {
        server_id: parsedServerId
      });

      const result = await this.instanceService.getInstanceByServerId(parsedServerId);

      logger.info('Instance Controller: Instance retrieved successfully', {
        server_id: parsedServerId,
        ac_code: result.data?.ac_code,
        form_name: result.data?.form_name
      });

      ResponseHelper.success(res, result.data, result.message);
    } catch (error) {
      logger.error('Instance Controller: Error fetching instance', {
        error,
        server_id: req.params.server_id
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      if (error instanceof NotFoundError) {
        return ResponseHelper.notFound(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };

  /**
   * Update instance by server_id
   */
  updateInstanceByServerId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { server_id } = req.params;
      const parsedServerId = parseInt(server_id, 10);

      if (isNaN(parsedServerId) || parsedServerId <= 0) {
        return ResponseHelper.badRequest(res, 'Invalid server ID provided');
      }

      logger.info('Instance Controller: Updating instance', {
        server_id: parsedServerId,
        fields: Object.keys(req.body || {})
      });

      if (!req.body || Object.keys(req.body).length === 0) {
        return ResponseHelper.badRequest(res, 'At least one field must be provided to update');
      }

      const result = await this.instanceService.updateInstanceByServerId(parsedServerId, req.body);

      ResponseHelper.success(res, result.data, result.message);
    } catch (error) {
      logger.error('Instance Controller: Error updating instance', {
        error,
        server_id: req.params.server_id
      });

      if (error instanceof ValidationError) {
        return ResponseHelper.badRequest(res, error.message);
      }

      if (error instanceof NotFoundError) {
        return ResponseHelper.notFound(res, error.message);
      }

      ResponseHelper.error(res, error);
    }
  };
}

