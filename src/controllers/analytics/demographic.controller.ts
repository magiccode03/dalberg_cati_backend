import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { AnalyticsService } from '@/services/analytics.service';
import { AgencyFilterService } from '@/services/agency-filter.service';

/**
 * Demographic Controller
 * PRIMARY USED IN PMT DASHBOARD - Demographic analytics by gender, age, religion, social category, caste
 */

// Initialize services
const analyticsService = new AnalyticsService();
const agencyFilterService = new AgencyFilterService();

/**
 * @swagger
 * /api/demographic/genderwise:
 *   get:
 *     summary: Get gender-wise demographic data (PRIMARY USED IN PMT DASHBOARD)
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID to filter data (optional, overrides selected agency)
 *         example: 1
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

    // Get agency_id from query parameter or selected agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = req.user?.role_id === 3 && req.user?.role_name === 'ppm';
    const userAgencyId = req.user?.agency || null;

    // For agency filtering: use queryAgencyId if provided, otherwise use selectedAgencyId, 
    // and if that's null, use userAgencyId for non-PPM users
    const agencyIdForFiltering = queryAgencyId || selectedAgencyId || (!isPpmUser ? userAgencyId : null);

    // Use service layer for business logic with agency filtering
    const response = await analyticsService.getGenderWiseDemographic(agencyIdForFiltering, isPpmUser);

    logger.info('Gender-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample_achieved,
      agencyIdForFiltering,
      isPpmUser,
      userAgencyId,
      selectedAgencyId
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
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID to filter data (optional, overrides selected agency)
 *         example: 1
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

    // Get agency_id from query parameter or selected agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = req.user?.role_id === 3 && req.user?.role_name === 'ppm';
    const userAgencyId = req.user?.agency || null;

    // For agency filtering: use queryAgencyId if provided, otherwise use selectedAgencyId, 
    // and if that's null, use userAgencyId for non-PPM users
    const agencyIdForFiltering = queryAgencyId || selectedAgencyId || (!isPpmUser ? userAgencyId : null);

    // Use service layer for business logic with agency filtering
    const response = await analyticsService.getAgeWiseDemographic(agencyIdForFiltering, isPpmUser);

    logger.info('Age-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample_achieved,
      agencyIdForFiltering,
      isPpmUser,
      userAgencyId,
      selectedAgencyId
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
 *     summary: Get religion-wise demographic analysis (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Provides religion-wise demographic analysis showing the proportion of different religious groups 
 *       in survey samples compared to their population representation. Calculates sample percentages 
 *       for Hindu, Muslim, Christian, and Other religions, along with the difference between 
 *       population and sample proportions.
 *       
 *       **Religion Code Mapping:**
 *       - 1 = Hindu
 *       - 2 = Muslim  
 *       - 3 = Christian
 *       - 4+ = Others (Sikh, Buddhist, Jain, Religion Others, Religion Not Stated)
 *       
 *       **Status Constants Used:**
 *       - 10 = Valid, 30 = Received, 40 = Under QC, 50 = GPS Pass, 60 = QC Completed, 70 = Under Re-QC, 80 = Re-QC Completed
 *       
 *       **Key Features:**
 *       - Summary level data with overall population vs sample percentages
 *       - AC-wise breakdown with individual constituency analysis
 *       - Difference calculations for visual highlighting
 *       - Proper rounding to 1 decimal place
 *       - Support for status_client filtering
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID to filter data (optional, overrides selected agency)
 *         example: 1
 *     responses:
 *       200:
 *         description: Religion-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_sample:
 *                           type: number
 *                           description: Total sample achieved across all ACs
 *                           example: 1250
 *                         hindu:
 *                           type: object
 *                           properties:
 *                             population:
 *                               type: number
 *                               description: Population percentage for Hindu
 *                               example: 75.2
 *                             sample:
 *                               type: number
 *                               description: Sample percentage for Hindu
 *                               example: 78.4
 *                             difference:
 *                               type: number
 *                               description: Absolute difference between population and sample
 *                               example: 3.2
 *                         muslim:
 *                           type: object
 *                           properties:
 *                             population:
 *                               type: number
 *                               example: 18.5
 *                             sample:
 *                               type: number
 *                               example: 16.8
 *                             difference:
 *                               type: number
 *                               example: 1.7
 *                         christian:
 *                           type: object
 *                           properties:
 *                             population:
 *                               type: number
 *                               example: 4.1
 *                             sample:
 *                               type: number
 *                               example: 3.2
 *                             difference:
 *                               type: number
 *                               example: 0.9
 *                         others:
 *                           type: object
 *                           properties:
 *                             population:
 *                               type: number
 *                               example: 2.2
 *                             sample:
 *                               type: number
 *                               example: 1.6
 *                             difference:
 *                               type: number
 *                               example: 0.6
 *                     ac_data:
 *                       type: array
 *                       description: AC-wise religion demographic data
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: number
 *                             example: 1
 *                           ac_name:
 *                             type: string
 *                             example: "AC Name 1"
 *                           sample_achieved:
 *                             type: number
 *                             example: 45
 *                           hindu:
 *                             type: object
 *                             properties:
 *                               population:
 *                                 type: number
 *                                 example: 80.5
 *                               sample:
 *                                 type: number
 *                                 example: 82.2
 *                               difference:
 *                                 type: number
 *                                 example: 1.7
 *                           muslim:
 *                             type: object
 *                             properties:
 *                               population:
 *                                 type: number
 *                                 example: 15.2
 *                               sample:
 *                                 type: number
 *                                 example: 13.3
 *                               difference:
 *                                 type: number
 *                                 example: 1.9
 *                           christian:
 *                             type: object
 *                             properties:
 *                               population:
 *                                 type: number
 *                                 example: 3.1
 *                               sample:
 *                                 type: number
 *                                 example: 2.2
 *                               difference:
 *                                 type: number
 *                                 example: 0.9
 *                           others:
 *                             type: object
 *                             properties:
 *                               population:
 *                                 type: number
 *                                 example: 1.2
 *                               sample:
 *                                 type: number
 *                                 example: 2.3
 *                               difference:
 *                                 type: number
 *                                 example: 1.1
 *                 message:
 *                   type: string
 *                   example: "Religion-wise demographic data retrieved successfully"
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
export const getReligionWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching religion-wise demographic data', { userId: req.user?.id });

    // Get agency_id from query parameter or selected agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = req.user?.role_id === 3 && req.user?.role_name === 'ppm';
    const userAgencyId = req.user?.agency || null;

    // For agency filtering: use queryAgencyId if provided, otherwise use selectedAgencyId, 
    // and if that's null, use userAgencyId for non-PPM users
    const agencyIdForFiltering = queryAgencyId || selectedAgencyId || (!isPpmUser ? userAgencyId : null);

    // Use service layer for business logic with agency filtering
    const response = await analyticsService.getReligionWiseDemographic(agencyIdForFiltering, isPpmUser);

    logger.info('Religion-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.ac_data.length,
      totalSample: response.summary.total_sample,
      agencyIdForFiltering,
      isPpmUser,
      userAgencyId,
      selectedAgencyId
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
 *     summary: Get social category-wise demographic analysis (PRIMARY USED IN PMT DASHBOARD)
 *     description: |
 *       Provides social category-wise demographic analysis showing the proportion of different social categories 
 *       (SC, ST, General+OBC) in survey samples compared to their population representation. Calculates sample 
 *       percentages for each social category group, along with the difference between population and sample proportions.
 *       
 *       **Social Category Code Mapping:**
 *       - 1 = SC (Scheduled Caste)
 *       - 2 = ST (Scheduled Tribe)  
 *       - 3 = General+OBC (General + Other Backward Classes)
 *       
 *       **Status Constants Used:**
 *       - 10 = Valid, 30 = Received, 40 = Under QC, 50 = GPS Pass, 60 = QC Completed, 70 = Under Re-QC, 80 = Re-QC Completed
 *       
 *       **Key Features:**
 *       - Summary level data with overall population vs sample percentages
 *       - AC-wise breakdown with individual constituency analysis
 *       - Difference calculations for visual highlighting
 *       - Proper rounding to 1 decimal place
 *       - Support for status_client filtering
 *     tags: [Demographic Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID to filter data (optional, overrides selected agency)
 *         example: 1
 *     responses:
 *       200:
 *         description: Social category-wise demographic data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_sample:
 *                           type: number
 *                           description: Total sample achieved across all ACs
 *                           example: 1250
 *                         sc:
 *                           type: object
 *                           properties:
 *                             population:
 *                               type: number
 *                               description: Population percentage for SC
 *                               example: 18.5
 *                             sample:
 *                               type: number
 *                               description: Sample percentage for SC
 *                               example: 16.8
 *                             difference:
 *                               type: number
 *                               description: Absolute difference between population and sample
 *                               example: 1.7
 *                         st:
 *                           type: object
 *                           properties:
 *                             population:
 *                               type: number
 *                               example: 8.2
 *                             sample:
 *                               type: number
 *                               example: 9.1
 *                             difference:
 *                               type: number
 *                               example: 0.9
 *                         general_obc:
 *                           type: object
 *                           properties:
 *                             population:
 *                               type: number
 *                               example: 73.3
 *                             sample:
 *                               type: number
 *                               example: 74.1
 *                             difference:
 *                               type: number
 *                               example: 0.8
 *                     ac_data:
 *                       type: array
 *                       description: AC-wise social category demographic data
 *                       items:
 *                         type: object
 *                         properties:
 *                           ac_code:
 *                             type: number
 *                             example: 1
 *                           ac_name:
 *                             type: string
 *                             example: "AC Name 1"
 *                           sample_achieved:
 *                             type: number
 *                             example: 45
 *                           sc:
 *                             type: object
 *                             properties:
 *                               population:
 *                                 type: number
 *                                 example: 20.5
 *                               sample:
 *                                 type: number
 *                                 example: 18.2
 *                               difference:
 *                                 type: number
 *                                 example: 2.3
 *                           st:
 *                             type: object
 *                             properties:
 *                               population:
 *                                 type: number
 *                                 example: 12.2
 *                               sample:
 *                                 type: number
 *                                 example: 13.3
 *                               difference:
 *                                 type: number
 *                                 example: 1.1
 *                           general_obc:
 *                             type: object
 *                             properties:
 *                               population:
 *                                 type: number
 *                                 example: 67.3
 *                               sample:
 *                                 type: number
 *                                 example: 68.5
 *                               difference:
 *                                 type: number
 *                                 example: 1.2
 *                 message:
 *                   type: string
 *                   example: "Social category-wise demographic data retrieved successfully"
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
export const getSocialCategoryWiseDemographic = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching social category-wise demographic data', { userId: req.user?.id });

    // Get agency_id from query parameter or selected agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = req.user?.role_id === 3 && req.user?.role_name === 'ppm';
    const userAgencyId = req.user?.agency || null;

    // For agency filtering: use queryAgencyId if provided, otherwise use selectedAgencyId, 
    // and if that's null, use userAgencyId for non-PPM users
    const agencyIdForFiltering = queryAgencyId || selectedAgencyId || (!isPpmUser ? userAgencyId : null);

    // Use service layer for business logic with agency filtering
    const response = await analyticsService.getSocialCategoryWiseDemographic(agencyIdForFiltering, isPpmUser);

    logger.info('Social category-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.ac_data.length,
      totalSample: response.summary.total_sample,
      agencyIdForFiltering,
      isPpmUser,
      userAgencyId,
      selectedAgencyId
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
 *     parameters:
 *       - in: query
 *         name: agency_id
 *         schema:
 *           type: integer
 *         description: Agency ID to filter data (optional, overrides selected agency)
 *         example: 1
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

    // Get agency_id from query parameter or selected agency
    const queryAgencyId = req.query.agency_id ? parseInt(req.query.agency_id as string) : null;
    const selectedAgencyId = queryAgencyId || await agencyFilterService.getSelectedAgencyId(req.user?.id);

    // Check if user is PPM (role_id=3 and role name='ppm')
    const isPpmUser = req.user?.role_id === 3 && req.user?.role_name === 'ppm';
    const userAgencyId = req.user?.agency || null;

    // For agency filtering: use queryAgencyId if provided, otherwise use selectedAgencyId, 
    // and if that's null, use userAgencyId for non-PPM users
    const agencyIdForFiltering = queryAgencyId || selectedAgencyId || (!isPpmUser ? userAgencyId : null);

    // Use service layer for business logic with agency filtering
    const response = await analyticsService.getCasteWiseDemographic(agencyIdForFiltering, isPpmUser);

    logger.info('Caste-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: response.constituencies.length,
      totalSample: response.summary.total_sample_achieved,
      totalCastes: response.summary.total_castes,
      agencyIdForFiltering,
      isPpmUser,
      userAgencyId,
      selectedAgencyId
    });

    return ResponseHelper.success(res, response, 'Caste-wise demographic data retrieved successfully');
  } catch (error) {
    logger.error('Error fetching caste-wise demographic data:', { error, userId: req.user?.id });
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
