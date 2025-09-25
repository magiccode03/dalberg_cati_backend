import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';

/**
 * Settings Controller
 * PRIMARY USED IN PMT DASHBOARD - Settings, configuration, and utility endpoints
 */

/**
 * @swagger
 * /api/setting/sample:
 *   get:
 *     summary: Get sample size settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sample size settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       total_sample:
 *                         type: integer
 *                         description: Total sample size
 *                       ac_sample:
 *                         type: integer
 *                         description: AC sample size
 *                       pollingstation_sample:
 *                         type: integer
 *                         description: Polling station sample size
 *                       pollingstation_overdraft_limit:
 *                         type: integer
 *                         description: Polling station overdraft limit
 *                       enumerator_sample:
 *                         type: integer
 *                         description: Enumerator sample size
 *                       female_quota:
 *                         type: integer
 *                         description: Female quota
 *                       ps_cricle_radius:
 *                         type: integer
 *                         description: PS circle radius
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSampleSizeSetting = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching sample size settings', { 
      userId: req.user?.id 
    });

    // Build the query to get only sample size related fields
    let query = `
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

    // Execute query using the analytics database
    const sampleSettings = await executeAnalyticsQuery(query, []);

    logger.info('Sample size settings retrieved successfully', { 
      userId: req.user?.id, 
      count: sampleSettings.length 
    });

    return ResponseHelper.success(res, sampleSettings as any, 'Sample size settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching sample size settings:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting/dates:
 *   get:
 *     summary: Get survey dates settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Survey dates settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       survey_start_date:
 *                         type: string
 *                         format: date
 *                         description: Survey start date
 *                       survey_end_date:
 *                         type: string
 *                         format: date
 *                         description: Survey end date
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSurveyDatesSetting = async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching survey dates settings');

    // Build the query to get only survey dates related fields
    let query = `
      SELECT 
        id,
        survey_start_date,
        survey_end_date
      FROM survey_setting
      ORDER BY updated_at DESC
    `;

    // Execute query using the analytics database
    const surveyDatesSettings = await executeAnalyticsQuery(query, []);

    logger.info('Survey dates settings retrieved successfully', { 
      count: surveyDatesSettings.length 
    });

    return ResponseHelper.success(res, surveyDatesSettings as any, 'Survey dates settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching survey dates settings:', { error });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting/theme:
 *   get:
 *     summary: Get project themes settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Project themes settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       qc_theme:
 *                         type: string
 *                         description: QC theme
 *                       client_theme:
 *                         type: string
 *                         description: Client theme
 *                       pmt_theme:
 *                         type: string
 *                         description: PMT theme
 *                       quality_theme:
 *                         type: string
 *                         description: Quality theme
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getProjectThemeSetting = async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching project themes settings');

    // Build the query to get only project themes related fields
    let query = `
      SELECT 
        id,
        qc_theme,
        client_theme,
        pmt_theme,
        quality_theme
      FROM survey_setting
      ORDER BY updated_at DESC
    `;

    // Execute query using the analytics database
    const projectThemeSettings = await executeAnalyticsQuery(query, []);

    logger.info('Project themes settings retrieved successfully', { 
      count: projectThemeSettings.length 
    });

    return ResponseHelper.success(res, projectThemeSettings as any, 'Project themes settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching project themes settings:', { error });
    next(error);
  }
};

/**
 * @swagger
 * /api/setting/questiontype:
 *   get:
 *     summary: Get question type for SPSS file settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Question type settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         description: Setting ID
 *                       json_data:
 *                         type: string
 *                         description: Question type JSON data for SPSS file
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQuestionTypeSetting = async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching question type settings');

    // Read from question_type.json file (similar to PHP implementation)
    const fs = require('fs');
    const path = require('path');
    
    // Define the file path (adjust based on your file structure)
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
    // The json_data should contain the actual survey data, not just field definitions
    const response = {
      id: 1, // Static ID since it's file-based
      json_data: jsonData
    };

    logger.info('Question type settings retrieved successfully', { 
      fileExists: fs.existsSync(questionTypeFilePath),
      dataLength: jsonData.length
    });

    return ResponseHelper.success(res, [response], 'Question type settings retrieved successfully');
  } catch (error) {
    logger.error('Error fetching question type settings:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    
    // Return a more specific error response
    return ResponseHelper.error(res, `File error: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
  }
};

/**
 * @swagger
 * /api/reportdays:
 *   get:
 *     summary: Get report days options
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Report days options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getReportDays = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reportDays = {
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

    logger.info('Report days options retrieved successfully');

    return ResponseHelper.success(res, reportDays as any, 'Report days options retrieved successfully');
  } catch (error) {
    logger.error('Error fetching report days options:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch report days options', 500);
  }
};

/**
 * @swagger
 * /api/reportlevel:
 *   get:
 *     summary: Get report level options
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Report level options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getReportLevel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reportLevel = {
      0: 'All',
      'ac': 'Ac Level',
      'interviewer': 'Interviewer Level',
      'polingstation': 'Poling Station Level'
    };

    logger.info('Report level options retrieved successfully');

    return ResponseHelper.success(res, reportLevel as any, 'Report level options retrieved successfully');
  } catch (error) {
    logger.error('Error fetching report level options:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch report level options', 500);
  }
};

/**
 * @swagger
 * /api/qualityreportstatuslist:
 *   get:
 *     summary: Get quality report status list options
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Quality report status list options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getQualityReportStatusList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const qualityReportStatusList = {
      'autorejectstatus': 'System Fail',
      'shortinterviewstatus': 'System Fail : Short Interview',
      'duplicatemobilenumberstatus': 'System Fail: Duplicate Mobile Number',
      'noaudionomobilestatus': 'System Fail: No Auido',
      'gpsrejectedstatus': 'GPS Check Fail',
      'autorejectedstatus': 'Audio QC Fail',
      'rtastatus': 'N+W+RTA Rejected (Manually)'
    };

    logger.info('Quality report status list options retrieved successfully');

    return ResponseHelper.success(res, qualityReportStatusList as any, 'Quality report status list options retrieved successfully');
  } catch (error) {
    logger.error('Error fetching quality report status list options:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch quality report status list options', 500);
  }
};

/**
 * @swagger
 * /api/interviewerslist:
 *   get:
 *     summary: Get interviewers list
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: report_days
 *         schema:
 *           type: string
 *         description: Report days filter
 *     responses:
 *       200:
 *         description: Interviewers list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getInterviewersList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { report_days } = req.query;

    // First, let's check if there's any data in the interview table
    const testQuery = `SELECT COUNT(*) as total FROM interview WHERE agency_id = ?`;
    const testResults = await executeAnalyticsQuery(testQuery, [4]);
    logger.info('Interview table test query', { 
      totalRecords: (testResults[0] as any)?.total,
      agency_id: 4
    });

    // Get AC codes from master_ac table (matching Yii2 logic exactly)
    // Based on MasterAc model: ac_code is array type, has agency_id field
    const acCodesQuery = `SELECT ac_code FROM master_ac WHERE ac_code != 0 AND agency_id = ?`;
    const acCodesResults = await executeAnalyticsQuery(acCodesQuery, [4]);
    const acCodes = acCodesResults.map((row: any) => row.ac_code);
    
    logger.info('AC codes found for interviewers', { 
      acCodesCount: acCodes.length,
      sampleAcCodes: acCodes.slice(0, 5),
      agency_id: 4
    });

    // Build query exactly like Yii2 - no report_level filter
    let query = `
      SELECT DISTINCT i.interviewer_id
      FROM interview i
      WHERE i.agency_id = ?
    `;

    const params: any[] = [4]; // Default agency_id

    // Add report days filter if provided (matching Yii2 reportdaysquery)
    if (report_days) {
      query += ' AND i.report_days = ?';
      params.push(report_days);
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
      report_days,
      interviewersMap
    });

    return ResponseHelper.success(res, interviewersMap as any, 'Interviewers list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching interviewers list:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch interviewers list', 500);
  }
};

/**
 * @swagger
 * /api/supervisorlist:
 *   get:
 *     summary: Get supervisors list
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: report_days
 *         schema:
 *           type: string
 *         description: Report days filter
 *     responses:
 *       200:
 *         description: Supervisors list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: string
 *                 message:
 *                   type: string
 *                 timestamp:
 *                   type: string
 *       500:
 *         description: Server error
 */
export const getSupervisorList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { report_days } = req.query;

    // Get AC codes from master_ac table (matching Yii2 logic exactly)
    // Based on MasterAc model: ac_code is array type, has agency_id field
    const acCodesQuery = `SELECT ac_code FROM master_ac WHERE ac_code != 0 AND agency_id = ?`;
    const acCodesResults = await executeAnalyticsQuery(acCodesQuery, [4]);
    const acCodes = acCodesResults.map((row: any) => row.ac_code);
    
    logger.info('AC codes found for supervisors', { 
      acCodesCount: acCodes.length,
      sampleAcCodes: acCodes.slice(0, 5),
      agency_id: 4
    });

    // Build query exactly like Yii2 - no report_level filter
    let query = `
      SELECT DISTINCT i.supervisor_id
      FROM interview i
      WHERE i.agency_id = ?
    `;

    const params: any[] = [4]; // Default agency_id

    // Add report days filter if provided (matching Yii2 reportdaysquery)
    if (report_days) {
      query += ' AND i.report_days = ?';
      params.push(report_days);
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
      report_days 
    });

    return ResponseHelper.success(res, supervisorsMap as any, 'Supervisors list retrieved successfully');
  } catch (error) {
    logger.error('Error fetching supervisors list:', { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    return ResponseHelper.error(res, 'Failed to fetch supervisors list', 500);
  }
};

/**
 * @swagger
 * /api/broadcast/logdetail:
 *   get:
 *     summary: Get broadcast log details for today (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Broadcast log details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BroadcastLogDetail'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getBroadcastLogDetail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching broadcast log details', { 
      userId: req.user?.id 
    });

    const query = `
      SELECT 
        id,
        broadcast_id,
        message,
        sent_at,
        status,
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

    logger.info('Broadcast log details retrieved successfully', { 
      userId: req.user?.id,
      totalLogs: results.length
    });

    return ResponseHelper.success(res, responseData, 'Broadcast log details retrieved successfully');
  } catch (error) {
    logger.error('Error fetching broadcast log details:', { error, userId: req.user?.id });
    next(error);
  }
};
