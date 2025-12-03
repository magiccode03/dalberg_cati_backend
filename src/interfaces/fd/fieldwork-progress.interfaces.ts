/**
 * Fieldwork Progress API Interfaces
 * Based on fieldwork_progress.md documentation
 */

// Main progress filters interface
export interface IFieldworkProgressFilters {
  progress_type?: number; // 1=PC, 2=District, 3=Zone, 4=AC
  progress_sub_type?: number; // 1=Completed, 2=InProgress, 3=Yet to begin, 4=All
  progress_sub_type_code?: string; // Specific code for drill-down
  progress_page?: string; // Auto-generated based on progress_type
  progress_label?: string; // Auto-generated label
  progress_sub_type_label?: string; // Auto-generated sub-type label
  progress_bg_color_label?: string; // Auto-generated CSS class
}

// Progress status definitions
export interface IProgressStatus {
  completed: number;
  in_progress: number;
  yet_to_begin: number;
  total: number;
}

// Summary tiles data
export interface ISummaryTiles {
  target_sample: number;
  interviews_attempted: number;
  interviews_attempted_percentage: number;
  interviews_achieved: number;
  interviews_achieved_percentage: number;
}

// Progress charts data
export interface IProgressCharts {
  ac_progress: IProgressStatus;
  pc_progress: IProgressStatus;
  district_progress: IProgressStatus;
  zone_progress: IProgressStatus;
}

// Specific progress chart interfaces for each progress type
export interface IACProgressCharts {
  ac_progress: IProgressStatus;
}

export interface IPCProgressCharts {
  pc_progress: IProgressStatus;
}

export interface IDistrictProgressCharts {
  district_progress: IProgressStatus;
}

export interface IZoneProgressCharts {
  zone_progress: IProgressStatus;
}

// Main dashboard response
export interface IMainDashboardResponse {
  view_type: 'main_dashboard';
  summary_tiles: ISummaryTiles;
  progress_charts: IProgressCharts;
}

// AC progress record
export interface IACProgressRecord {
  ac_code: number;
  ac_name: string;
  pc_name: string;
  sample_target: number;
  interviews_attempted: number;
  interviews_attempted_percentage: number;
  valid_underqc_achived: number;
  progress_completion_per: number;
  progress_status: number; // 1=Completed, 2=InProgress, 3=Yet to begin
}

// PC progress record
export interface IPCProgressRecord {
  pc_code: number;
  pc_name: string;
  sample_target: number;
  interviews_attempted: number;
  interviews_attempted_percentage: number;
  valid_underqc_achived: number;
  progress_completion_per: number;
  progress_status: number;
}

// District progress record
export interface IDistrictProgressRecord {
  district_code: number;
  district: string;
  sample_target: number;
  interviews_attempted: number;
  interviews_attempted_percentage: number;
  valid_underqc_achived: number;
  progress_completion_per: number;
  progress_status: number;
}

// Zone progress record
export interface IZoneProgressRecord {
  region_code: number;
  region_name: string;
  sample_target: number;
  interviews_attempted: number;
  interviews_attempted_percentage: number;
  valid_underqc_achived: number;
  progress_completion_per: number;
  progress_status: number;
}

// Polling station progress record
export interface IPollingStationProgressRecord {
  polling_station_no: string;
  polling_station_name: string;
  sample_target: number;
  valid_underqc_achived: number;
  percentage_completion: number;
}

// PC progress response
export interface IPCProgressResponse {
  view_type: 'pc_progress';
  progress_type: number;
  progress_sub_type: number;
  progress_page: string;
  progress_label: string;
  sub_progress_label: string;
  progress_sub_type_label: string;
  progress_bg_color_label: string;
  progress_charts: IPCProgressCharts;
  data_provider: IPCProgressRecord[];
}

// PC drill-down response
export interface IPCDrillDownResponse {
  view_type: 'pc_drilldown';
  progress_type: number;
  progress_sub_type: number;
  progress_sub_type_code: string;
  progress_page: string;
  progress_label: string;
  sub_progress_label: string;
  sub_model: IPCProgressRecord;
  subdata_provider: IACProgressRecord[];
}

// District progress response
export interface IDistrictProgressResponse {
  view_type: 'district_progress';
  progress_type: number;
  progress_sub_type: number;
  progress_page: string;
  progress_label: string;
  sub_progress_label: string;
  progress_sub_type_label: string;
  progress_bg_color_label: string;
  progress_charts: IDistrictProgressCharts;
  data_provider: IDistrictProgressRecord[];
}

// District drill-down response
export interface IDistrictDrillDownResponse {
  view_type: 'district_drilldown';
  progress_type: number;
  progress_sub_type: number;
  progress_sub_type_code: string;
  progress_page: string;
  progress_label: string;
  sub_progress_label: string;
  sub_model: IDistrictProgressRecord;
  subdata_provider: IACProgressRecord[];
}

// Zone progress response
export interface IZoneProgressResponse {
  view_type: 'zone_progress';
  progress_type: number;
  progress_sub_type: number;
  progress_page: string;
  progress_label: string;
  sub_progress_label: string;
  progress_sub_type_label: string;
  progress_bg_color_label: string;
  progress_charts: IZoneProgressCharts;
  data_provider: IZoneProgressRecord[];
}

// Zone drill-down response
export interface IZoneDrillDownResponse {
  view_type: 'zone_drilldown';
  progress_type: number;
  progress_sub_type: number;
  progress_sub_type_code: string;
  progress_page: string;
  progress_label: string;
  sub_progress_label: string;
  sub_model: IZoneProgressRecord;
  subdata_provider: IDistrictProgressRecord[];
}

// AC progress response
export interface IACProgressResponse {
  view_type: 'ac_progress';
  progress_type: number;
  progress_sub_type: number;
  progress_page: string;
  progress_label: string;
  sub_progress_label: string;
  progress_sub_type_label: string;
  progress_bg_color_label: string;
  progress_charts: IACProgressCharts;
  data_provider: IACProgressRecord[];
}

// AC drill-down response
export interface IACDrillDownResponse {
  view_type: 'ac_drilldown';
  progress_type: number;
  progress_sub_type: number;
  progress_sub_type_code: string;
  progress_page: string;
  progress_label: string;
  sub_progress_label: string;
  sub_model: IACProgressRecord;
  subdata_provider: IPollingStationProgressRecord[];
}

// Chart series data
export interface IChartSeries {
  name: string;
  count: number;
  y: number;
}

// Bar chart data
export interface IBarChartData {
  chart_type: 'bar';
  chart_data: {
    series: IChartSeries[];
    colors: string[];
    categories: string[];
  };
}

// Line chart data point
export interface ILineChartDataPoint {
  name: string;
  data: number[];
}

// Line chart data
export interface ILineChartData {
  chart_type: 'line';
  chart_data: {
    categories: string[];
    series: ILineChartDataPoint[];
  };
}

// Daily progress data for line chart
export interface IDailyProgressData {
  interview_date: string;
  total_interview: number;
  valid_interview: number;
}

// Union type for all possible responses
export type IFieldworkProgressResponse = 
  | IMainDashboardResponse
  | IPCProgressResponse
  | IPCDrillDownResponse
  | IDistrictProgressResponse
  | IDistrictDrillDownResponse
  | IZoneProgressResponse
  | IZoneDrillDownResponse
  | IACProgressResponse
  | IACDrillDownResponse;

// Progress type labels mapping
export const PROGRESS_TYPE_LABELS = {
  1: 'PC',
  2: 'District', 
  3: 'Zone',
  4: 'AC'
} as const;

// Progress sub-type labels mapping
export const PROGRESS_SUB_TYPE_LABELS = {
  1: 'Completed',
  2: 'InProgress', 
  3: 'Yet to begin',
  4: 'Progress'
} as const;

// Progress sub-type color mapping
export const PROGRESS_SUB_TYPE_COLORS = {
  1: 'bg-valid',
  2: 'bg-inprogress',
  3: 'bg-notyetstart', 
  4: 'bg-info'
} as const;

// Progress page mapping
export const PROGRESS_PAGE_MAPPING = {
  1: 'pc',
  2: 'district',
  3: 'zone', 
  4: 'ac'
} as const;
