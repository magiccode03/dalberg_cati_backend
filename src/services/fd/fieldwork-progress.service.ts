/**
 * Fieldwork Progress Service
 * Based on fieldwork_progress.md documentation
 */

import { FieldworkProgressRepository } from '@/repositories/fd/fieldwork-progress.repository';
import { 
  IFieldworkProgressFilters,
  IFieldworkProgressResponse,
  IMainDashboardResponse,
  IPCProgressResponse,
  IPCDrillDownResponse,
  IDistrictProgressResponse,
  IDistrictDrillDownResponse,
  IZoneProgressResponse,
  IZoneDrillDownResponse,
  IACProgressResponse,
  IACDrillDownResponse,
  ISummaryTiles,
  IProgressCharts,
  IACProgressCharts,
  IPCProgressCharts,
  IDistrictProgressCharts,
  IZoneProgressCharts,
  PROGRESS_TYPE_LABELS,
  PROGRESS_SUB_TYPE_LABELS,
  PROGRESS_SUB_TYPE_COLORS,
  PROGRESS_PAGE_MAPPING
} from '@/interfaces/fd/fieldwork-progress.interfaces';
import { logger } from '@/utils/logger';

export class FieldworkProgressService {
  private repository: FieldworkProgressRepository;

  constructor() {
    this.repository = new FieldworkProgressRepository();
  }

  /**
   * Get fieldwork progress data based on filters
   */
  async getFieldworkProgress(filters: IFieldworkProgressFilters): Promise<IFieldworkProgressResponse> {
    logger.info('FieldworkProgressService: Processing fieldwork progress request', { filters });

    try {
      // Main dashboard (no parameters)
      if (!filters.progress_type && !filters.progress_page) {
        return await this.getMainDashboard();
      }

      // Route based on progress_type parameter
      switch (filters.progress_type) {
        case 1:
          return await this.getPCProgress(filters);
        case 2:
          return await this.getDistrictProgress(filters);
        case 3:
          return await this.getZoneProgress(filters);
        case 4:
          return await this.getACProgress(filters);
        default:
          throw new Error(`Invalid progress_type: ${filters.progress_type}`);
      }
    } catch (error) {
      logger.error('FieldworkProgressService: Error processing fieldwork progress request', { error: error.message, filters });
      throw error;
    }
  }

  /**
   * Get main dashboard data
   */
  private async getMainDashboard(): Promise<IMainDashboardResponse> {
    logger.info('FieldworkProgressService: Fetching main dashboard data');

    try {
      // Get summary tiles data
      const [stateProgress, totalTarget, totalAttempted, totalAchieved] = await Promise.all([
        this.repository.getStateProgress(),
        this.repository.getTotalTargetSample(),
        this.repository.getTotalInterviewsAttempted(),
        this.repository.getTotalValidUnderQCInterviews()
      ]);

      const summaryTiles: ISummaryTiles = {
        target_sample: totalTarget,
        interviews_attempted: totalAttempted,
        interviews_attempted_percentage: totalTarget > 0 ? Math.round((totalAttempted / totalTarget) * 100) : 0,
        interviews_achieved: totalAchieved,
        interviews_achieved_percentage: totalTarget > 0 ? Math.round((totalAchieved / totalTarget) * 100) : 0
      };

      // Get progress charts data
      const [acProgress, pcProgress, districtProgress, zoneProgress] = await Promise.all([
        this.repository.getACProgressCounts(),
        this.repository.getPCProgressCounts(),
        this.repository.getDistrictProgressCounts(),
        this.repository.getZoneProgressCounts()
      ]);

      const progressCharts: IProgressCharts = {
        ac_progress: acProgress,
        pc_progress: pcProgress,
        district_progress: districtProgress,
        zone_progress: zoneProgress
      };

      return {
        view_type: 'main_dashboard',
        summary_tiles: summaryTiles,
        progress_charts: progressCharts
      };
    } catch (error) {
      logger.error('FieldworkProgressService: Error fetching main dashboard data', { error: error.message });
      throw error;
    }
  }

  /**
   * Get PC progress data
   */
  private async getPCProgress(filters: IFieldworkProgressFilters): Promise<IPCProgressResponse | IPCDrillDownResponse> {
    logger.info('FieldworkProgressService: Fetching PC progress data', { filters });

    try {
      const progressType = filters.progress_type!;
      const progressSubType = filters.progress_sub_type || 4;
      const progressSubTypeCode = filters.progress_sub_type_code;

      // Generate labels and colors
      const progressPage = PROGRESS_PAGE_MAPPING[progressType];
      const progressLabel = `${PROGRESS_TYPE_LABELS[progressType]} (${PROGRESS_SUB_TYPE_LABELS[progressSubType]})`;
      const progressSubTypeLabel = PROGRESS_SUB_TYPE_LABELS[progressSubType];
      const progressBgColorLabel = PROGRESS_SUB_TYPE_COLORS[progressSubType];

      // If drill-down to specific PC
      if (progressSubTypeCode) {
        const [pcDetails, acsInPC] = await Promise.all([
          this.repository.getPCByCode(progressSubTypeCode),
          this.repository.getACsByPC(progressSubTypeCode)
        ]);

        if (!pcDetails) {
          throw new Error(`PC with code ${progressSubTypeCode} not found`);
        }

        return {
          view_type: 'pc_drilldown',
          progress_type: progressType,
          progress_sub_type: progressSubType,
          progress_sub_type_code: progressSubTypeCode,
          progress_page: progressPage,
          progress_label: `${PROGRESS_TYPE_LABELS[progressType]} (${progressSubTypeCode} - ${pcDetails.pc_name})`,
          sub_progress_label: `${PROGRESS_TYPE_LABELS[progressType]} ${progressSubTypeLabel}`,
          sub_model: pcDetails,
          subdata_provider: acsInPC
        };
      }

      // Get PC progress details and counts
      const [pcProgressDetails, pcProgressCounts] = await Promise.all([
        this.repository.getPCProgressDetails(),
        this.repository.getPCProgressCounts()
      ]);

      // Filter by progress sub type if not "All"
      let filteredData = pcProgressDetails;
      if (progressSubType !== 4) {
        filteredData = pcProgressDetails.filter(pc => pc.progress_status === progressSubType);
      }

      // Create progress charts data - only PC progress
      const progressCharts: IPCProgressCharts = {
        pc_progress: pcProgressCounts
      };

      return {
        view_type: 'pc_progress',
        progress_type: progressType,
        progress_sub_type: progressSubType,
        progress_page: progressPage,
        progress_label: progressLabel,
        sub_progress_label: progressLabel,
        progress_sub_type_label: progressSubTypeLabel,
        progress_bg_color_label: progressBgColorLabel,
        progress_charts: progressCharts,
        data_provider: filteredData
      };
    } catch (error) {
      logger.error('FieldworkProgressService: Error fetching PC progress data', { error: error.message, filters });
      throw error;
    }
  }

  /**
   * Get District progress data
   */
  private async getDistrictProgress(filters: IFieldworkProgressFilters): Promise<IDistrictProgressResponse | IDistrictDrillDownResponse> {
    logger.info('FieldworkProgressService: Fetching District progress data', { filters });

    try {
      const progressType = filters.progress_type!;
      const progressSubType = filters.progress_sub_type || 4;
      const progressSubTypeCode = filters.progress_sub_type_code;

      // Generate labels and colors
      const progressPage = PROGRESS_PAGE_MAPPING[progressType];
      const progressLabel = `${PROGRESS_TYPE_LABELS[progressType]} (${PROGRESS_SUB_TYPE_LABELS[progressSubType]})`;
      const progressSubTypeLabel = PROGRESS_SUB_TYPE_LABELS[progressSubType];
      const progressBgColorLabel = PROGRESS_SUB_TYPE_COLORS[progressSubType];

      // If drill-down to specific District
      if (progressSubTypeCode) {
        const [districtDetails, acsInDistrict] = await Promise.all([
          this.repository.getDistrictByCode(progressSubTypeCode),
          this.repository.getACsByDistrict(progressSubTypeCode)
        ]);

        if (!districtDetails) {
          throw new Error(`District with code ${progressSubTypeCode} not found`);
        }

        return {
          view_type: 'district_drilldown',
          progress_type: progressType,
          progress_sub_type: progressSubType,
          progress_sub_type_code: progressSubTypeCode,
          progress_page: progressPage,
          progress_label: `${PROGRESS_TYPE_LABELS[progressType]} (${progressSubTypeCode} - ${districtDetails.district})`,
          sub_progress_label: `${PROGRESS_TYPE_LABELS[progressType]} ${progressSubTypeLabel}`,
          sub_model: districtDetails,
          subdata_provider: acsInDistrict
        };
      }

      // Get District progress details and counts
      const [districtProgressDetails, districtProgressCounts] = await Promise.all([
        this.repository.getDistrictProgressDetails(),
        this.repository.getDistrictProgressCounts()
      ]);

      // Filter by progress sub type if not "All"
      let filteredData = districtProgressDetails;
      if (progressSubType !== 4) {
        filteredData = districtProgressDetails.filter(district => district.progress_status === progressSubType);
      }

      // Create progress charts data - only District progress
      const progressCharts: IDistrictProgressCharts = {
        district_progress: districtProgressCounts
      };

      return {
        view_type: 'district_progress',
        progress_type: progressType,
        progress_sub_type: progressSubType,
        progress_page: progressPage,
        progress_label: progressLabel,
        sub_progress_label: progressLabel,
        progress_sub_type_label: progressSubTypeLabel,
        progress_bg_color_label: progressBgColorLabel,
        progress_charts: progressCharts,
        data_provider: filteredData
      };
    } catch (error) {
      logger.error('FieldworkProgressService: Error fetching District progress data', { error: error.message, filters });
      throw error;
    }
  }

  /**
   * Get Zone progress data
   */
  private async getZoneProgress(filters: IFieldworkProgressFilters): Promise<IZoneProgressResponse | IZoneDrillDownResponse> {
    logger.info('FieldworkProgressService: Fetching Zone progress data', { filters });

    try {
      const progressType = filters.progress_type!;
      const progressSubType = filters.progress_sub_type || 4;
      const progressSubTypeCode = filters.progress_sub_type_code;

      // Generate labels and colors
      const progressPage = PROGRESS_PAGE_MAPPING[progressType];
      const progressLabel = `${PROGRESS_TYPE_LABELS[progressType]} (${PROGRESS_SUB_TYPE_LABELS[progressSubType]})`;
      const progressSubTypeLabel = PROGRESS_SUB_TYPE_LABELS[progressSubType];
      const progressBgColorLabel = PROGRESS_SUB_TYPE_COLORS[progressSubType];

      // If drill-down to specific Zone
      if (progressSubTypeCode) {
        const [zoneDetails, districtsInZone] = await Promise.all([
          this.repository.getZoneByCode(progressSubTypeCode),
          this.repository.getDistrictsByZone(progressSubTypeCode)
        ]);

        if (!zoneDetails) {
          throw new Error(`Zone with code ${progressSubTypeCode} not found`);
        }

        return {
          view_type: 'zone_drilldown',
          progress_type: progressType,
          progress_sub_type: progressSubType,
          progress_sub_type_code: progressSubTypeCode,
          progress_page: progressPage,
          progress_label: `${PROGRESS_TYPE_LABELS[progressType]} (${progressSubTypeCode} - ${zoneDetails.region_name})`,
          sub_progress_label: `${PROGRESS_TYPE_LABELS[progressType]} ${progressSubTypeLabel}`,
          sub_model: zoneDetails,
          subdata_provider: districtsInZone
        };
      }

      // Get Zone progress details and counts
      const [zoneProgressDetails, zoneProgressCounts] = await Promise.all([
        this.repository.getZoneProgressDetails(),
        this.repository.getZoneProgressCounts()
      ]);

      // Filter by progress sub type if not "All"
      let filteredData = zoneProgressDetails;
      if (progressSubType !== 4) {
        filteredData = zoneProgressDetails.filter(zone => zone.progress_status === progressSubType);
      }

      // Create progress charts data - only Zone progress
      const progressCharts: IZoneProgressCharts = {
        zone_progress: zoneProgressCounts
      };

      return {
        view_type: 'zone_progress',
        progress_type: progressType,
        progress_sub_type: progressSubType,
        progress_page: progressPage,
        progress_label: progressLabel,
        sub_progress_label: progressLabel,
        progress_sub_type_label: progressSubTypeLabel,
        progress_bg_color_label: progressBgColorLabel,
        progress_charts: progressCharts,
        data_provider: filteredData
      };
    } catch (error) {
      logger.error('FieldworkProgressService: Error fetching Zone progress data', { error: error.message, filters });
      throw error;
    }
  }

  /**
   * Get AC progress data
   */
  private async getACProgress(filters: IFieldworkProgressFilters): Promise<IACProgressResponse | IACDrillDownResponse> {
    logger.info('FieldworkProgressService: Fetching AC progress data', { filters });

    try {
      const progressType = filters.progress_type!;
      const progressSubType = filters.progress_sub_type || 4;
      const progressSubTypeCode = filters.progress_sub_type_code;

      // Generate labels and colors
      const progressPage = PROGRESS_PAGE_MAPPING[progressType];
      const progressLabel = `${PROGRESS_TYPE_LABELS[progressType]} (${PROGRESS_SUB_TYPE_LABELS[progressSubType]})`;
      const progressSubTypeLabel = PROGRESS_SUB_TYPE_LABELS[progressSubType];
      const progressBgColorLabel = PROGRESS_SUB_TYPE_COLORS[progressSubType];

      // If drill-down to specific AC
      if (progressSubTypeCode) {
        const [acDetails, pollingStationsInAC] = await Promise.all([
          this.repository.getACProgressDetails().then(acs => acs.find(ac => ac.ac_code.toString() === progressSubTypeCode)),
          this.repository.getPollingStationProgress(progressSubTypeCode)
        ]);

        if (!acDetails) {
          throw new Error(`AC with code ${progressSubTypeCode} not found`);
        }

        return {
          view_type: 'ac_drilldown',
          progress_type: progressType,
          progress_sub_type: progressSubType,
          progress_sub_type_code: progressSubTypeCode,
          progress_page: progressPage,
          progress_label: `${PROGRESS_TYPE_LABELS[progressType]} (${progressSubTypeCode} - ${acDetails.ac_name})`,
          sub_progress_label: `${PROGRESS_TYPE_LABELS[progressType]} ${progressSubTypeLabel}`,
          sub_model: acDetails,
          subdata_provider: pollingStationsInAC
        };
      }

      // Get AC progress details and counts
      const [acProgressDetails, acProgressCounts] = await Promise.all([
        this.repository.getACProgressDetails(),
        this.repository.getACProgressCounts()
      ]);

      // Filter by progress sub type if not "All"
      let filteredData = acProgressDetails;
      if (progressSubType !== 4) {
        filteredData = acProgressDetails.filter(ac => ac.progress_status === progressSubType);
      }

      // Create progress charts data - only AC progress
      const progressCharts: IACProgressCharts = {
        ac_progress: acProgressCounts
      };

      return {
        view_type: 'ac_progress',
        progress_type: progressType,
        progress_sub_type: progressSubType,
        progress_page: progressPage,
        progress_label: progressLabel,
        sub_progress_label: progressLabel,
        progress_sub_type_label: progressSubTypeLabel,
        progress_bg_color_label: progressBgColorLabel,
        progress_charts: progressCharts,
        data_provider: filteredData
      };
    } catch (error) {
      logger.error('FieldworkProgressService: Error fetching AC progress data', { error: error.message, filters });
      throw error;
    }
  }

  /**
   * Get daily progress data for line chart
   */
  async getDailyProgressData() {
    logger.info('FieldworkProgressService: Fetching daily progress data');

    try {
      return await this.repository.getDailyProgressData();
    } catch (error) {
      logger.error('FieldworkProgressService: Error fetching daily progress data', { error: error.message });
      throw error;
    }
  }
}
