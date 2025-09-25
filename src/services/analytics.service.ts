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

  // Placeholder implementations for other methods
  async getAgeWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting age-wise demographic');
      const ageWiseDemographic = await this.analyticsRepository.getAgeWiseDemographic();
      this.logInfo('AnalyticsService: Age-wise demographic retrieved successfully');
      return ageWiseDemographic;
    } catch (error) {
      this.handleServiceError(error, 'Error getting age-wise demographic:');
      
    }
  }

  async getReligionWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting religion-wise demographic');
      const religionWiseDemographic = await this.analyticsRepository.getReligionWiseDemographic();
      this.logInfo('AnalyticsService: Religion-wise demographic retrieved successfully');
      return religionWiseDemographic;
    } catch (error) {
      this.handleServiceError(error, 'Error getting religion-wise demographic:');
      
    }
  }

  async getSocialCategoryWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting social category-wise demographic');
      const socialCategoryWiseDemographic = await this.analyticsRepository.getSocialCategoryWiseDemographic();
      this.logInfo('AnalyticsService: Social category-wise demographic retrieved successfully');
      return socialCategoryWiseDemographic;
    } catch (error) {
      this.handleServiceError(error, 'Error getting social category-wise demographic:');
      
    }
  }

  async getCasteWiseDemographic(): Promise<any> {
    try {
      this.logInfo('AnalyticsService: Getting caste-wise demographic');
      const casteWiseDemographic = await this.analyticsRepository.getCasteWiseDemographic();
      this.logInfo('AnalyticsService: Caste-wise demographic retrieved successfully');
      return casteWiseDemographic;
    } catch (error) {
      this.handleServiceError(error, 'Error getting caste-wise demographic:');
      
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
}
