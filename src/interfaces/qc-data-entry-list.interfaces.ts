/**
 * QC Data Entry List Interfaces
 * Based on the cati_survey_calling_interview table with data_entry_status = 0 filter
 * and data_entry_user matching teleform_user.teleform_user_id
 */

export interface IQcDataEntryListFilters {
  data_entry_user?: number;
  ac_code?: number;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export interface IQcDataEntryListItem {
  id: number;
  data_entry_user: number;
  ac_code: number;
  ac_name: string;
  phone: string;
  status: number;
  qc_status: number;
  qc_assign_date: string;
  updated_at: number;
  // Add other fields as needed from cati_survey_calling_interview table
}

export interface IQcDataEntryListPagination {
  current_page: number;
  total_pages: number;
  total_count: number;
  limit: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface IQcDataEntryListSummary {
  total_pending: number;
  by_data_entry_user: Array<{ data_entry_user: number; count: number }>;
  by_ac: Array<{ ac_code: number; ac_name: string; count: number }>;
}

export interface IQcDataEntryListData {
  interviews: IQcDataEntryListItem[];
  pagination: IQcDataEntryListPagination;
  summary: IQcDataEntryListSummary;
}

export interface IQcDataEntryListResponse {
  success: boolean;
  message: string;
  data: IQcDataEntryListData;
}

export interface IQcDataEntryListService {
  getQcDataEntryList(filters: IQcDataEntryListFilters): Promise<IQcDataEntryListResponse>;
}

export interface IQcDataEntryListRepository {
  getQcDataEntryList(filters: IQcDataEntryListFilters): Promise<{
    interviews: IQcDataEntryListItem[];
    totalCount: number;
    summary: IQcDataEntryListSummary;
  }>;
}
