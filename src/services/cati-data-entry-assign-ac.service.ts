import { logger } from '@/utils/logger';
import { CatiDataEntryAssignAcRepository } from '@/repositories/cati-data-entry-assign-ac.repository';
import {
  ICatiDataEntryAssignAcRequest,
  ICatiDataEntryAssignAcResult,
  ICatiDataEntryUnassignAcRequest,
  ICatiDataEntryUnassignAcResult
} from '@/interfaces/cati-data-entry-assign-ac.interfaces';

export class CatiDataEntryAssignAcService {
  private readonly repo: CatiDataEntryAssignAcRepository;

  constructor() {
    this.repo = new CatiDataEntryAssignAcRepository();
  }

  async assignAcToDataEntry(assignData: ICatiDataEntryAssignAcRequest): Promise<ICatiDataEntryAssignAcResult> {
    logger.debug('CatiDataEntryAssignAcService: assignAcToDataEntry', { assignData });
    // validate inputs
    if (!assignData.teleform_user_id || assignData.teleform_user_id <= 0) throw new Error('teleform_user_id is required');
    if (!assignData.ac_code || assignData.ac_code <= 0) throw new Error('ac_code is required');

    const result = await this.repo.assignAcToDataEntry(assignData);
    return result;
  }

  async unassignAcFromDataEntry(unassignData: ICatiDataEntryUnassignAcRequest): Promise<ICatiDataEntryUnassignAcResult> {
    logger.debug('CatiDataEntryAssignAcService: unassignAcFromDataEntry', { unassignData });
    if (!unassignData.teleform_user_id || unassignData.teleform_user_id <= 0) throw new Error('teleform_user_id is required');
    if (!unassignData.ac_code || unassignData.ac_code <= 0) throw new Error('ac_code is required');

    const result = await this.repo.unassignAcFromDataEntry(unassignData);
    return result;
  }
}
