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

export interface FindingsPreferredCmQueryParams {
  question_id?: string;
  chart_id?: string;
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

// top reasons for choosing party chart data query parameters interface
export interface BarChartDataQueryParams {
  question_id: string;
  chart_id: string;
  ac_code?: number;
  [key: string]: any;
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

// top reasons for choosing party chart data interface
export interface BarChartData {
  chart_type: string;
  chart_id: string;
  question_id: string;
  total_sample: number;
  data: BarChartDataPoint[];
  colors: string[];
}

// Chart data point interface
export interface BarChartDataPoint {
  name: string;
  percentage: number;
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

// preferred cm response interface
export interface FindingsResponsePreferredCm {
  charts?: {
    [key: string]: ChartData;
  };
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

// Chart configuration interfaces
export interface BarChartConfig {
  chart_type: 'bar' | 'pie';
  question_id: string | [];
  options: PartyOption[];
}

export interface BarChartConfigs {
  [chartId: string]: BarChartConfig;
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
    question_id: 'q17',
    options: [
      { label_short: 'Mamata Banerjee', label: 'Mamata Banerjee(AITC)', code: '1', text_color: 'black', color: '#6189e6ff' },
      { label_short: 'Dilip Ghosh', label: 'Dilip Ghosh (BJP)', code: '2', text_color: 'black', color: '#e97132' },
      { label_short: 'Suvendu Adhikari', label: 'Suvendu Adhikari (BJP)', code: '3', text_color: 'black', color: '#e97132' },
      { label_short: 'Sukanta Majumudar', label: 'Sukanta Majumudar (BJP)', code: '4', text_color: 'black', color: '#e97132' },
      { label_short: 'Abhishek Banerjee', label: 'Abhishek Banerjee (AITC)', code: '5', text_color: 'black', color: '#6189e6ff' },
      { label_short: 'Samik Bhattacharya', label: 'Samik Bhattacharya (BJP)', code: '6', text_color: 'black', color: '#e97132' },
      { label_short: 'Subhankar Sarkar', label: 'Subhankar Sarkar (INC)', code: '7', text_color: 'black', color: '#00b0f0' },
      { label_short: 'Biman Bose', label: 'Biman Bose( Left Front)', code: '8', text_color: 'black', color: '#ff0000' },
      { label_short: 'Srideep (Sridip) Bhattacharya', label: 'Srideep (Sridip) Bhattacharya (Left Front)', code: '9', text_color: 'black', color: '#ff0000' },
      { label_short: 'Anyone from TMC', label: 'Anyone from TMC', code: '10', text_color: 'black', color: '#548235' },
      { label_short: 'Anyone from INC', label: 'Anyone from INC', code: '11', text_color: 'black', color: '#00b0f0' },
      { label_short: 'Anyone from BJP', label: 'Anyone from BJP', code: '12', text_color: 'black', color: '#e97132' },
      { label_short: 'Others (specify)', label: 'Others (specify)', code: '44', text_color: 'black', color: '#aeaeae' },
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
  },
  'top_reasons_for_choosing_aitc': {
    chart_type: 'bar',
    question_id: 'q11',
    options: [
      { label_short: 'The party has performed well in the state', label: 'The party has performed well in the state', code: '1', text_color: 'white', color: '#6189e6ff' },
      { label_short: 'For good governance / delivering government services', label: 'For good governance / delivering government services', code: '2', text_color: 'black', color: '#e97132' },
      { label_short: 'For the benefit of West Bengal', label: 'For the benefit of West Bengal', code: '3', text_color: 'black', color: '#00b0f0' },
      { label_short: 'For the development of WB', label: 'For the development of WB', code: '4', text_color: 'black', color: '#ff0000' },
      { label_short: 'The party provides good services', label: 'The party provides good services when it comes to healthcare / education / drinking water / electricity / housing', code: '5', text_color: 'black', color: '#92d050' },
      { label_short: 'Works for farmers / agriculture / irrigation', label: 'Works for farmers / agriculture / irrigation', code: '6', text_color: 'black', color: '#ff0000' },
      { label_short: 'Promotes small businesses', label: 'Promotes small businesses', code: '7', text_color: 'black', color: '#dce119' },
      { label_short: 'Works for the poor', label: 'Works for the poor', code: '8', text_color: 'black', color: '#aeaeae' },
      { label_short: 'To control price rise', label: 'To control price rise', code: '9', text_color: 'black', color: '#aeaeae' },
      { label_short: 'The party will generate more employment', label: 'The party will generate more employment', code: '11', text_color: 'black', color: '#aeaeae' },
      { label_short: 'For greater communal harmony', label: 'For greater communal harmony', code: '13', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Mamata B. is the best CM of Bengal so far', label: 'Mamata B. is the best CM of Bengal so far', code: '14', text_color: 'black', color: '#aeaeae' },
      { label_short: 'For minorities’ welfare', label: ' For minorities’ welfare', code: '15', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Others (specify)', label: 'Others (specify)', code: '44', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Don’t know / Can’t say', label: 'Don’t know / Can’t say', code: '99', text_color: 'black', color: '#aeaeae' }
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

// top reasons for choosing party chart data query parameters interface
// Default chart configurations based on the documentation
export const DEFAULT_BAR_CHART_CONFIGS: BarChartConfigs = {
  'top_reasons_for_choosing_aitc': {
    chart_type: 'bar',
    question_id: 'q11',
    options: [
      { label_short: 'The party has performed well in the state', label: 'The party has performed well in the state', code: '1', text_color: 'white', color: '#6189e6ff' },
      { label_short: 'For good governance / delivering government services', label: 'For good governance / delivering government services', code: '2', text_color: 'black', color: '#e97132' },
      { label_short: 'For the benefit of West Bengal', label: 'For the benefit of West Bengal', code: '3', text_color: 'black', color: '#00b0f0' },
      { label_short: 'For the development of WB', label: 'For the development of WB', code: '4', text_color: 'black', color: '#ff0000' },
      { label_short: 'The party provides good services', label: 'The party provides good services when it comes to healthcare / education / drinking water / electricity / housing', code: '5', text_color: 'black', color: '#92d050' },
      { label_short: 'Works for farmers / agriculture / irrigation', label: 'Works for farmers / agriculture / irrigation', code: '6', text_color: 'black', color: '#ff0000' },
      { label_short: 'Promotes small businesses', label: 'Promotes small businesses', code: '7', text_color: 'black', color: '#dce119' },
      { label_short: 'Works for the poor', label: 'Works for the poor', code: '8', text_color: 'black', color: '#aeaeae' },
      { label_short: 'To control price rise', label: 'To control price rise', code: '9', text_color: 'black', color: '#aeaeae' },
      { label_short: 'The party will generate more employment', label: 'The party will generate more employment', code: '11', text_color: 'black', color: '#aeaeae' },
      { label_short: 'For greater communal harmony', label: 'For greater communal harmony', code: '13', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Mamata B. is the best CM of Bengal so far', label: 'Mamata B. is the best CM of Bengal so far', code: '14', text_color: 'black', color: '#aeaeae' },
      { label_short: 'For minorities’ welfare', label: ' For minorities’ welfare', code: '15', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Others (specify)', label: 'Others (specify)', code: '44', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Don’t know / Can’t say', label: 'Don’t know / Can’t say', code: '99', text_color: 'black', color: '#aeaeae' }
    ]
  },
  'top_reasons_for_choosing_bjp': {
    chart_type: 'bar',
    question_id: 'q12',
    options: [
      { label_short: 'BJP has proven to be a stable govt. at the centre', label: 'BJP has proven to be a stable govt. at the centre', code: '1', text_color: 'white', color: '#6189e6ff' },
      { label_short: 'For good governance / delivering government services', label: 'For good governance / delivering government services', code: '2', text_color: 'black', color: '#e97132' },
      { label_short: 'Because of Narendra Modi: good / strong / decisive leader', label: 'Because of Narendra Modi: good / strong / decisive leader', code: '3', text_color: 'black', color: '#00b0f0' },
      { label_short: 'For the better development of WB', label: 'For the better development of WB', code: '5', text_color: 'black', color: '#ff0000' },
      { label_short: 'Better for farmers / agriculture / irrigation', label: 'Better for farmers / agriculture / irrigation', code: '6', text_color: 'black', color: '#ff0000' },
      { label_short: 'Better for small businesses', label: 'Better for small businesses', code: '7', text_color: 'black', color: '#dce119' },
      { label_short: 'For better healthcare / education / drinking water / electricity / housing', label: 'For better healthcare / education / drinking water / electricity / housing', code: '8', text_color: 'black', color: '#aeaeae' },
      { label_short: 'For good welfare schemes', label: 'For good welfare schemes', code: '9', text_color: 'black', color: '#aeaeae' },
      { label_short: 'BJP is better for Hindus', label: 'BJP is better for Hindus', code: '11', text_color: 'black', color: '#aeaeae' },
      { label_short: 'BJP cares for the poor', label: 'BJP cares for the poor', code: '12', text_color: 'black', color: '#aeaeae' },
      { label_short: 'TMC has not performed in West Bengal', label: 'TMC has not performed in West Bengal', code: '14', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Others (specify)', label: 'Others (specify)', code: '44', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Don’t know / Can’t say', label: 'Don’t know / Can’t say', code: '99', text_color: 'black', color: '#aeaeae' }
    ]
  },
  'pressing_issue_investment': {
    chart_type: 'bar',
    question_id: 'q12',
    options: [
      { label_short: 'Price rise / inflation', label: 'Price rise / inflation', code: '2', text_color: 'white', color: '#6189e6ff' },
      { label_short: 'Unemployment / lack of jobs', label: 'Unemployment / lack of jobs', code: '3', text_color: 'black', color: '#00b0f0' },
      { label_short: 'Electricity/power problems', label: 'Electricity/power problems', code: '4', text_color: 'black', color: '#ff0000' },
      { label_short: 'Healthcare not good', label: 'Healthcare not good', code: '5', text_color: 'black', color: '#ff0000' },
      { label_short: 'Education system issues', label: 'Education system issues', code: '6', text_color: 'black', color: '#dce119' },
      { label_short: 'Voter list issues / fear of losing citizenship', label: 'Voter list issues / fear of losing citizenship', code: '7', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Safety for migrant workers', label: 'Safety for migrant workers', code: '8', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Teacher protests & job insecurity', label: 'Teacher protests & job insecurity', code: '9', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Floods and natural disasters', label: 'Floods and natural disasters', code: '10', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Communal tensions / law-and-order concerns', label: 'Communal tensions / law-and-order concerns', code: '11', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Safety of women (crime / security)', label: 'Safety of women (crime / security)', code: '12', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Infrastructure (roads, connectivity)', label: 'Infrastructure (roads, connectivity)', code: '13', text_color: 'black', color: '#aeaeae' },
      { label_short: 'Others (specify)', label: 'Others (specify)', code: '44', text_color: 'black', color: '#aeaeae' },
    ]
  }
};
