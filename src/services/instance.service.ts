import { InstanceRepository } from '@/repositories/instance.repository';
import { IInstanceResponse, IInstanceService } from '@/interfaces/instance.interfaces';
import { ValidationError, NotFoundError } from '@/utils/errors';
import { logger } from '@/utils/logger';

export class InstanceService implements IInstanceService {
  private instanceRepository: InstanceRepository;

  constructor() {
    this.instanceRepository = new InstanceRepository();
  }

  /**
   * Get instance by server_id
   */
  async getInstanceByServerId(serverId: number): Promise<IInstanceResponse> {
    logger.debug('Instance Service: Getting instance by server_id', { serverId });

    try {
      // Validate server ID
      if (!serverId || serverId <= 0) {
        throw new ValidationError('Invalid server ID provided');
      }

      const instance = await this.instanceRepository.getInstanceByServerId(serverId);

      if (!instance) {
        throw new NotFoundError(`Instance with server_id ${serverId} not found`);
      }

      logger.info('Instance Service: Instance retrieved successfully', {
        serverId,
        ac_code: instance.ac_code,
        form_name: instance.form_name
      });

      return {
        success: true,
        data: instance,
        message: 'Instance retrieved successfully'
      };
    } catch (error) {
      logger.error('Instance Service: Error getting instance', { serverId, error });
      throw error;
    }
  }
}

