// Demographic PC API Interfaces

export interface IDemographicPCFilters {
  // No parameters needed as per MD file
}

export interface IPcData {
  pc_code: number;
  pc_name: string;
  sample_achieved: number;
}

// Gender Wise Interfaces
export interface IGenderData {
  population: number;
  quota: number;
  covered: number;
  balance: number;
  color_indicator: string;
}

export interface IGenderWiseRecord extends IPcData {
  male: IGenderData;
  female: IGenderData;
}

export interface IGenderWiseResponse {
  summary: {
    total_pcs: number;
    total_sample: number;
  };
  pc_data: IGenderWiseRecord[];
}

// Age Wise Interfaces
export interface IAgeGroupData {
  min_sample: number;
  achieved: number;
  balance: number;
  color_indicator: string;
}

export interface IAgeGroups {
  age_18_24: IAgeGroupData;
  age_25_34: IAgeGroupData;
  age_35_50: IAgeGroupData;
  age_50_above: IAgeGroupData;
}

export interface IAgeWiseRecord extends IPcData {
  age_groups: IAgeGroups;
}

export interface IAgeWiseResponse {
  summary: {
    total_pcs: number;
    total_sample: number;
  };
  pc_data: IAgeWiseRecord[];
}

// Locality Wise Interfaces
export interface ILocalityData {
  population: number;
  sample_percentage?: number;
  sample?: number;
  difference: number;
}

export interface ILocalityWiseRecord extends IPcData {
  urban: ILocalityData;
  rural: ILocalityData;
}

export interface ILocalityWiseResponse {
  summary: {
    total_sample: number;
    urban_sample: number;
    rural_sample: number;
    urban_percentage: number;
    rural_percentage: number;
  };
  overall: {
    urban: ILocalityData;
    rural: ILocalityData;
  };
  pc_data: ILocalityWiseRecord[];
}

// Religion Wise Interfaces
export interface IReligionData {
  population: number;
  sample_percentage?: number;
  sample?: number;
  difference: number;
}

export interface IReligionWiseRecord extends IPcData {
  hindu: IReligionData;
  muslim: IReligionData;
  christian: IReligionData;
  others: IReligionData;
}

export interface IReligionWiseResponse {
  summary: {
    total_sample: number;
    hindu_sample: number;
    muslim_sample: number;
    christian_sample: number;
    others_sample: number;
  };
  overall: {
    hindu: IReligionData;
    muslim: IReligionData;
    christian: IReligionData;
    others: IReligionData;
  };
  pc_data: IReligionWiseRecord[];
}

// Social Category Wise Interfaces
export interface ISocialCategoryData {
  population: number;
  sample_percentage?: number;
  sample?: number;
  difference: number;
}

export interface ISocialCategoryWiseRecord extends IPcData {
  sc: ISocialCategoryData;
  st: ISocialCategoryData;
  general: ISocialCategoryData;
  obc: ISocialCategoryData;
}

export interface ISocialCategoryWiseResponse {
  summary: {
    total_sample: number;
    sc_sample: number;
    st_sample: number;
    general_sample: number;
    obc_sample: number;
  };
  overall: {
    sc: ISocialCategoryData;
    st: ISocialCategoryData;
    general: ISocialCategoryData;
    obc: ISocialCategoryData;
  };
  pc_data: ISocialCategoryWiseRecord[];
}

// Caste Wise Interfaces
export interface ICasteData {
  rank: number;
  caste_name: string;
  caste_code: number;
  caste_percentage: number;
  quota: number;
  covered: number;
  balance: number;
  color_indicator: string;
}

export interface ICasteWiseRecord extends IPcData {
  castes: ICasteData[];
}

export interface ICasteWiseResponse {
  summary: {
    total_pcs: number;
    max_castes: number;
  };
  pc_data: ICasteWiseRecord[];
}
