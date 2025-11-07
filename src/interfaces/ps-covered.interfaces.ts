/**
 * PS Covered Interfaces
 * PRIMARY USED IN PMT DASHBOARD - Type definitions for PS Covered functionality
 * Based on comprehensive API documentation from pscoverd.md
 */

// PS Covered Report Interfaces - Based on MD documentation

// PS Covered Report Row - Main structure for each polling station
export interface IPSCoveredReportRow {
  sr_no: number;
  ps_code: string;
  no_of_interviewers_worked: number;
  completed_interviews: number;
  valid_interviews: number;
  interviews_under_qc: number;
  rejected_interviews: number;
  interviewers: IPSCoveredInterviewer[];
}

// Interviewer sub-table for each PS
export interface IPSCoveredInterviewer {
  interviewer_id: string;
  full_interviews: number;
}

// PS Covered Report Response Structure
export interface IPSCoveredReport {
  title: string;
  ps_covered_type: string;
  total_ps_covered: number;
  ps_list: IPSCoveredReportRow[];
  applied_filters: IPSCoveredFilters;
}

// Filter Interfaces
export interface IPSCoveredFilters {
  ps_covered: string;
  report_days?: string;
  custom_date?: string;
  custom_date_end?: string;
  district_code?: string;
  ac_code?: number | 'all';
  pc_code?: string;
  interviewer_id?: string;
  supervisor_id?: string;
  enumerator_id?: string;
  mandal_id?: string;
  agency_id?: number | null; // For agency-wise filtering
  is_ppm_user?: boolean; // Flag to indicate if user is PPM (can see all data)
}

// PS Covered Type Definition
export interface IPSCoveredType {
  value: string;
  label: string;
  description: string;
}

// Service Interfaces
export interface IPSCoveredService {
  getPSCoveredReport(filters: IPSCoveredFilters): Promise<IPSCoveredReport>;
  getPSCoveredTypes(): Promise<IPSCoveredType[]>;
}

// Repository Interfaces
export interface IPSCoveredRepository {
  getPSCoveredReport(filters: IPSCoveredFilters): Promise<IPSCoveredReport>;
  getPSCoveredTypes(): Promise<IPSCoveredType[]>;
}

// PS Covered Types Enum - Based on MD documentation
export enum PSCoveredTypeEnum {
  PS_COVERED = 'pscovered',
  PS_COVERED_OVER_20 = 'noofpscoveredover20',
  PS_COVERED_OVER_30 = 'noofpscoveredover30',
  PS_COVERED_VALID = 'pscovered_valid',
  PS_COVERED_OVER_20_VALID = 'noofpscoveredover20_valid',
  PS_COVERED_OVER_30_VALID = 'noofpscoveredover30_valid'
}

// Report Days Enum - Based on MD documentation
export enum ReportDaysEnum {
  ALL = 'all',
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  DAY_BEFORE_YESTERDAY = 'dby',
  LAST_3_DAYS = 'l3',
  LAST_7_DAYS = 'l7',
  LAST_15_DAYS = 'l15',
  CURRENT_MONTH = 'currentmonth',
  CUSTOM = 'custom'
}

// Interview Status Codes - Based on MD documentation
export enum InterviewStatusEnum {
  INVALID = 0,
  COMPLETED_VALID = 10,
  REJECTED = 20,
  GPS_PENDING = 30,
  UNDER_QC = 40,
  GPS_COMPLETED = 50,
  QC_COMPLETE = 60,
  UNDER_REQC = 70,
  REQC_COMPLETE = 80
}

// PS Covered Type Configuration - Based on MD documentation
export const PS_COVERED_TYPES: IPSCoveredType[] = [
  {
    value: PSCoveredTypeEnum.PS_COVERED,
    label: 'Basic PS Coverage',
    description: 'Shows all polling stations with interviews'
  },
  {
    value: PSCoveredTypeEnum.PS_COVERED_OVER_20,
    label: 'PS Coverage with 20+ Interviews',
    description: 'Shows polling stations with more than 20 interviews'
  },
  {
    value: PSCoveredTypeEnum.PS_COVERED_OVER_30,
    label: 'PS Coverage with 30+ Interviews',
    description: 'Shows polling stations with more than 30 interviews'
  },
  {
    value: PSCoveredTypeEnum.PS_COVERED_VALID,
    label: 'Valid PS Coverage',
    description: 'Shows polling stations with valid interviews (status=10)'
  },
  {
    value: PSCoveredTypeEnum.PS_COVERED_OVER_20_VALID,
    label: 'Valid PS Coverage with 20+ Interviews',
    description: 'Shows polling stations with more than 20 valid interviews'
  },
  {
    value: PSCoveredTypeEnum.PS_COVERED_OVER_30_VALID,
    label: 'Valid PS Coverage with 30+ Interviews',
    description: 'Shows polling stations with more than 30 valid interviews'
  }
];

// Report Days Configuration - Based on MD documentation
export const REPORT_DAYS_CONFIG = {
  [ReportDaysEnum.ALL]: {
    label: 'All Time',
    description: 'All interviews from the beginning'
  },
  [ReportDaysEnum.TODAY]: {
    label: 'Today',
    description: 'Interviews from today only'
  },
  [ReportDaysEnum.YESTERDAY]: {
    label: 'Yesterday',
    description: 'Interviews from yesterday only'
  },
  [ReportDaysEnum.DAY_BEFORE_YESTERDAY]: {
    label: 'Day Before Yesterday',
    description: 'Interviews from day before yesterday only'
  },
  [ReportDaysEnum.LAST_3_DAYS]: {
    label: 'Last 3 Days',
    description: 'Interviews from the last 3 days'
  },
  [ReportDaysEnum.LAST_7_DAYS]: {
    label: 'Last 7 Days',
    description: 'Interviews from the last 7 days'
  },
  [ReportDaysEnum.LAST_15_DAYS]: {
    label: 'Last 15 Days',
    description: 'Interviews from the last 15 days'
  },
  [ReportDaysEnum.CURRENT_MONTH]: {
    label: 'Current Month',
    description: 'Interviews from the current month'
  },
  [ReportDaysEnum.CUSTOM]: {
    label: 'Custom Range',
    description: 'Interviews from custom date range'
  }
};

// PS Covered Query Configuration - Based on MD documentation
export interface IPSCoveredQueryConfig {
  ps_covered_type: PSCoveredTypeEnum;
  base_query: string;
  group_by_clause: string;
  having_clause?: string;
  status_filter?: string;
}

// PS Covered Query Configurations - Based on MD documentation
export const PS_COVERED_QUERY_CONFIGS: Record<PSCoveredTypeEnum, IPSCoveredQueryConfig> = {
  [PSCoveredTypeEnum.PS_COVERED]: {
    ps_covered_type: PSCoveredTypeEnum.PS_COVERED,
    base_query: `SELECT DISTINCT CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`), \`ps_code\``,
    group_by_clause: `GROUP BY \`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\``
  },
  [PSCoveredTypeEnum.PS_COVERED_OVER_20]: {
    ps_covered_type: PSCoveredTypeEnum.PS_COVERED_OVER_20,
    base_query: `SELECT DISTINCT CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`), \`ps_code\``,
    group_by_clause: `GROUP BY \`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\``,
    having_clause: `HAVING COUNT(CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`)) > 20`
  },
  [PSCoveredTypeEnum.PS_COVERED_OVER_30]: {
    ps_covered_type: PSCoveredTypeEnum.PS_COVERED_OVER_30,
    base_query: `SELECT DISTINCT CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`), \`ps_code\``,
    group_by_clause: `GROUP BY \`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\``,
    having_clause: `HAVING COUNT(CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`)) > 30`
  },
  [PSCoveredTypeEnum.PS_COVERED_VALID]: {
    ps_covered_type: PSCoveredTypeEnum.PS_COVERED_VALID,
    base_query: `SELECT DISTINCT CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`), \`ps_code\``,
    group_by_clause: `GROUP BY \`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\``,
    status_filter: `status = '10'`
  },
  [PSCoveredTypeEnum.PS_COVERED_OVER_20_VALID]: {
    ps_covered_type: PSCoveredTypeEnum.PS_COVERED_OVER_20_VALID,
    base_query: `SELECT DISTINCT CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`), \`ps_code\``,
    group_by_clause: `GROUP BY \`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\``,
    having_clause: `HAVING COUNT(CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`)) > 20`,
    status_filter: `status = '10'`
  },
  [PSCoveredTypeEnum.PS_COVERED_OVER_30_VALID]: {
    ps_covered_type: PSCoveredTypeEnum.PS_COVERED_OVER_30_VALID,
    base_query: `SELECT DISTINCT CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`), \`ps_code\``,
    group_by_clause: `GROUP BY \`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\``,
    having_clause: `HAVING COUNT(CONCAT(\`district_code\`,\`ac_code\`,\`pc_code\`,\`ps_code\`)) > 30`,
    status_filter: `status = '10'`
  }
};
