import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { SettingsService } from '@/services/settings.service';

/**
 * Settings Controller
 * PRIMARY USED IN PMT DASHBOARD - Settings, configuration, and utility endpoints
 */

/**
 * @swagger
 * /api/setting/sample:
 *   get:
 *     summary: Get sample size settings (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Settings]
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Sample size settings retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SampleSizeSettings'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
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

    const sampleSettings = await SettingsService.getSampleSizeSettings();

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
 *     tags: [Settings]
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Survey dates settings retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SurveyDatesSettings'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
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

    const surveyDatesSettings = await SettingsService.getSurveyDatesSettings();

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
 *     tags: [Settings]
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Project themes settings retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ProjectThemeSettings'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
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

    const projectThemeSettings = await SettingsService.getProjectThemeSettings();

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
 *     tags: [Settings]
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Question type settings retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/QuestionTypeSettings'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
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

    const questionTypeSettings = await SettingsService.getQuestionTypeSettings();

    logger.info('Question type settings retrieved successfully', { 
      count: questionTypeSettings.length
    });

    return ResponseHelper.success(res, questionTypeSettings, 'Question type settings retrieved successfully');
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
 *     summary: Get report days options (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Settings]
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Report days options retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/ReportDaysOptions'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getReportDays = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reportDays = SettingsService.getReportDaysOptions();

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
 *     summary: Get report level options (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Settings]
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Report level options retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/ReportLevelOptions'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getReportLevel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reportLevel = SettingsService.getReportLevelOptions();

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
 *     summary: Get quality report status list options (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Settings]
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Quality report status list options retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/QualityReportStatusListOptions'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getQualityReportStatusList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const qualityReportStatusList = SettingsService.getQualityReportStatusListOptions();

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
 *     summary: Get interviewers list (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Settings]
 *     parameters:
 *       - in: query
 *         name: report_days
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, dby, l3, l7, l15, currentmonth, custom]
 *         description: Report days filter
 *         example: "all"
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Interviewers list retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/InterviewersList'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getInterviewersList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { report_days } = req.query;

    const interviewersMap = await SettingsService.getInterviewersList(report_days as string);

    logger.info('Interviewers list retrieved successfully', { 
      count: Object.keys(interviewersMap).length,
      report_days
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
 *     summary: Get supervisors list (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Settings]
 *     parameters:
 *       - in: query
 *         name: report_days
 *         schema:
 *           type: string
 *           enum: [all, today, yesterday, dby, l3, l7, l15, currentmonth, custom]
 *         description: Report days filter
 *         example: "all"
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Supervisors list retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/SupervisorsList'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSupervisorList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { report_days } = req.query;

    const supervisorsMap = await SettingsService.getSupervisorsList(report_days as string);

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
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Broadcast log details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Broadcast log details retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/BroadcastLogDetail'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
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

    const responseData = await SettingsService.getBroadcastLogDetails();

    logger.info('Broadcast log details retrieved successfully', { 
      userId: req.user?.id,
      totalLogs: responseData.total_logs
    });

    return ResponseHelper.success(res, responseData, 'Broadcast log details retrieved successfully');
  } catch (error) {
    logger.error('Error fetching broadcast log details:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/broadcast/log:
 *   get:
 *     summary: Get broadcast log for today (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Broadcast log retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Broadcast log retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/BroadcastLog'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getBroadcastLog = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching broadcast log', { 
      userId: req.user?.id 
    });

    const responseData = await SettingsService.getBroadcastLog();

    logger.info('Broadcast log retrieved successfully', { 
      userId: req.user?.id,
      totalLogs: responseData.total_logs
    });

    return ResponseHelper.success(res, responseData, 'Broadcast retrieved successfully');
  } catch (error) {
    logger.error('Error fetching broadcast log:', { error, userId: req.user?.id });
    next(error);
  }
};
