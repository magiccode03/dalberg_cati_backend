import { logger } from '@/utils/logger';
import { executeAnalyticsQuery } from '@/database/analytics';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Settings Service
 * Handles all business logic for settings-related operations
 */
export class SettingsService {
  /**
   * Get sample size settings from survey_setting table
   */
  static async getSampleSizeSettings(): Promise<any[]> {
    try {
      logger.info('Fetching sample size settings from database');

      const query = `
        SELECT 
          id,
          total_sample,
          ac_sample,
          pollingstation_sample,
          pollingstation_overdraft_limit,
          enumerator_sample,
          female_quota,
          ps_cricle_radius
        FROM survey_setting
        ORDER BY updated_at DESC
      `;

      const sampleSettings = await executeAnalyticsQuery(query, []);

      logger.info('Sample size settings retrieved successfully', { 
        count: sampleSettings.length 
      });

      return sampleSettings;
    } catch (error) {
      logger.error('Error fetching sample size settings:', { error });
      throw error;
    }
  }

  /**
   * Get survey dates settings from survey_setting table
   */
  static async getSurveyDatesSettings(): Promise<any[]> {
    try {
      logger.info('Fetching survey dates settings from database');

      const query = `
        SELECT 
          id,
          survey_start_date,
          survey_end_date
        FROM survey_setting
        ORDER BY updated_at DESC
      `;

      const surveyDatesSettings = await executeAnalyticsQuery(query, []);

      logger.info('Survey dates settings retrieved successfully', { 
        count: surveyDatesSettings.length 
      });

      return surveyDatesSettings;
    } catch (error) {
      logger.error('Error fetching survey dates settings:', { error });
      throw error;
    }
  }

  /**
   * Get project themes settings from survey_setting table
   */
  static async getProjectThemeSettings(): Promise<any[]> {
    try {
      logger.info('Fetching project themes settings from database');

      const query = `
        SELECT 
          id,
          qc_theme,
          client_theme,
          pmt_theme,
          quality_theme
        FROM survey_setting
        ORDER BY updated_at DESC
      `;

      const projectThemeSettings = await executeAnalyticsQuery(query, []);

      logger.info('Project themes settings retrieved successfully', { 
        count: projectThemeSettings.length 
      });

      return projectThemeSettings;
    } catch (error) {
      logger.error('Error fetching project themes settings:', { error });
      throw error;
    }
  }

  /**
   * Get question type settings from JSON file
   */
  static async getQuestionTypeSettings(): Promise<any[]> {
    try {
      logger.info('Fetching question type settings from file');

      const questionTypeFilePath = path.join(process.cwd(), 'downloads', 'question_type.json');
      
      let jsonData = '';
      let updatedAt = null;
      
      // Check if file exists and read it
      if (fs.existsSync(questionTypeFilePath)) {
        try {
          const fileContent = fs.readFileSync(questionTypeFilePath, 'utf8');
          const parsedData = JSON.parse(fileContent);
          jsonData = JSON.stringify(parsedData, null, 2); // Pretty print like PHP
          updatedAt = fs.statSync(questionTypeFilePath).mtime.toISOString();
        } catch (fileError) {
          logger.error('Error reading question type file:', { error: fileError });
          jsonData = '{}'; // Return empty JSON if file is corrupted
        }
      } else {
        logger.warn('Question type file not found:', { path: questionTypeFilePath });
        jsonData = '{}'; // Return empty JSON if file doesn't exist
      }

      // Return response in the format: {id, json_data}
      const response = {
        id: 1, // Static ID since it's file-based
        json_data: jsonData
      };

      logger.info('Question type settings retrieved successfully', { 
        fileExists: fs.existsSync(questionTypeFilePath),
        dataLength: jsonData.length
      });

      return [response];
    } catch (error) {
      logger.error('Error fetching question type settings:', { 
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }

  /**
   * Get report days options (static data)
   */
  static getReportDaysOptions(): { [key: string]: string } {
    logger.info('Retrieving report days options');

    return {
      'all': 'All',
      'today': 'Today',
      'yesterday': 'Yesterday',
      'dby': 'Day Before Yesterday',
      'l3': 'Last 3 Days',
      'l7': 'Last 7 Days',
      'l15': 'Last 15 Days',
      'currentmonth': 'Current Month',
      'custom': 'Custom Date'
    };
  }

  /**
   * Get report level options (static data)
   */
  static getReportLevelOptions(): { [key: string]: string } {
    logger.info('Retrieving report level options');

    return {
      0: 'All',
      'ac': 'Ac Level',
      'interviewer': 'Interviewer Level',
      'polingstation': 'Poling Station Level'
    };
  }

  /**
   * Get quality report status list options (static data)
   */
  static getQualityReportStatusListOptions(): { [key: string]: string } {
    logger.info('Retrieving quality report status list options');

    return {
      'autorejectstatus': 'System Fail',
      'shortinterviewstatus': 'System Fail : Short Interview',
      'duplicatemobilenumberstatus': 'System Fail: Duplicate Mobile Number',
      'noaudionomobilestatus': 'System Fail: No Auido',
      'gpsrejectedstatus': 'GPS Check Fail',
      'autorejectedstatus': 'Audio QC Fail',
      'rtastatus': 'N+W+RTA Rejected (Manually)'
    };
  }

  /**
   * Get AC codes from master_ac table
   */
  static async getAcCodes(agencyId: number = 4): Promise<number[]> {
    try {
      logger.info('Fetching AC codes from master_ac table', { agencyId });

      const acCodesQuery = `SELECT ac_code FROM master_ac WHERE ac_code != 0 AND agency_id = ?`;
      const acCodesResults = await executeAnalyticsQuery(acCodesQuery, [agencyId]);
      const acCodes = acCodesResults.map((row: any) => row.ac_code);
      
      logger.info('AC codes retrieved successfully', { 
        acCodesCount: acCodes.length,
        sampleAcCodes: acCodes.slice(0, 5),
        agencyId
      });

      return acCodes;
    } catch (error) {
      logger.error('Error fetching AC codes:', { error, agencyId });
      throw error;
    }
  }

  /**
   * Get interviewers list from interview table
   */
  static async getInterviewersList(reportDays?: string, agencyId: number = 4): Promise<{ [key: string]: string }> {
    try {
      logger.info('Fetching interviewers list', { reportDays, agencyId });

      // First, let's check if there's any data in the interview table
      const testQuery = `SELECT COUNT(*) as total FROM interview WHERE agency_id = ?`;
      const testResults = await executeAnalyticsQuery(testQuery, [agencyId]);
      logger.info('Interview table test query', { 
        totalRecords: (testResults[0] as any)?.total,
        agencyId
      });

      // Get AC codes
      const acCodes = await this.getAcCodes(agencyId);

      // Build query exactly like Yii2 - no report_level filter
      let query = `
        SELECT DISTINCT i.interviewer_id
        FROM interview i
        WHERE i.agency_id = ?
      `;

      const params: any[] = [agencyId];

      // Add report days filter if provided
      if (reportDays) {
        query += ' AND i.report_days = ?';
        params.push(reportDays);
      }

      // Add AC code filter exactly like Yii2: andWhere(['IN', 'ac_code', $ac_codes])
      if (acCodes.length > 0) {
        const placeholders = acCodes.map(() => '?').join(',');
        query += ` AND i.ac_code IN (${placeholders})`;
        params.push(...acCodes);
      }

      logger.info('Final query for interviewers', { 
        query,
        params: params.slice(0, 5), // Log first 5 params to avoid huge logs
        totalParams: params.length
      });

      // Execute query using the analytics database
      const results = await executeAnalyticsQuery(query, params);

      logger.info('Interviewers query executed', { 
        resultCount: results.length,
        sampleResults: results.slice(0, 3)
      });

      // Convert to key-value mapping like Yii2 ArrayHelper::map
      const interviewersMap: { [key: string]: string } = {};
      results.forEach((item: any) => {
        if (item.interviewer_id) {
          interviewersMap[item.interviewer_id] = item.interviewer_id;
        }
      });

      logger.info('Interviewers list retrieved successfully', { 
        count: Object.keys(interviewersMap).length,
        reportDays
      });

      return interviewersMap;
    } catch (error) {
      logger.error('Error fetching interviewers list:', { 
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }

  /**
   * Get supervisors list from interview table
   */
  static async getSupervisorsList(reportDays?: string, agencyId: number = 4): Promise<{ [key: string]: string }> {
    try {
      logger.info('Fetching supervisors list', { reportDays, agencyId });

      // Get AC codes
      const acCodes = await this.getAcCodes(agencyId);

      // Build query exactly like Yii2 - no report_level filter
      let query = `
        SELECT DISTINCT i.supervisor_id
        FROM interview i
        WHERE i.agency_id = ?
      `;

      const params: any[] = [agencyId];

      // Add report days filter if provided
      if (reportDays) {
        query += ' AND i.report_days = ?';
        params.push(reportDays);
      }

      // Add AC code filter exactly like Yii2: andWhere(['IN', 'ac_code', $ac_codes])
      if (acCodes.length > 0) {
        const placeholders = acCodes.map(() => '?').join(',');
        query += ` AND i.ac_code IN (${placeholders})`;
        params.push(...acCodes);
      }

      logger.info('Final query for supervisors', { 
        query,
        params: params.slice(0, 5), // Log first 5 params to avoid huge logs
        totalParams: params.length
      });

      // Execute query using the analytics database
      const results = await executeAnalyticsQuery(query, params);

      logger.info('Supervisors query executed', { 
        resultCount: results.length,
        sampleResults: results.slice(0, 3)
      });

      // Convert to key-value mapping like Yii2 ArrayHelper::map
      const supervisorsMap: { [key: string]: string } = {};
      results.forEach((item: any) => {
        if (item.supervisor_id) {
          supervisorsMap[item.supervisor_id] = item.supervisor_id;
        }
      });

      logger.info('Supervisors list retrieved successfully', { 
        count: Object.keys(supervisorsMap).length,
        reportDays
      });

      return supervisorsMap;
    } catch (error) {
      logger.error('Error fetching supervisors list:', { 
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }

  /**
   * Get broadcast log details for today
   */
  static async getBroadcastLogDetails(): Promise<any> {
    try {
      logger.info('Fetching broadcast log details for today');

      const query = `
        SELECT 
          id,
          broadcast_log_id,
          server_id,
          voice_broadcast_announcement_id,
          call_currentRetryCount,
          created_at
        FROM broadcast_log_detail
        WHERE DATE(created_at) = CURDATE()
        ORDER BY created_at DESC
      `;

      const results = await executeAnalyticsQuery<any>(query);

      const responseData = {
        broadcast_logs: results,
        total_logs: results.length,
        date: new Date().toISOString().split('T')[0]
      };

      logger.info('Broadcast log details retrieved successfully', { 
        totalLogs: results.length
      });

      return responseData;
    } catch (error) {
      logger.error('Error fetching broadcast log details:', { error });
      throw error;
    }
  }

    /**
   * Get broadcast log for today
   */
    static async getBroadcastLog(): Promise<any> {
      try {
        logger.info('Fetching broadcast log for today');
  
        const query = `
          SELECT 
            id,
            voice_broadcast_announcement_id,
            broadcast_title,
            api_plan_id,
            api_announcement_id,
            api_caller_id,
            created_at
          FROM broadcast_log
          WHERE DATE(created_at) = CURDATE()
          ORDER BY created_at DESC
        `;
  
        const results = await executeAnalyticsQuery<any>(query);
  
        const responseData = {
          broadcast_logs: results,
          total_logs: results.length,
          date: new Date().toISOString().split('T')[0]
        };
  
        logger.info('Broadcast log retrieved successfully', { 
          totalLogs: results.length
        });
  
        return responseData;
      } catch (error) {
        logger.error('Error fetching broadcast log:', { error });
        throw error;
      }
    }
}
