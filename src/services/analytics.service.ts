/**
 * Analytics Service
 * PRIMARY USED IN PMT DASHBOARD - Business logic layer for analytics functionality
 */

import { 
  IAnalyticsService,
  IDashboardOverview,
  IStatusBreakdown,
  IACProgress,
  IPollingStationsProgress,
  ISurveyDates,
  ISampleStatistics,
  IQCFailReport,
  IGPSSearchFilters,
  IInterviewDetail,
  IGenderWiseDemographic,
  IProgressReportFilters,
  IProgressReport,
  IRejectReportFilters,
  ISampleSizeSetting,
  ISurveyDatesSetting,
  IProjectThemeSetting
} from '@/interfaces/analytics.interfaces';
import { AnalyticsRepository } from '@/repositories/analytics.repository';
import { BaseService } from './base.service';
import { MessageHelper } from '@/constants/messages';

export class AnalyticsService extends BaseService implements IAnalyticsService {
  private analyticsRepository: AnalyticsRepository;

  constructor() {
    super();
    this.analyticsRepository = new AnalyticsRepository();
  }

  async getDashboardOverview(): Promise<IDashboardOverview> {
    try {
      this.logInfo('Getting dashboard overview');
      
      const overview = await this.analyticsRepository.getDashboardOverview();
      
      this.logInfo('Dashboard overview retrieved successfully', {
        totalValidInterviews: overview.total_valid_interviews,
        totalSample: overview.total_sample_to_be_achieved
      });

      return overview;
    } catch (error) {
      this.handleServiceError(error, 'getDashboardOverview');
    }
  }

  async getStatusBreakdown(): Promise<IStatusBreakdown> {
    try {
      this.logInfo('Getting status breakdown');
      
      const statusBreakdown = await this.analyticsRepository.getStatusBreakdown();
      
      this.logInfo('Status breakdown retrieved successfully');

      return statusBreakdown;
    } catch (error) {
      this.handleServiceError(error, 'getStatusBreakdown');
    }
  }

  async getACProgress(minSamplePerAC: number = 10, acSample: number = 150): Promise<IACProgress> {
    try {
      this.logInfo('Getting AC progress', { 
        minSamplePerAC, 
        acSample 
      });
      
      const acProgress = await this.analyticsRepository.getACProgress(minSamplePerAC, acSample);
      
      this.logInfo('AC progress retrieved successfully');

      return acProgress;
    } catch (error) {
      this.handleServiceError(error, 'getACProgress');
    }
  }

  async getPollingStationsProgress(psSample: number = 15): Promise<IPollingStationsProgress> {
    try {
      this.logInfo('AnalyticsService: Getting polling stations progress', { 
        psSample 
      });
      
      const pollingStations = await this.analyticsRepository.getPollingStationsProgress(psSample);
      
      this.logInfo('AnalyticsService: Polling stations progress retrieved successfully');

      return pollingStations;
    } catch (error) {
      this.handleServiceError(error, 'Error getting polling stations progress:');
      
    }
  }

  async getSurveyDates(): Promise<ISurveyDates> {
    try {
      this.logInfo('AnalyticsService: Getting survey dates');
      
      const surveyDates = await this.analyticsRepository.getSurveyDates();
      
      this.logInfo('AnalyticsService: Survey dates retrieved successfully');

      return surveyDates;
    } catch (error) {
      this.handleServiceError(error, 'Error getting survey dates:');
      
    }
  }

  async getSampleStatistics(): Promise<ISampleStatistics> {
    try {
      this.logInfo('AnalyticsService: Getting sample statistics');
      
      const sampleStatistics = await this.analyticsRepository.getSampleStatistics();
      
      this.logInfo('AnalyticsService: Sample statistics retrieved successfully');

      return sampleStatistics;
    } catch (error) {
      this.handleServiceError(error, 'Error getting sample statistics:');
      
    }
  }

  async getQCFailReport(agencyId: number = 1): Promise<IQCFailReport> {
    try {
      this.logInfo('AnalyticsService: Getting QC fail report', { agencyId });
      
      const qcFailReport = await this.analyticsRepository.getQCFailReport(agencyId);
      
      this.logInfo('AnalyticsService: QC fail report retrieved successfully');

      return qcFailReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting QC fail report:');
      
    }
  }

  async getReQCFailReport(agencyId: number = 1): Promise<IQCFailReport> {
    try {
      this.logInfo('AnalyticsService: Getting Re-QC fail report', { agencyId });
      
      const reqcFailReport = await this.analyticsRepository.getReQCFailReport(agencyId);
      
      this.logInfo('AnalyticsService: Re-QC fail report retrieved successfully');

      return reqcFailReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting Re-QC fail report:');
      
    }
  }

  async getCombinedQCReport(agencyId: number = 1): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting combined QC report', { agencyId });
      
      // Get QC Fail Report data
      const qcData = await this.getQCFailReport(agencyId);
      
      // Get Re-QC Fail Report data  
      const reqcData = await this.getReQCFailReport(agencyId);

      // Calculate summary statistics
      const totalQcInterviews = qcData.grand_total.completed_interviews;
      const totalReqcInterviews = reqcData.grand_total.completed_interviews;
      const totalInterviews = totalQcInterviews + totalReqcInterviews;
      
      const totalPassed = qcData.grand_total.passed + reqcData.grand_total.passed;
      const overallPassRate = totalInterviews > 0 ? Math.round((totalPassed / totalInterviews) * 100 * 10) / 10 : 0;
      const overallRejectRate = Math.round((100 - overallPassRate) * 10) / 10;

      const summary = {
        total_qc_interviews: totalQcInterviews,
        total_reqc_interviews: totalReqcInterviews,
        overall_pass_rate: overallPassRate,
        overall_reject_rate: overallRejectRate
      };

      const responseData = {
        qc_fail_report: qcData,
        reqc_fail_report: reqcData,
        summary
      };

      this.logInfo('AnalyticsService: Combined QC report retrieved successfully');

      return responseData;
    } catch (error) {
      this.handleServiceError(error, 'Error getting combined QC report:');
      
    }
  }

  async getGPSMapData(filters: IGPSSearchFilters): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting GPS map data', { filters });
      
      const gpsData = await this.analyticsRepository.getGPSMapData(filters);
      
      this.logInfo('AnalyticsService: GPS map data retrieved successfully', {
        totalCount: gpsData.total_count,
        filteredCount: gpsData.filtered_count
      });

      return gpsData;
    } catch (error) {
      this.handleServiceError(error, 'Error getting GPS map data:');
      
    }
  }

  async getInterviewDetail(serverId: number, fId?: number): Promise<IInterviewDetail> {
    try {
      this.logInfo('AnalyticsService: Getting interview detail', { serverId, fId });
      
      const interviewDetail = await this.analyticsRepository.getInterviewDetail(serverId, fId);
      
      // Add computed fields
      const formatGPS = (gps: string): string => {
        if (!gps || gps === '0,0') return 'GPS not available';
        
        const coords = gps.split(',');
        if (coords.length >= 2) {
          const lat = parseFloat(coords[0]);
          const lng = parseFloat(coords[1]);
          return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        }
        return gps;
      };

      const getMarkerColor = (status: number): string => {
        switch (status) {
          case 10: return '#28a745'; // Valid - Green
          case 20: return '#dc3545'; // Rejected - Red
          case 25: return '#fd7e14'; // Rejected by QC - Orange
          case 30: return '#ffc107'; // GPS Pending - Yellow
          case 40: case 50: case 60: case 70: case 80: return '#17a2b8'; // Under QC - Blue
          default: return '#6c757d'; // Unknown - Gray
        }
      };

      const getStatusValue = (status: number): string => {
        switch (status) {
          case 10: return 'Valid';
          case 20: return 'Rejected';
          case 25: return 'Rejected by QC';
          case 30: return 'GPS Pending';
          case 40: return 'Under QC';
          case 50: return 'QC Completed';
          case 60: return 'Re-QC Assigned';
          case 70: return 'Re-QC In Progress';
          case 80: return 'Re-QC Completed';
          default: return 'Unknown';
        }
      };

      const enhancedInterviewDetail = {
        ...interviewDetail,
        formatted_gps: formatGPS(interviewDetail.gps),
        marker_color: getMarkerColor(interviewDetail.status),
        status_label: getStatusValue(interviewDetail.status)
      };

      this.logInfo('AnalyticsService: Interview detail retrieved successfully', {
        serverId,
        status: interviewDetail.status
      });

      return enhancedInterviewDetail;
    } catch (error) {
      this.handleServiceError(error, 'Error getting interview detail:');
      
    }
  }

  async getGenderWiseDemographic(): Promise<IGenderWiseDemographic> {
    try {
      this.logInfo('AnalyticsService: Getting gender-wise demographic');
      
      const genderWiseDemographic = await this.analyticsRepository.getGenderWiseDemographic();
      
      this.logInfo('AnalyticsService: Gender-wise demographic retrieved successfully', {
        totalConstituencies: genderWiseDemographic.constituencies.length,
        totalSample: genderWiseDemographic.summary.total_sample_achieved
      });

      return genderWiseDemographic;
    } catch (error) {
      this.handleServiceError(error, 'Error getting gender-wise demographic:');
      
    }
  }

  async getAgeWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting age-wise demographic');
      
      const rawData = await this.analyticsRepository.getAgeWiseDemographic();
      
      // Business logic: Format constituencies data with proper structure
      const constituencies = rawData.constituencies.map((row: any) => ({
        ac_code: row.ac_code,
        ac_name: row.ac_name,
        sample_achieved: row.sample_achieved,
        age_groups: {
          '18_24': {
            quota: row.age_18_24_min_sample,
            covered: row.age_18_24_covered,
            balance: row.age_18_24_min_sample - row.age_18_24_covered
          },
          '25_34': {
            quota: row.age_25_34_min_sample,
            covered: row.age_25_34_covered,
            balance: row.age_25_34_min_sample - row.age_25_34_covered
          },
          '35_50': {
            quota: row.age_35_50_min_sample,
            covered: row.age_35_50_covered,
            balance: row.age_35_50_min_sample - row.age_35_50_covered
          },
          '50_above': {
            quota: row.age_50_above_min_sample,
            covered: row.age_50_above_covered,
            balance: row.age_50_above_min_sample - row.age_50_above_covered
          }
        }
      }));

      const response = {
        summary: rawData.summary,
        constituencies
      };

      this.logInfo('AnalyticsService: Age-wise demographic retrieved successfully', {
        totalConstituencies: constituencies.length,
        totalSample: rawData.summary.total_sample_achieved
      });

      return response;
    } catch (error) {
      this.handleServiceError(error, 'Error getting age-wise demographic:');
    }
  }

  async getReligionWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting religion-wise demographic');
      
      const rawData = await this.analyticsRepository.getReligionWiseDemographic();
      
      // Business logic: Format constituencies data with proper structure
      const constituencies = rawData.constituencies.map((row: any) => {
        const totalConstituencySample = row.hindu_sample + row.muslim_sample + row.christian_sample + row.others_sample;
        const totalConstituencyPopulation = row.hindu + row.muslim + row.christian + row.others;

        return {
          ac_code: row.ac_code,
          ac_name: row.ac_name,
          sample_achieved: row.sample_achieved,
          hindu: {
            population: totalConstituencyPopulation > 0 ? (row.hindu / totalConstituencyPopulation) * 100 : 0,
            sample_percentage: totalConstituencySample > 0 ? (row.hindu_sample / totalConstituencySample) * 100 : 0,
            difference: 0
          },
          muslim: {
            population: totalConstituencyPopulation > 0 ? (row.muslim / totalConstituencyPopulation) * 100 : 0,
            sample_percentage: totalConstituencySample > 0 ? (row.muslim_sample / totalConstituencySample) * 100 : 0,
            difference: 0
          },
          christian: {
            population: totalConstituencyPopulation > 0 ? (row.christian / totalConstituencyPopulation) * 100 : 0,
            sample_percentage: totalConstituencySample > 0 ? (row.christian_sample / totalConstituencySample) * 100 : 0,
            difference: 0
          },
          others: {
            population: totalConstituencyPopulation > 0 ? (row.others / totalConstituencyPopulation) * 100 : 0,
            sample_percentage: totalConstituencySample > 0 ? (row.others_sample / totalConstituencySample) * 100 : 0,
            difference: 0
          }
        };
      });

      // Business logic: Calculate differences for constituencies
      constituencies.forEach((constituency: any) => {
        constituency.hindu.difference = constituency.hindu.population - constituency.hindu.sample_percentage;
        constituency.muslim.difference = constituency.muslim.population - constituency.muslim.sample_percentage;
        constituency.christian.difference = constituency.christian.population - constituency.christian.sample_percentage;
        constituency.others.difference = constituency.others.population - constituency.others.sample_percentage;
      });

      const response = {
        summary: rawData.summary,
        constituencies
      };

      this.logInfo('AnalyticsService: Religion-wise demographic retrieved successfully', {
        totalConstituencies: constituencies.length,
        totalSample: rawData.summary.total_sample_achieved
      });

      return response;
    } catch (error) {
      this.handleServiceError(error, 'Error getting religion-wise demographic:');
    }
  }

  async getSocialCategoryWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting social category-wise demographic');
      
      const rawData = await this.analyticsRepository.getSocialCategoryWiseDemographic();
      
      // Business logic: Format constituencies data with proper structure
      const constituencies = rawData.constituencies.map((row: any) => {
        const totalConstituencySample = row.sc_sample + row.st_sample + row.general_obc_sample;
        const totalConstituencyPopulation = row.sc + row.st + row.general_obc;

        return {
          ac_code: row.ac_code,
          ac_name: row.ac_name,
          sample_achieved: row.sample_achieved,
          social_categories: {
            sc: {
              population: totalConstituencyPopulation > 0 ? (row.sc / totalConstituencyPopulation) * 100 : 0,
              sample_percentage: totalConstituencySample > 0 ? (row.sc_sample / totalConstituencySample) * 100 : 0,
              difference: 0
            },
            st: {
              population: totalConstituencyPopulation > 0 ? (row.st / totalConstituencyPopulation) * 100 : 0,
              sample_percentage: totalConstituencySample > 0 ? (row.st_sample / totalConstituencySample) * 100 : 0,
              difference: 0
            },
            general_obc: {
              population: totalConstituencyPopulation > 0 ? (row.general_obc / totalConstituencyPopulation) * 100 : 0,
              sample_percentage: totalConstituencySample > 0 ? (row.general_obc_sample / totalConstituencySample) * 100 : 0,
              difference: 0
            }
          }
        };
      });

      // Business logic: Calculate differences for constituencies
      constituencies.forEach((constituency: any) => {
        constituency.social_categories.sc.difference = constituency.social_categories.sc.population - constituency.social_categories.sc.sample_percentage;
        constituency.social_categories.st.difference = constituency.social_categories.st.population - constituency.social_categories.st.sample_percentage;
        constituency.social_categories.general_obc.difference = constituency.social_categories.general_obc.population - constituency.social_categories.general_obc.sample_percentage;
      });

      const response = {
        summary: rawData.summary,
        constituencies
      };

      this.logInfo('AnalyticsService: Social category-wise demographic retrieved successfully', {
        totalConstituencies: constituencies.length,
        totalSample: rawData.summary.total_sample_achieved
      });

      return response;
    } catch (error) {
      this.handleServiceError(error, 'Error getting social category-wise demographic:');
    }
  }

  async getCasteWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting caste-wise demographic');
      
      const rawData = await this.analyticsRepository.getCasteWiseDemographic();
      
      // Business logic: Data is already properly formatted in repository
      const response = {
        summary: rawData.summary,
        constituencies: rawData.constituencies
      };

      this.logInfo('AnalyticsService: Caste-wise demographic retrieved successfully', {
        totalConstituencies: rawData.constituencies.length,
        totalSample: rawData.summary.total_sample_achieved,
        totalCastes: rawData.summary.total_castes
      });

      return response;
    } catch (error) {
      this.handleServiceError(error, 'Error getting caste-wise demographic:');
    }
  }

  // PC Level Demographic Methods
  async getPCGenderWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting PC gender-wise demographic');
      
      const rawData = await this.analyticsRepository.getPCGenderWiseDemographic();
      
      // Business logic: Format PC data with proper structure
      const constituencies = rawData.constituencies.map((row: any) => ({
        pc_code: row.pc_code,
        pc_name: row.pc_name,
        total_sample: row.total_sample,
        gender_distribution: {
          male: {
            sample: row.male_sample,
            percentage: row.total_sample > 0 ? (row.male_sample / row.total_sample) * 100 : 0
          },
          female: {
            sample: row.female_sample,
            percentage: row.total_sample > 0 ? (row.female_sample / row.total_sample) * 100 : 0
          }
        }
      }));

      const response = {
        summary: rawData.summary,
        constituencies
      };

      this.logInfo('AnalyticsService: PC gender-wise demographic retrieved successfully', {
        totalConstituencies: constituencies.length,
        totalSample: rawData.summary.total_sample
      });

      return response;
    } catch (error) {
      this.handleServiceError(error, 'Error getting PC gender-wise demographic:');
    }
  }

  async getPCAgeWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting PC age-wise demographic');
      
      const rawData = await this.analyticsRepository.getPCAgeWiseDemographic();
      
      // Business logic: Format PC data with proper structure
      const constituencies = rawData.constituencies.map((row: any) => ({
        pc_code: row.pc_code,
        pc_name: row.pc_name,
        total_sample: row.total_sample,
        age_groups: {
          '18_24': {
            sample: row.age_18_24,
            percentage: row.total_sample > 0 ? (row.age_18_24 / row.total_sample) * 100 : 0
          },
          '25_34': {
            sample: row.age_25_34,
            percentage: row.total_sample > 0 ? (row.age_25_34 / row.total_sample) * 100 : 0
          },
          '35_44': {
            sample: row.age_35_44,
            percentage: row.total_sample > 0 ? (row.age_35_44 / row.total_sample) * 100 : 0
          },
          '45_54': {
            sample: row.age_45_54,
            percentage: row.total_sample > 0 ? (row.age_45_54 / row.total_sample) * 100 : 0
          },
          '55_64': {
            sample: row.age_55_64,
            percentage: row.total_sample > 0 ? (row.age_55_64 / row.total_sample) * 100 : 0
          },
          '65_plus': {
            sample: row.age_65_plus,
            percentage: row.total_sample > 0 ? (row.age_65_plus / row.total_sample) * 100 : 0
          }
        }
      }));

      const response = {
        summary: rawData.summary,
        constituencies
      };

      this.logInfo('AnalyticsService: PC age-wise demographic retrieved successfully', {
        totalConstituencies: constituencies.length,
        totalSample: rawData.summary.total_sample
      });

      return response;
    } catch (error) {
      this.handleServiceError(error, 'Error getting PC age-wise demographic:');
    }
  }

  async getProgressReport(filters: IProgressReportFilters): Promise<IProgressReport> {
    try {
      this.logInfo('AnalyticsService: Getting progress report', { filters });
      const progressReport = await this.analyticsRepository.getProgressReport(filters);
      this.logInfo('AnalyticsService: Progress report retrieved successfully');
      return progressReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting progress report:');
      
    }
  }

  async getRejectReport(filters: IRejectReportFilters): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting reject report', { filters });
      const rejectReport = await this.analyticsRepository.getRejectReport(filters);
      this.logInfo('AnalyticsService: Reject report retrieved successfully');
      return rejectReport;
    } catch (error) {
      this.handleServiceError(error, 'Error getting reject report:');
      
    }
  }

  async getSampleSizeSetting(): Promise<ISampleSizeSetting[]> {
    try {
      this.logInfo('AnalyticsService: Getting sample size setting');
      const sampleSizeSetting = await this.analyticsRepository.getSampleSizeSetting();
      this.logInfo('AnalyticsService: Sample size setting retrieved successfully');
      return sampleSizeSetting;
    } catch (error) {
      this.handleServiceError(error, 'Error getting sample size setting:');
      
    }
  }

  async getSurveyDatesSetting(): Promise<ISurveyDatesSetting[]> {
    try {
      this.logInfo('AnalyticsService: Getting survey dates setting');
      const surveyDatesSetting = await this.analyticsRepository.getSurveyDatesSetting();
      this.logInfo('AnalyticsService: Survey dates setting retrieved successfully');
      return surveyDatesSetting;
    } catch (error) {
      this.handleServiceError(error, 'Error getting survey dates setting:');
      
    }
  }

  async getProjectThemeSetting(): Promise<IProjectThemeSetting[]> {
    try {
      this.logInfo('AnalyticsService: Getting project theme setting');
      const projectThemeSetting = await this.analyticsRepository.getProjectThemeSetting();
      this.logInfo('AnalyticsService: Project theme setting retrieved successfully');
      return projectThemeSetting;
    } catch (error) {
      this.handleServiceError(error, 'Error getting project theme setting:');
      
    }
  }

  async getQuestionTypeSetting(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting question type setting');
      const questionTypeSetting = await this.analyticsRepository.getQuestionTypeSetting();
      this.logInfo('AnalyticsService: Question type setting retrieved successfully');
      return questionTypeSetting;
    } catch (error) {
      this.handleServiceError(error, 'Error getting question type setting:');
      
    }
  }


  // Utility Methods for Reports
  async getACListForDropdown(agencyId: number = 1): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting AC list for dropdown', { agencyId });
      const acList = await this.analyticsRepository.getACListForDropdown(agencyId);
      this.logInfo('AnalyticsService: AC list retrieved successfully', { 
        count: Object.keys(acList).length 
      });
      return acList;
    } catch (error) {
      this.handleServiceError(error, 'Error getting AC list for dropdown:');
    }
  }

  async getAgencyList(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting agency list');
      const agencyList = await this.analyticsRepository.getAgencyList();
      this.logInfo('AnalyticsService: Agency list retrieved successfully', { 
        count: Object.keys(agencyList).length 
      });
      return agencyList;
    } catch (error) {
      this.handleServiceError(error, 'Error getting agency list:');
    }
  }
}
