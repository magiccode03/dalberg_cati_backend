/**
 * Fieldwork Progress Repository
 * Based on fieldwork_progress.md documentation
 */

import { executeQuery } from '@/database/mysql';
import { executeAnalyticsQuery } from '@/database/analytics';
import {
  IACProgressRecord,
  IPCProgressRecord,
  IDistrictProgressRecord,
  IZoneProgressRecord,
  IPollingStationProgressRecord,
  IDailyProgressData,
  IProgressStatus
} from '@/interfaces/fd/fieldwork-progress.interfaces';

export class FieldworkProgressRepository {

  /**
   * Get state-level progress (AC with code 0)
   */
  async getStateProgress(): Promise<any> {
    const query = `
      SELECT 
        sample_target,
        interviews_attempted,
        valid_underqc_achived,
        progress_completion_per
      FROM master_ac 
      WHERE ac_code = 0
    `;
    const result = await executeAnalyticsQuery(query);
    return result[0] || null;
  }

  /**
   * Get AC progress counts by status
   */
  // async getACProgressCounts(): Promise<IProgressStatus> {
  //   const query = `
  //     SELECT 
  //       progress_status,
  //       COUNT(*) as count
  //     FROM master_ac 
  //     WHERE ac_code != 0
  //     GROUP BY progress_status
  //   `;
  //   const result = await executeAnalyticsQuery(query) as any[];

  //   const statusCounts: IProgressStatus = {
  //     completed: 0,
  //     in_progress: 0,
  //     yet_to_begin: 0,
  //     total: 0
  //   };

  //   result.forEach(row => {
  //     statusCounts.total += row.count;
  //     switch (row.progress_status) {
  //       case 1:
  //         statusCounts.completed = row.count;
  //         break;
  //       case 2:
  //         statusCounts.in_progress = row.count;
  //         break;
  //       case 3:
  //         statusCounts.yet_to_begin = row.count;
  //         break;
  //     }
  //   });

  //   return statusCounts;
  // }
  async getACProgressCounts(): Promise<IProgressStatus> {
    const query = `
    WITH ac_progress AS (
      SELECT 
        ma.ac_code,
        ma.ac_name,
        ma.agency_id,
        COALESCE(ma.sample_target, 0) AS target_sample,
        COUNT(i.server_id) AS achieved_sample
      FROM master_ac ma
      LEFT JOIN interview i 
        ON ma.ac_code = i.ac_code
       AND i.status IN (10,30,40,50,60,70,80)
      WHERE ma.ac_code != 0
        AND ma.ac_code != 999
        AND (ma.ac_closed = 0 OR ma.ac_closed IS NULL)
      GROUP BY ma.ac_code, ma.ac_name, ma.agency_id, ma.sample_target
    )
    SELECT
      SUM(CASE WHEN achieved_sample >= target_sample THEN 1 ELSE 0 END) AS completed,
      SUM(CASE WHEN achieved_sample >= 10 AND achieved_sample < target_sample THEN 1 ELSE 0 END) AS in_progress,
      SUM(CASE WHEN achieved_sample < 10 THEN 1 ELSE 0 END) AS yet_to_begin
    FROM ac_progress
  `;

    const result = await executeAnalyticsQuery(query) as any[];

    // coerce DB-returned strings to numbers (avoid concatenation)
    const completed = Number(result[0]?.completed) || 0;
    const in_progress = Number(result[0]?.in_progress) || 0;
    const yet_to_begin = Number(result[0]?.yet_to_begin) || 0;

    return {
      completed,
      in_progress,
      yet_to_begin,
      total: completed + in_progress + yet_to_begin
    };
  }


  /**
   * Get individual AC progress details
   */
  async getACProgressDetails(): Promise<IACProgressRecord[]> {
    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        mp.pc_name,
        ma.sample_target,
        ma.interviews_attempted,
        CASE 
          WHEN ma.sample_target > 0 THEN 
            ROUND((ma.interviews_attempted * 100) / ma.sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        ma.valid_underqc_achived,
        ma.progress_completion_per,
        ma.progress_status
      FROM master_ac ma
      LEFT JOIN master_pc mp ON ma.pc_code = mp.pc_code
      WHERE ma.ac_code != 0
      ORDER BY ma.ac_code ASC
    `;
    return await executeAnalyticsQuery(query) as IACProgressRecord[];
  }

  /**
   * Get ACs within specific PC
   */
  async getACsByPC(pcCode: string): Promise<IACProgressRecord[]> {
    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        mp.pc_name,
        ma.sample_target,
        ma.interviews_attempted,
        CASE 
          WHEN ma.sample_target > 0 THEN 
            ROUND((ma.interviews_attempted * 100) / ma.sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        ma.valid_underqc_achived,
        ma.progress_completion_per,
        ma.progress_status
      FROM master_ac ma
      LEFT JOIN master_pc mp ON ma.pc_code = mp.pc_code
      WHERE ma.ac_code != 0 AND ma.pc_code = ?
      ORDER BY ma.ac_code ASC
    `;
    return await executeAnalyticsQuery(query, [pcCode]) as IACProgressRecord[];
  }

  /**
   * Get ACs within specific District
   */
  async getACsByDistrict(districtCode: string): Promise<IACProgressRecord[]> {
    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        mp.pc_name,
        ma.sample_target,
        ma.interviews_attempted,
        CASE 
          WHEN ma.sample_target > 0 THEN 
            ROUND((ma.interviews_attempted * 100) / ma.sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        ma.valid_underqc_achived,
        ma.progress_completion_per,
        ma.progress_status
      FROM master_ac ma
      LEFT JOIN master_pc mp ON ma.pc_code = mp.pc_code
      WHERE ma.ac_code != 0 AND ma.district_code = ?
      ORDER BY ma.ac_code ASC
    `;
    return await executeAnalyticsQuery(query, [districtCode]) as IACProgressRecord[];
  }

  /**
   * Get PC progress counts by status
   */
  async getPCProgressCounts(): Promise<IProgressStatus> {
    const query = `
      SELECT 
        progress_status,
        COUNT(*) as count
      FROM master_pc 
      WHERE pc_code != 0
      GROUP BY progress_status
    `;
    const result = await executeAnalyticsQuery(query) as any[];

    const statusCounts: IProgressStatus = {
      completed: 0,
      in_progress: 0,
      yet_to_begin: 0,
      total: 0
    };

    result.forEach(row => {
      statusCounts.total += row.count;
      switch (row.progress_status) {
        case 1:
          statusCounts.completed = row.count;
          break;
        case 2:
          statusCounts.in_progress = row.count;
          break;
        case 3:
          statusCounts.yet_to_begin = row.count;
          break;
      }
    });

    return statusCounts;
  }

  /**
   * Get individual PC progress details
   */
  async getPCProgressDetails(): Promise<IPCProgressRecord[]> {
    const query = `
      SELECT 
        pc_code,
        pc_name,
        sample_target,
        interviews_attempted,
        CASE 
          WHEN sample_target > 0 THEN 
            ROUND((interviews_attempted * 100) / sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        valid_underqc_achived,
        progress_completion_per,
        progress_status
      FROM master_pc 
      WHERE pc_code != 0
      ORDER BY pc_code ASC
    `;
    return await executeAnalyticsQuery(query) as IPCProgressRecord[];
  }

  /**
   * Get specific PC details
   */
  async getPCByCode(pcCode: string): Promise<IPCProgressRecord | null> {
    const query = `
      SELECT 
        pc_code,
        pc_name,
        sample_target,
        interviews_attempted,
        CASE 
          WHEN sample_target > 0 THEN 
            ROUND((interviews_attempted * 100) / sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        valid_underqc_achived,
        progress_completion_per,
        progress_status
      FROM master_pc 
      WHERE pc_code = ?
    `;
    const result = await executeAnalyticsQuery(query, [pcCode]) as IPCProgressRecord[];
    return result[0] || null;
  }

  /**
   * Get District progress counts by status
   */
  async getDistrictProgressCounts(): Promise<IProgressStatus> {
    const query = `
      SELECT 
        progress_status,
        COUNT(*) as count
      FROM master_district 
      WHERE district_code != 0
      GROUP BY progress_status
    `;
    const result = await executeAnalyticsQuery(query) as any[];

    const statusCounts: IProgressStatus = {
      completed: 0,
      in_progress: 0,
      yet_to_begin: 0,
      total: 0
    };

    result.forEach(row => {
      statusCounts.total += row.count;
      switch (row.progress_status) {
        case 1:
          statusCounts.completed = row.count;
          break;
        case 2:
          statusCounts.in_progress = row.count;
          break;
        case 3:
          statusCounts.yet_to_begin = row.count;
          break;
      }
    });

    return statusCounts;
  }

  /**
   * Get individual District progress details
   */
  async getDistrictProgressDetails(): Promise<IDistrictProgressRecord[]> {
    const query = `
      SELECT 
        district_code,
        district,
        sample_target,
        interviews_attempted,
        CASE 
          WHEN sample_target > 0 THEN 
            ROUND((interviews_attempted * 100) / sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        valid_underqc_achived,
        progress_completion_per,
        progress_status
      FROM master_district 
      WHERE district_code != 0
      ORDER BY district_code ASC
    `;
    return await executeAnalyticsQuery(query) as IDistrictProgressRecord[];
  }

  /**
   * Get specific District details
   */
  async getDistrictByCode(districtCode: string): Promise<IDistrictProgressRecord | null> {
    const query = `
      SELECT 
        district_code,
        district,
        sample_target,
        interviews_attempted,
        CASE 
          WHEN sample_target > 0 THEN 
            ROUND((interviews_attempted * 100) / sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        valid_underqc_achived,
        progress_completion_per,
        progress_status
      FROM master_district 
      WHERE district_code = ?
    `;
    const result = await executeAnalyticsQuery(query, [districtCode]) as IDistrictProgressRecord[];
    return result[0] || null;
  }

  /**
   * Get Districts within specific Zone
   */
  async getDistrictsByZone(zoneCode: string): Promise<IDistrictProgressRecord[]> {
    const query = `
      SELECT 
        md.district_code,
        md.district,
        md.sample_target,
        md.interviews_attempted,
        CASE 
          WHEN md.sample_target > 0 THEN 
            ROUND((md.interviews_attempted * 100) / md.sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        md.valid_underqc_achived,
        md.progress_completion_per,
        md.progress_status
      FROM master_district md
      WHERE md.district_code != 0 
        AND md.district_code IN (
          SELECT district_code 
          FROM master_ac 
          WHERE zone_code = ?
        )
      ORDER BY md.district_code ASC
    `;
    return await executeAnalyticsQuery(query, [zoneCode]) as IDistrictProgressRecord[];
  }

  /**
   * Get Zone progress counts by status
   */
  async getZoneProgressCounts(): Promise<IProgressStatus> {
    const query = `
      SELECT 
        progress_status,
        COUNT(*) as count
      FROM master_region 
      WHERE region_code != 0
      GROUP BY progress_status
    `;
    const result = await executeAnalyticsQuery(query) as any[];

    const statusCounts: IProgressStatus = {
      completed: 0,
      in_progress: 0,
      yet_to_begin: 0,
      total: 0
    };

    result.forEach(row => {
      statusCounts.total += row.count;
      switch (row.progress_status) {
        case 1:
          statusCounts.completed = row.count;
          break;
        case 2:
          statusCounts.in_progress = row.count;
          break;
        case 3:
          statusCounts.yet_to_begin = row.count;
          break;
      }
    });

    return statusCounts;
  }

  /**
   * Get individual Zone progress details
   */
  async getZoneProgressDetails(): Promise<IZoneProgressRecord[]> {
    const query = `
      SELECT 
        region_code,
        region_name,
        sample_target,
        interviews_attempted,
        CASE 
          WHEN sample_target > 0 THEN 
            ROUND((interviews_attempted * 100) / sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        valid_underqc_achived,
        progress_completion_per,
        progress_status
      FROM master_region 
      WHERE region_code != 0
      ORDER BY region_code ASC
    `;
    return await executeAnalyticsQuery(query) as IZoneProgressRecord[];
  }

  /**
   * Get specific Zone details
   */
  async getZoneByCode(zoneCode: string): Promise<IZoneProgressRecord | null> {
    const query = `
      SELECT 
        region_code,
        region_name,
        sample_target,
        interviews_attempted,
        CASE 
          WHEN sample_target > 0 THEN 
            ROUND((interviews_attempted * 100) / sample_target, 0)
          ELSE 0 
        END as interviews_attempted_percentage,
        valid_underqc_achived,
        progress_completion_per,
        progress_status
      FROM master_region 
      WHERE region_code = ?
    `;
    const result = await executeAnalyticsQuery(query, [zoneCode]) as IZoneProgressRecord[];
    return result[0] || null;
  }

  /**
   * Get polling station progress for specific AC
   */
  async getPollingStationProgress(acCode: string): Promise<IPollingStationProgressRecord[]> {
    // First get the polling station sample size from survey_setting
    const sampleSizeQuery = `
      SELECT pollingstation_sample 
      FROM survey_setting 
      WHERE id = 1
      LIMIT 1
    `;
    const sampleSizeResult = await executeAnalyticsQuery(sampleSizeQuery) as any[];
    const sampleSize = sampleSizeResult[0]?.pollingstation_sample || 50;

    const query = `
      SELECT 
        ps.polling_station_no,
        ps.polling_station_name,
        ? as sample_target,
        COUNT(i.server_id) as valid_underqc_achived,
        CASE 
          WHEN ? > 0 THEN 
            ROUND((COUNT(i.server_id) * 100) / ?, 0)
          ELSE 0 
        END as percentage_completion
      FROM master_polling_station ps
      LEFT JOIN interview i ON ps.polling_station_no = i.ps_code 
        AND i.status IN (10, 30, 40, 50, 60, 70, 80)
      WHERE ps.ac_code = ?
        AND (ps.polling_station_no != 0 AND ps.polling_station_no != 999)
      GROUP BY ps.polling_station_no, ps.polling_station_name
      ORDER BY ps.polling_station_no ASC
    `;
    return await executeAnalyticsQuery(query, [sampleSize, sampleSize, sampleSize, acCode]) as IPollingStationProgressRecord[];
  }

  /**
   * Get daily interview progress for line chart
   */
  async getDailyProgressData(): Promise<IDailyProgressData[]> {
    const query = `
      SELECT 
        interview_date,
        SUM(total_interview) as total_interview,
        SUM(valid_interview + underqc_interview) as valid_interview
      FROM enumerator_progress 
      GROUP BY interview_date
      ORDER BY interview_date ASC
    `;
    return await executeAnalyticsQuery(query) as IDailyProgressData[];
  }

  /**
   * Get total target sample across all ACs
   */
  async getTotalTargetSample(): Promise<number> {
    const query = `
      SELECT SUM(sample_target) as total_target
      FROM master_ac 
      WHERE ac_code != 0
    `;
    const result = await executeAnalyticsQuery(query) as any[];
    return result[0]?.total_target || 0;
  }

  /**
   * Get total interviews attempted
   */
  async getTotalInterviewsAttempted(): Promise<number> {
    // const query = `
    //   SELECT SUM(interviews_attempted) as total_attempted
    //   FROM master_ac 
    //   WHERE ac_code != 0
    // `;
    const query = `
      SELECT Count(server_id) as total_attempted
      FROM interview 
    `;
    const result = await executeAnalyticsQuery(query) as any[];
    return result[0]?.total_attempted || 0;
  }

  /**
   * Get total valid under QC interviews achieved
   */
  async getTotalValidUnderQCInterviews(): Promise<number> {
    // const query = `
    //   SELECT SUM(valid_underqc_achived) as total_achieved
    //   FROM master_ac 
    //   WHERE ac_code != 0
    // `;
    const query = `
      SELECT count(*) as total_achieved
      FROM interview
      WHERE status in (10,40)
    `;
    const result = await executeAnalyticsQuery(query) as any[];
    return result[0]?.total_achieved || 0;
  }
}
