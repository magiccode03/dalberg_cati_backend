/**
 * Master AC Caste Interfaces
 * Complete interface definitions for Master AC Caste management
 */

export interface IMasterACCaste {
  id: number;
  ac_code: number;
  caste_name: string;
  absoulte_caste: string;
  caste: string;
  rank: number;
  caste_code: string;
  castecode: string;
  minsample: number;
}

export interface IMasterACCasteSearch {
  id?: number;
  ac_code?: number;
  caste_name?: string;
  absoulte_caste?: string;
  caste?: string;
  rank?: number;
  caste_code?: string;
  castecode?: string;
  minsample?: number;
  page?: number;
  limit?: number;
}

export interface IMasterACCasteFilter {
  ac_codes: Array<{ac_code: number, ac_name: string}>;
  caste_names: string[];
  caste_codes: string[];
  ranks: number[];
}

export interface IMasterACCasteList {
  castes: IMasterACCaste[];
  total_count: number;
  current_page: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface IMasterACCasteRepository {
  getMasterACCasteList(searchParams: IMasterACCasteSearch): Promise<IMasterACCasteList>;
  getMasterACCasteById(id: number): Promise<IMasterACCaste | null>;
  getMasterACCasteFilters(): Promise<IMasterACCasteFilter>;
  getMasterACCasteByACCode(ac_code: number): Promise<IMasterACCaste[]>;
  getMasterACCasteByCasteName(caste_name: string): Promise<IMasterACCaste[]>;
  getMasterACCasteByCasteCode(caste_code: string): Promise<IMasterACCaste[]>;
  getMasterACCasteSearch(searchParams: { ac_code?: number, caste_name?: string, caste_code?: string, page: number, limit: number }): Promise<IMasterACCasteList>;
  updateMasterACCaste(id: number, updateData: any): Promise<boolean>;
}

export interface IMasterACCasteService {
  getMasterACCasteList(searchParams: IMasterACCasteSearch): Promise<IMasterACCasteList>;
  getMasterACCasteById(id: number): Promise<IMasterACCaste | null>;
  getMasterACCasteFilters(): Promise<IMasterACCasteFilter>;
  getMasterACCasteByACCode(ac_code: number): Promise<IMasterACCaste[]>;
  getMasterACCasteByCasteName(caste_name: string): Promise<IMasterACCaste[]>;
  getMasterACCasteByCasteCode(caste_code: string): Promise<IMasterACCaste[]>;
  getMasterACCasteSearch(searchParams: { ac_code?: number, caste_name?: string, caste_code?: string, page: number, limit: number }): Promise<IMasterACCasteList>;
  updateMasterACCaste(id: number, updateData: any): Promise<boolean>;
}
