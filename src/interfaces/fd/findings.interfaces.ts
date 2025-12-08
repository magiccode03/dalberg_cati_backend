/**
 * Findings API Interfaces
 * Based on finding_api.md documentation
 */

// Main findings query parameters interface
export interface FindingsQueryParams {
  page_name?: string; // 'vote-share-estimates', 'gain-and-losses', 'second-choice', 'approval-ratings','approval-ratings-pc-wise', 'wisdom-of-crowds'
  progress_type?: string; // 'ac', 'pc', 'district', 'zone'
  weight_type?: string; // 'nonweight', 'weight_demographic', 'weight_voteshare'
  ac_code?: number;
  pc_code?: number;
  district_code?: number;
  zone_code?: number;
  question_id?: string;
  chart_id?: string;
  demographic_filter?: string;
  page?: number;
  per_page?: number;
}

// Chart data query parameters interface
export interface ChartDataQueryParams {
  question_id: string;
  chart_id: string;
  weight_type?: string;
  demographic_filter?: string;
  ac_code?: number;
}

// Page types configuration
export const PAGE_TYPES = {
  'vote-share-estimates': 'Vote Share Estimates',
  'gain-and-losses': 'Gain and Losses',
  'second-choice': 'Second Choice',
  'approval-ratings': 'Approval Ratings',
  'wisdom-of-crowds': 'Wisdom of Crowds'
} as const;

// Progress types configuration
export const PROGRESS_TYPES = {
  'ac': 'AC Level',
  'pc': 'PC Level',
  'district': 'District Level',
  'zone': 'Zone Level'
} as const;

// Weight types configuration
export const WEIGHT_TYPES = {
  'nonweight': 'Unweighted',
  'weight_demographic': 'Demographic Weighted',
  'weight_voteshare': 'Vote Share Weighted'
} as const;

// Chart data interface
export interface ChartData {
  chart_type: string;
  chart_id: string;
  question_id: string;
  total_sample: number;
  data: ChartDataPoint[];
  colors: string[];
}

// Chart data point interface
export interface ChartDataPoint {
  name: string;
  y: number;
  count: string;
}


// Chart data interface pc wise and opposition govt

// Chart data query parameters interface
export interface ChartDataQueryParamsOpposition {
  question_id: string;
  chart_id: string;
  weight_type?: string;
  demographic_filter?: string;
  pc_code?: number;
}

export interface ChartDataOpposition {
  chart_type: string;
  chart_id: string;
  question_id: string;
  total_sample: number;
  data: ChartDataPointOpposition[];
  colors: string[];
}

// Chart data point interface
export interface ChartDataPointOpposition {
  name: string;
  achieved: number;
  count: string;
}

// Page info interface
export interface PageInfo {
  page_name: string;
  page_title: string;
  total_interviews: number;
  progress_type?: string;
}

// AC data interface for AC level responses
export interface ACData {
  // AC level fields
  ac_code?: number;
  ac_name?: string;
  // PC level fields
  pc_code?: number;
  pc_name?: string;
  // District level fields
  district_code?: number;
  district?: string;
  // Zone level fields
  region_code?: number;
  region_name?: string;
  // Common fields
  sample: string;
  years: {
    [year: string]: {
      [party: string]: number;
    };
  };
}

// PC data interface for PC level responses
export interface PCData {
   // AC level fields
  ac_code?: number;
  ac_name?: string;
  // PC level fields
  pc_code?: number;
  pc_name?: string;
}

// Pagination interface
export interface PaginationInfo {
  current_page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
}

// Main findings response interface
export interface FindingsResponse {
  page_info: PageInfo;
  charts?: {
    [key: string]: ChartData;
  };
  demographic_breakdown?: {
    [demographic: string]: {
      [category: string]: {
        [party: string]: number;
      };
    };
  };
  ac_data?: ACData[];
  state_level?: {
    title: string;
    data: any[];
  };
  zone_breakdown?: {
    zone_code: number;
    zone_name: string;
    data: any[];
  }[];
  zone_pagination?: {
    current_page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
  };
  mla_satisfaction?: {
    title: string;
    ac_data: any[];
    pagination?: PaginationInfo;
  };
  pagination?: PaginationInfo;
}




// findings response interface Mp Satisfaction
export interface FindingsResponseMPSatisfaction {
  page_info: PageInfo;
  charts?: {
    [key: string]: ChartData;
  };
  pc_data?: PCData[];
  mp_satisfaction?: {
    title: string;
    ac_data: any[];
    pagination?: PaginationInfo;
  };
  pagination?: PaginationInfo;
}

// Database result interfaces
export interface ChartDBResult {
  [key: string]: any;
  server_id: number;
  total_sample: number;
}

export interface ACDBResult {
  ac_code?: number;
  ac_name?: string;
  pc_code?: number;
  pc_name?: string;
  district_code?: number;
  district?: string;
  region_code?: number;
  region_name?: string;
  sample_achieved: number;
  sample_target: number;
  [key: string]: any;
}

export interface InterviewCountResult {
  total_interviews: number;
}

// Party options configuration interface
export interface PartyOption {
  label_short: string;
  label: string;
  code: string;
  text_color: string;
  color: string;
}

export interface ChartOptions {
  [chartId: string]: PartyOption[];
}

// Demographic options configuration interface
export interface DemographicOption {
  label: string;
  color: string;
  query: string;
}

export interface DemographicCategory {
  label: string;
  options: DemographicOption[];
}

export interface DemographicOptions {
  [category: string]: DemographicCategory;
}

// Filter options response interface
export interface FilterOptionsResponse {
  page_types: typeof PAGE_TYPES;
  progress_types: typeof PROGRESS_TYPES;
  weight_types: typeof WEIGHT_TYPES;
  demographic_options: DemographicOptions;
  chart_options: ChartConfigs;
}

// Service interfaces
export interface IFindingsService {
  getChartData(params: ChartDataQueryParams): Promise<ChartData>;
  getFilterOptions(): Promise<FilterOptionsResponse>;
  getTotalInterviews(): Promise<number>;
  getACData(filters: FindingsQueryParams): Promise<ACData[]>;
  getDemographicBreakdown(filters: FindingsQueryParams): Promise<any>;
}

// Repository interfaces
export interface IFindingsRepository {
  getChartData(params: ChartDataQueryParams): Promise<ChartData>;
  getTotalInterviews(): Promise<number>;
  getACData(filters: FindingsQueryParams): Promise<ACData[]>;
  getDemographicBreakdown(filters: FindingsQueryParams): Promise<any>;
  getGainAndLossesData(filters: FindingsQueryParams): Promise<any>;
  getSecondChoiceData(filters: FindingsQueryParams): Promise<any>;
  getApprovalRatingsData(filters: FindingsQueryParams): Promise<any>;
  getWisdomOfCrowdsData(filters: FindingsQueryParams): Promise<any>;
}

// Chart configuration interfaces
export interface ChartConfig {
  chart_type: 'bar' | 'pie';
  question_id: string;
  options: PartyOption[];
}

export interface ChartConfigs {
  [chartId: string]: ChartConfig;
}

// Default chart configurations based on the documentation
export const DEFAULT_CHART_CONFIGS: ChartConfigs = {
  'state_level_party': {
    chart_type: 'bar',
    question_id: 'q8',
    options: [
      { label_short: 'AITC', label: 'AITC (Trinamool Congress)', code: '1', text_color: 'white', color: '#6189e6ff' },
      { label_short: 'BJP', label: 'BJP', code: '2', text_color: 'black', color: '#e97132' },
      { label_short: 'INC', label: 'INC (Congress)', code: '3', text_color: 'black', color: '#00b0f0' },
      { label_short: 'Left Front', label: 'Left Front', code: '4', text_color: 'black', color: '#ff0000' },
      { label_short: 'Independent', label: 'Independent', code: '12', text_color: 'black', color: '#92d050' },
      { label_short: 'AJSU', label: 'AJSU', code: '15', text_color: 'black', color: '#dce119' },
      { label_short: 'Others', label: 'Others (specify)', code: '44', text_color: 'black', color: '#aeaeae' },
      { label_short: 'NOTA', label: 'NOTA', code: '55,66,77,88,99', text_color: 'black', color: '#aeaeae' }
    ]
  },
  'party_2020': {
    chart_type: 'bar',
    question_id: 'q5',
    options: [
      { label_short: 'AITC', label: 'AITC (Trinamool Congress)', code: '1', text_color: 'white', color: '#6189e6ff' },
      { label_short: 'BJP', label: 'BJP', code: '2', text_color: 'black', color: '#e97132' },
      { label_short: 'INC', label: 'INC (Congress)', code: '3', text_color: 'black', color: '#00b0f0' },
      { label_short: 'Left Front', label: 'Left Front', code: '4', text_color: 'black', color: '#ff0000' },
      { label_short: 'Independent', label: 'Independent', code: '12', text_color: 'black', color: '#92d050' },
      { label_short: 'AJSU', label: 'AJSU', code: '15', text_color: 'black', color: '#dce119' },
      { label_short: 'Others', label: 'Others (specify)', code: '44', text_color: 'black', color: '#aeaeae' },
      { label_short: 'NOTA', label: 'NOTA', code: '55,66,77,88,99', text_color: 'black', color: '#aeaeae' }
    ]
  },
  'satisfaction_with_state_govt': {
    chart_type: 'pie',
    question_id: 'q16_b',
    options: [
      { label_short: 'Fully<br> Satisfied', label: 'Fully Satisfied', code: '1', text_color: 'black', color: '#61c296' },
      { label_short: 'Somewhat<br> satisfied', label: 'Somewhat satisfied', code: '2', text_color: 'black', color: '#9bdb4a' },
      { label_short: 'Neither satisfied <br>nor dissatisfied', label: 'Neither satisfied nor dissatisfied', code: '3', text_color: 'black', color: '#a3a9a9' },
      { label_short: 'Somewhat <br>dissatisfied', label: 'Somewhat dissatisfied', code: '4', text_color: 'black', color: '#c79e96' },
      { label_short: 'Fully <br>Dissatisfied', label: 'Fully Dissatisfied', code: '5', text_color: 'black', color: '#c02453' }
    ]
  },
  'satisfaction_with_bjp_govt_with_opposition': {
    chart_type: 'pie',
    question_id: 'q16_a',
    options: [
      { label_short: 'Fully<br> Satisfied', label: 'Fully Satisfied', code: '1', text_color: 'black', color: '#61c296' },
      { label_short: 'Somewhat<br> satisfied', label: 'Somewhat satisfied', code: '2', text_color: 'black', color: '#9bdb4a' },
      { label_short: 'Neither satisfied <br>nor dissatisfied', label: 'Neither satisfied nor dissatisfied', code: '3', text_color: 'black', color: '#a3a9a9' },
      { label_short: 'Somewhat <br>dissatisfied', label: 'Somewhat dissatisfied', code: '4', text_color: 'black', color: '#c79e96' },
      { label_short: 'Fully <br>Dissatisfied', label: 'Fully Dissatisfied', code: '5', text_color: 'black', color: '#c02453' }
    ]
  },
  'preferred_cm': {
    chart_type: 'bar',
    question_id: 'q11',
    options: [
      { label_short: 'Nitish Kumar', label: 'Nitish Kumar (JD(U))', code: '1', text_color: 'black', color: '#92D050' },
      { label_short: 'Pappu Yadav', label: 'Pappu Yadav (Loktantrik Party)', code: '2', text_color: 'black', color: '#548235' },
      { label_short: 'Sanjay Jaiswal', label: 'Sanjay Jaiswal (BJP)', code: '3', text_color: 'black', color: '#E97132' },
      { label_short: 'Prashant Kishor', label: 'Prashant Kishor (JSP)', code: '4', text_color: 'black', color: '#FFFF00' },
      { label_short: 'Chirag Paswan', label: 'Chirag Paswan (LJP(RV))', code: '5', text_color: 'black', color: '#7030A0' },
      { label_short: 'Jitan Ram Manjhi', label: 'Jitan Ram Manjhi (HAM)', code: '6', text_color: 'black', color: '#DCE119' },
      { label_short: 'Samrat Choudhary', label: 'Samrat Choudhary (BJP)', code: '7', text_color: 'black', color: '#E97132' },
      { label_short: 'Rajiv Ranjan Singh', label: 'Rajiv Ranjan Singh (Lalan Singh) (JD(U))', code: '8', text_color: 'black', color: '#92D050' },
      { label_short: 'Tejashwi Yadav', label: 'Tejashwi Yadav (RJD)', code: '9', text_color: 'black', color: '#548235' },
      { label_short: 'Lalu Prasad Yadav', label: 'Lalu Prasad Yadav (RJD)', code: '10', text_color: 'black', color: '#548235' },
      { label_short: 'Rabri Devi', label: 'Rabri Devi (RJD)', code: '11', text_color: 'black', color: '#548235' },
      { label_short: 'Akhilesh Prasad Singh', label: 'Akhilesh Prasad Singh (Congress)', code: '12', text_color: 'black', color: '#00B0F0' },
      { label_short: 'Dipankar Bhattacharya', label: 'Dipankar Bhattacharya (CPI(ML)-L)', code: '13', text_color: 'black', color: '#FF0000' },
      { label_short: 'Mukesh Sahani', label: 'Mukesh Sahani (VIP)', code: '14', text_color: 'black', color: '#275317' },
      { label_short: 'Anyone from JDU', label: 'Anyone from JDU', code: '15', text_color: 'black', color: '#92D050' },
      { label_short: 'Anyone from BJP', label: 'Anyone from BJP', code: '16', text_color: 'black', color: '#E97132' },
      { label_short: 'Anyone from INC', label: 'Anyone from INC', code: '17', text_color: 'black', color: '#00B0F0' },
      { label_short: 'Anyone from RJD', label: 'Anyone from RJD', code: '18', text_color: 'black', color: '#548235' },
      { label_short: 'None of the above', label: 'None of the above', code: '68', text_color: 'black', color: '#AEAEAE' },
      { label_short: 'DK/CS', label: 'DK/CS', code: '44', text_color: 'black', color: '#AEAEAE' },
      { label_short: 'Others', label: 'Others (specify)', code: '99', text_color: 'black', color: '#AEAEAE' }
    ]
  },
  'wisdom_of_crowds': {
    chart_type: 'pie',
    question_id: 'q19',
    options: [
      { label_short: 'AITC', label: 'AITC (Trinamool Congress)', code: '1', text_color: 'white', color: '#6189e6ff' },
      { label_short: 'BJP', label: 'BJP', code: '2', text_color: 'black', color: '#e97132' },
      { label_short: 'INC', label: 'INC (Congress)', code: '3', text_color: 'black', color: '#00b0f0' },
      { label_short: 'Left Front', label: 'Left Front', code: '4', text_color: 'black', color: '#ff0000' },
      { label_short: 'Independent', label: 'Independent', code: '12', text_color: 'black', color: '#92d050' },
      { label_short: 'AJSU', label: 'AJSU', code: '15', text_color: 'black', color: '#dce119' },
      { label_short: 'Others', label: 'Others (specify)', code: '44', text_color: 'black', color: '#aeaeae' },
      { label_short: 'NOTA', label: 'NOTA', code: '55,66,77,88,99', text_color: 'black', color: '#aeaeae' }
    ]
  }
};

// Default demographic options based on the documentation
export const DEFAULT_DEMOGRAPHIC_OPTIONS: DemographicOptions = {
  'gender': {
    label: 'Gender',
    options: [
      { label: 'Male', color: '#2da9d9', query: '(gender =1)' },
      { label: 'Female', color: '#b73377', query: '(gender =2)' }
    ]
  },
  'locality': {
    label: 'Locality',
    options: [
      { label: 'Urban', color: 'Yellow', query: '(locality =1)' },
      { label: 'Rural', color: 'Green', query: '(locality =2)' }
    ]
  },
  'social_category': {
    label: 'Social Category',
    options: [
      { label: 'General+OBC', color: 'red', query: '(resp_social_cat IN (1))' },
      { label: 'SC', color: 'blue', query: '(resp_social_cat IN (2))' },
      { label: 'ST', color: 'blue', query: '(resp_social_cat IN (3))' }
    ]
  },
  'age_group': {
    label: 'Age',
    options: [
      { label: '18-24', color: '#4CAF50', query: '(`age`>=18 and `age`<=24)' },
      { label: '25-34', color: '#2196F3', query: '(`age`>=25 and `age`<=34)' },
      { label: '35-50', color: '#FF9800', query: '(`age`>=35 and `age`<=50)' },
      { label: '50+', color: '#9C27B0', query: '(`age`>=50)' }
    ]
  },
  'religion': {
    label: 'Religion',
    options: [
      { label: 'Hindu', color: '#4CAF50', query: '(religion=1)' },
      { label: 'Muslim', color: '#4CAF50', query: '(religion=2)' },
      { label: 'Christian', color: '#4CAF50', query: '(religion=3)' },
      { label: 'Others', color: '#4CAF50', query: '(religion IN (44))' }
    ]
  }
};
