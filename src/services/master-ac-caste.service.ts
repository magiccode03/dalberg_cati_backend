/**
 * Master AC Caste Service
 * Business logic for Master AC Caste management
 */

import { IMasterACCasteService, IMasterACCasteRepository, IMasterACCasteList, IMasterACCaste, IMasterACCasteFilter, IMasterACCasteSearch } from '@/interfaces/master-ac-caste.interfaces';

export class MasterACCasteService implements IMasterACCasteService {
  constructor(private masterACCasteRepository: IMasterACCasteRepository) {}

  async getMasterACCasteList(searchParams: IMasterACCasteSearch): Promise<IMasterACCasteList> {
    return await this.masterACCasteRepository.getMasterACCasteList(searchParams);
  }

  async getMasterACCasteById(id: number): Promise<IMasterACCaste | null> {
    return await this.masterACCasteRepository.getMasterACCasteById(id);
  }

  async getMasterACCasteFilters(): Promise<IMasterACCasteFilter> {
    return await this.masterACCasteRepository.getMasterACCasteFilters();
  }

  async getMasterACCasteByACCode(ac_code: number): Promise<IMasterACCaste[]> {
    return await this.masterACCasteRepository.getMasterACCasteByACCode(ac_code);
  }

  async getMasterACCasteByCasteName(caste_name: string): Promise<IMasterACCaste[]> {
    return await this.masterACCasteRepository.getMasterACCasteByCasteName(caste_name);
  }

  async getMasterACCasteByCasteCode(caste_code: string): Promise<IMasterACCaste[]> {
    return await this.masterACCasteRepository.getMasterACCasteByCasteCode(caste_code);
  }

  async getMasterACCasteSearch(searchParams: { ac_code?: number, caste_name?: string, caste_code?: string, page: number, limit: number }): Promise<IMasterACCasteList> {
    return await this.masterACCasteRepository.getMasterACCasteSearch(searchParams);
  }

  /**
   * Update Master AC Caste data
   */
  async updateMasterACCaste(id: number, updateData: any): Promise<boolean> {
    return await this.masterACCasteRepository.updateMasterACCaste(id, updateData);
  }
}
