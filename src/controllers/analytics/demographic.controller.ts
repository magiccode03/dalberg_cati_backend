import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { AnalyticsService } from '@/services/analytics.service';

/**
 * Demographic Controller
 * PRIMARY USED IN PMT DASHBOARD - Demographic analytics by gender, age, religion, social category, caste
 */

// Initialize service
const analyticsService = new AnalyticsService();

/**
 * @swagger
 * /api/demographic/genderwise:
 *   get:
 *     summary: Get gender-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Gender-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GenderWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getGenderWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching gender-wise demographic data', { userId: req.user?.id });

    // Use service layer for business logic
    const response = await analyticsService.getGenderWiseDemographic();

    logger.info('Gender-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample_achieved
    });

    return ResponseHelper.success(res, response, 'Gender-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching gender-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographic/agewise:
 *   get:
 *     summary: Get age-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Age-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AgeWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getAgeWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching age-wise demographic data', { userId: req.user?.id });

    // Use service layer for business logic
    const response = await analyticsService.getAgeWiseDemographic();

    logger.info('Age-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample_achieved
    });

    return ResponseHelper.success(res, response, 'Age-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching age-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographic/religionwise:
 *   get:
 *     summary: Get religion-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Religion-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReligionWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getReligionWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching religion-wise demographic data', { userId: req.user?.id });

    // Use service layer for business logic
    const response = await analyticsService.getReligionWiseDemographic();

    logger.info('Religion-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample_achieved
    });

    return ResponseHelper.success(res, response, 'Religion-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching religion-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographic/socialcategorywise:
 *   get:
 *     summary: Get social category-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Social category-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SocialCategoryWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getSocialCategoryWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching social category-wise demographic data', { userId: req.user?.id });

    // Use service layer for business logic
    const response = await analyticsService.getSocialCategoryWiseDemographic();

    logger.info('Social category-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample_achieved
    });

    return ResponseHelper.success(res, response, 'Social category-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching social category-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographic/castewise:
 *   get:
 *     summary: Get caste-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Caste-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CasteWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getCasteWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching caste-wise demographic data', { userId: req.user?.id });

    // Use service layer for business logic
    const response = await analyticsService.getCasteWiseDemographic();

    logger.info('Caste-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample_achieved,
      totalCastes: response.summary.total_castes
    });

    return ResponseHelper.success(res, response, 'Caste-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching caste-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographicpc/genderwise:
 *   get:
 *     summary: Get PC-level gender-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [PC Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PC gender-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PCGenderWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getPCGenderWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PC gender-wise demographic data', { userId: req.user?.id });

    // Use service layer for business logic
    const response = await analyticsService.getPCGenderWiseDemographic();

    logger.info('PC gender-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample
    });

    return ResponseHelper.success(res, response, 'PC gender-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PC gender-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/demographicpc/agewise:
 *   get:
 *     summary: Get PC-level age-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [PC Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PC age-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PCAgeWiseDemographic'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getPCAgeWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching PC age-wise demographic data', { userId: req.user?.id });

    // Use service layer for business logic
    const response = await analyticsService.getPCAgeWiseDemographic();

    logger.info('PC age-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample
    });

    return ResponseHelper.success(res, response, 'PC age-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching PC age-wise demographic data:', { error, userId: req.user?.id });
    next(error);
  }
};

/**
 * @swagger
 * /api/test/demographic:
 *   get:
 *     summary: Test demographic queries (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Test]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Demographic test queries executed successfully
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
 *                   type: object
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const testDemographicQueries = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Testing demographic queries', { userId: req.user?.id });

    // Test basic demographic queries using service layer
    const testResults = {
      total_interviews: await analyticsService.getSampleStatistics(),
      gender_distribution: await analyticsService.getGenderWiseDemographic(),
      age_distribution: await analyticsService.getAgeWiseDemographic(),
      religion_distribution: await analyticsService.getReligionWiseDemographic(),
      social_category_distribution: await analyticsService.getSocialCategoryWiseDemographic(),
      caste_distribution: await analyticsService.getCasteWiseDemographic()
    };

    logger.info('Demographic test queries completed successfully', { 
      userId: req.user?.id,
      totalInterviews: testResults.total_interviews.total_interviews_conducted,
      totalValidInterviews: testResults.total_interviews.total_valid_interviews
    });

    return ResponseHelper.success(res, testResults, 'Demographic test queries executed successfully');
  } catch (error) {
    logger.error('Error testing demographic queries:', { error, userId: req.user?.id });
    next(error);
  }
};
