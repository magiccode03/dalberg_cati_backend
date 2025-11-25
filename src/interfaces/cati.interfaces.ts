/**
 * CATI AC Detail Interface
 * Represents the structure of AC (Assembly Constituency) data from CATI database
 */
export interface ICatiAcDetail {
  /** Zone code custom */
  zone_code_custom: number | null;
  
  /** Zone name custom */
  zone_name_custom: string | null;
  
  /** Zone code */
  zone_code: number | null;
  
  /** Zone name */
  zone_name: string | null;
  
  /** District code */
  district_code: number | null;
  
  /** District name */
  district_name: string | null;
  
  /** Parliamentary Constituency code */
  pc_code: number | null;
  
  /** Parliamentary Constituency name */
  pc_name: string | null;
  
  /** Assembly Constituency code */
  ac_code: number;
  
  /** Assembly Constituency name */
  ac_name: string | null;
  
  /** MLA name */
  mla_name: string | null;
  
  /** Electorate */
  electorate: number | null;
  
  /** Winner 2014 */
  winner_2014: string | null;
  
  /** TDP 2014 vote percentage */
  tdp_2014: number | null;
  
  /** BJP 2014 vote percentage */
  bjp_2014: number | null;
  
  /** YSRCP 2014 vote percentage */
  ysrcp_2014: number | null;
  
  /** INC 2014 vote percentage */
  inc_2014: number | null;
  
  /** JSP 2014 vote percentage */
  jsp_2014: number | null;
  
  /** Others 2014 vote percentage */
  others_2014: number | null;
  
  /** NOTA 2014 vote percentage */
  nota_2014: number | null;
  
  /** Total count */
  total_count: number | null;
  
  /** Winner 2019 AE */
  winner_2019_ae: string | null;
  
  /** TDP margin 2019 AE */
  tdp_margin_2019_ae: number | null;
  
  /** TDP 2019 AE vote percentage */
  tdp_2019_ae: number | null;
  
  /** YSRCP 2019 AE vote percentage */
  ysrcp_2019_ae: number | null;
  
  /** INC 2019 AE vote percentage */
  inc_2019_ae: number | null;
  
  /** JSP 2019 AE vote percentage */
  jsp_2019_ae: number | null;
  
  /** BJP 2019 AE vote percentage */
  bjp_2019_ae: number | null;
  
  /** Others 2019 AE vote percentage */
  others_2019_ae: number | null;
  
  /** NOTA 2019 AE vote percentage */
  nota_2019_ae: number | null;
  
  /** Agency ID */
  agency_id: number | null;
  
  /** Calling data */
  calling_data: number | null;
  
  /** Total data */
  total_data: number | null;
  
  /** Assigned data */
  assigned_data: number | null;
  
  /** Pending data */
  pending_data: number | null;
  
  /** Complete data */
  complete_data: number | null;
  /** Data entry total data (computed) */
  data_entry_total_data?: number | null;
  /** Data entry assigned data (computed) */
  data_entry_assigned_data?: number | null;
  /** Data entry complete data (computed) */
  data_entry_complete_data?: number | null;
  
  /** Call status 1 */
  call_status1: number | null;
  
  /** Call status 2 */
  call_status2: number | null;
  
  /** Call status 3 */
  call_status3: number | null;
  
  /** Call status 4 */
  call_status4: number | null;
  
  /** Data Maharashtra 1 */
  data_maharastra1: number | null;
  
  /** Data Maharashtra 2 */
  data_maharastra2: number | null;
  
  /** Reject call */
  reject_call: number | null;
  
  /** Incomplete call */
  incomplete_call: number | null;
  
  /** Success interview */
  success_interview: number | null;
  
  /** Success interview below 18 */
  success_interview_below_18: number | null;
  
  /** Data in file */
  data_in_file: number | null;
  
  /** Data available */
  data_available: number | null;
  
  /** Date of election */
  date_of_election: Date | null;
  
  /** Last date of CATI */
  last_date_of_cati: Date | null;
  
  /** TDP margin weight */
  tdp_margin_weight: number | null;
  
  /** TDP margin non-weight */
  tdp_margin_nonweight: number | null;
  
  /** TDP margin weight 2019 */
  tdp_margin_weight_2019: number | null;
  
  /** TDP margin non-weight 2019 */
  tdp_margin_nonweight_2019: number | null;
  
  /** Pending for assign count from caller_master_data where status=0 */
  pending_for_assign: number;
}

/**
 * CATI AC Detail Query Parameters Interface
 * For filtering and searching AC details
 */
export interface ICatiAcDetailFilters {
  /** Filter by zone code custom */
  zone_code_custom?: number;
  
  /** Filter by zone name custom (partial match) */
  zone_name_custom?: string;
  
  /** Filter by zone code */
  zone_code?: number;
  
  /** Filter by zone name (partial match) */
  zone_name?: string;
  
  /** Filter by district code */
  district_code?: number;
  
  /** Filter by district name (partial match) */
  district_name?: string;
  
  /** Filter by PC code */
  pc_code?: number;
  
  /** Filter by PC name (partial match) */
  pc_name?: string;
  
  /** Filter by AC code */
  ac_code?: number;
  
  /** Filter by AC name (partial match) */
  ac_name?: string;
  
  /** Filter by MLA name (partial match) */
  mla_name?: string;
  
  /** Filter by winner 2014 */
  winner_2014?: string;
  
  /** Filter by winner 2019 AE */
  winner_2019_ae?: string;
  
  /** Filter by agency ID */
  agency_id?: number;
  
  /** Minimum electorate */
  min_electorate?: number;
  
  /** Maximum electorate */
  max_electorate?: number;
  
  /** Minimum total data */
  min_total_data?: number;
  
  /** Maximum total data */
  max_total_data?: number;
  
  /** Minimum complete data */
  min_complete_data?: number;
  
  /** Maximum complete data */
  max_complete_data?: number;
  
  /** Minimum success interview */
  min_success_interview?: number;
  
  /** Maximum success interview */
  max_success_interview?: number;
}

/**
 * CATI AC Detail Response Interface
 * Standardized response format for API endpoints
 */
export interface ICatiAcDetailResponse {
  /** Success status */
  success: boolean;
  
  /** Response data */
  data: ICatiAcDetail | ICatiAcDetail[] | null;
  
  /** Response message */
  message: string;
  
  /** Total count for paginated results */
  total?: number;
  
  /** Current page for paginated results */
  page?: number;
  
  /** Items per page for paginated results */
  limit?: number;
  
  /** Total pages for paginated results */
  totalPages?: number;
  
  /** Response timestamp */
  timestamp: string;
}

/**
 * CATI AC Detail Pagination Interface
 */
export interface ICatiAcDetailPagination {
  /** Current page number (1-based) */
  page: number;
  
  /** Number of items per page */
  limit: number;
  
  /** Offset for database queries */
  offset: number;
}

/**
 * CATI AC Detail Sort Options Interface
 */
export interface ICatiAcDetailSort {
  /** Field to sort by */
  field: keyof ICatiAcDetail;
  
  /** Sort direction */
  direction: 'ASC' | 'DESC';
}

/**
 * CATI AC Detail Search Parameters Interface
 * Combines filters, pagination, and sorting
 */
export interface ICatiAcDetailSearchParams {
  /** Search filters */
  filters?: ICatiAcDetailFilters;
  
  /** Pagination parameters */
  pagination?: ICatiAcDetailPagination;
  
  /** Sort parameters */
  sort?: ICatiAcDetailSort;
}

/**
 * CATI AC Detail Summary Interface
 * For dashboard and summary views
 */
export interface ICatiAcDetailSummary {
  /** Total number of ACs */
  total_ac: number;
  
  /** Total electorate across all ACs */
  total_electorate: number;
  
  /** Total data across all ACs */
  total_data: number;
  
  /** Total complete data across all ACs */
  total_complete_data: number;
  
  /** Total success interviews across all ACs */
  total_success_interview: number;
  
  /** ACs by winner 2014 */
  ac_by_winner_2014: {
    [key: string]: number;
  };
  
  /** ACs by winner 2019 AE */
  ac_by_winner_2019_ae: {
    [key: string]: number;
  };
  
  /** ACs by agency ID */
  ac_by_agency: {
    [key: string]: number;
  };
  
  /** Top ACs by electorate */
  top_ac_by_electorate: Array<{
    ac_code: number;
    ac_name: string | null;
    electorate: number | null;
  }>;
  
  /** Top ACs by success interview */
  top_ac_by_success_interview: Array<{
    ac_code: number;
    ac_name: string | null;
    success_interview: number | null;
  }>;
}

/**
 * Telecaller Wise Data Interface
 * Performance metrics aggregated by telecaller with call reports integration
 */
export interface ITelecallerWiseData {
  /** Telecaller ID from teleform_user table */
  telecaller_id: number;
  
  /** Caller name from teleform_user.name */
  caller_name: string;
  
  /** Number of dials - count of status > 0 */
  number_of_dials: number;
  
  /** IVR Duration in HH:MM:SS format - sum of call_reports.ivr_duration */
  ivr_duration: string;
  
  /** Talk Duration in HH:MM:SS format - sum of call_reports.talk_duration */
  talk_duration: string;
  
  /** Caller did not pick - count of call_ring_status = 2 */
  caller_did_not_pick: number;
  
  /** Number does not exist - count of call_not_ring = 3 */
  number_does_not_exist: number;
  
  /** Respondent picked the call - count of call_not_status = 1 */
  respondent_picked_call: number;
  
  /** Picked and refused - count of call_not_status = 1 */
  picked_and_refused: number;
  
  /** Number exhausted - count of status > 0 */
  number_exhausted: number;
  
  /** Successful interviews - count of final_submit = 1 */
  successful_interviews: number;
  
  /** Rejected interviews - count where call_reports.talk_duration < 180 */
  rejected_interviews: number;
  
  /** Incomplete interviews - count of final_submit > 2 */
  incomplete_interviews: number;
  
  /** Number: Picked the call - count of call_ring_status = 1 */
  number_picked_the_call: number;
  
  /** Number: Does not working - count of number_status = 2 */
  number_does_not_working: number;
}

/**
 * Telecaller Wise Data Query Filters
 */
export interface ITelecallerWiseDataFilters {
  ac_code?: number;
  teleform_user_id?: number;
  date?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

/**
 * Telecaller Wise Data Response
 */
export interface ITelecallerWiseDataResponse {
  data: ITelecallerWiseData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
