import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';

/**
 * Demographic Controller
 * PRIMARY USED IN PMT DASHBOARD - Demographic analytics by gender, age, religion, social category, caste
 */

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

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        ma.male_min_sample,
        ma.female_min_sample,
        COUNT(CASE WHEN i.gender = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as male_covered,
        COUNT(CASE WHEN i.gender = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as female_covered,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name, ma.male_min_sample, ma.female_min_sample
      ORDER BY ma.ac_code
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      male_min_sample: number;
      female_min_sample: number;
      male_covered: number;
      female_covered: number;
      sample_achieved: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_sample_achieved += row.sample_achieved;
      acc.total_male_quota += row.male_min_sample;
      acc.total_female_quota += row.female_min_sample;
      acc.total_male_covered += row.male_covered;
      acc.total_female_covered += row.female_covered;
      return acc;
    }, {
      total_sample_achieved: 0,
      total_male_quota: 0,
      total_female_quota: 0,
      total_male_covered: 0,
      total_female_covered: 0,
      total_male_balance: 0,
      total_female_balance: 0
    });

    summary.total_male_balance = summary.total_male_quota - summary.total_male_covered;
    summary.total_female_balance = summary.total_female_quota - summary.total_female_covered;

    const response = {
      constituencies: results,
      summary
    };

    logger.info('Gender-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length,
      totalSample: summary.total_sample_achieved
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

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        COUNT(CASE WHEN i.age BETWEEN 18 AND 24 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_18_24,
        COUNT(CASE WHEN i.age BETWEEN 25 AND 34 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_25_34,
        COUNT(CASE WHEN i.age BETWEEN 35 AND 44 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_35_44,
        COUNT(CASE WHEN i.age BETWEEN 45 AND 54 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_45_54,
        COUNT(CASE WHEN i.age BETWEEN 55 AND 64 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_55_64,
        COUNT(CASE WHEN i.age >= 65 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_65_plus,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as total_sample
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name
      ORDER BY ma.ac_code
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      age_18_24: number;
      age_25_34: number;
      age_35_44: number;
      age_45_54: number;
      age_55_64: number;
      age_65_plus: number;
      total_sample: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_18_24 += row.age_18_24;
      acc.total_25_34 += row.age_25_34;
      acc.total_35_44 += row.age_35_44;
      acc.total_45_54 += row.age_45_54;
      acc.total_55_64 += row.age_55_64;
      acc.total_65_plus += row.age_65_plus;
      acc.total_sample += row.total_sample;
      return acc;
    }, {
      total_18_24: 0,
      total_25_34: 0,
      total_35_44: 0,
      total_45_54: 0,
      total_55_64: 0,
      total_65_plus: 0,
      total_sample: 0
    });

    const response = {
      constituencies: results,
      summary
    };

    logger.info('Age-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length,
      totalSample: summary.total_sample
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

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        COUNT(CASE WHEN i.religion = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as hindu,
        COUNT(CASE WHEN i.religion = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as muslim,
        COUNT(CASE WHEN i.religion = 3 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as christian,
        COUNT(CASE WHEN i.religion = 4 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sikh,
        COUNT(CASE WHEN i.religion = 5 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as buddhist,
        COUNT(CASE WHEN i.religion = 6 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as jain,
        COUNT(CASE WHEN i.religion = 7 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as other,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as total_sample
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name
      ORDER BY ma.ac_code
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      hindu: number;
      muslim: number;
      christian: number;
      sikh: number;
      buddhist: number;
      jain: number;
      other: number;
      total_sample: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_hindu += row.hindu;
      acc.total_muslim += row.muslim;
      acc.total_christian += row.christian;
      acc.total_sikh += row.sikh;
      acc.total_buddhist += row.buddhist;
      acc.total_jain += row.jain;
      acc.total_other += row.other;
      acc.total_sample += row.total_sample;
      return acc;
    }, {
      total_hindu: 0,
      total_muslim: 0,
      total_christian: 0,
      total_sikh: 0,
      total_buddhist: 0,
      total_jain: 0,
      total_other: 0,
      total_sample: 0
    });

    const response = {
      constituencies: results,
      summary
    };

    logger.info('Religion-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length,
      totalSample: summary.total_sample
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

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        COUNT(CASE WHEN i.social_category = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as general,
        COUNT(CASE WHEN i.social_category = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as obc,
        COUNT(CASE WHEN i.social_category = 3 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sc,
        COUNT(CASE WHEN i.social_category = 4 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as st,
        COUNT(CASE WHEN i.social_category = 5 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as ebc,
        COUNT(CASE WHEN i.social_category = 6 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as minority,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as total_sample
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0
      GROUP BY ma.ac_code, ma.ac_name
      ORDER BY ma.ac_code
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      general: number;
      obc: number;
      sc: number;
      st: number;
      ebc: number;
      minority: number;
      total_sample: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_general += row.general;
      acc.total_obc += row.obc;
      acc.total_sc += row.sc;
      acc.total_st += row.st;
      acc.total_ebc += row.ebc;
      acc.total_minority += row.minority;
      acc.total_sample += row.total_sample;
      return acc;
    }, {
      total_general: 0,
      total_obc: 0,
      total_sc: 0,
      total_st: 0,
      total_ebc: 0,
      total_minority: 0,
      total_sample: 0
    });

    const response = {
      constituencies: results,
      summary
    };

    logger.info('Social category-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length,
      totalSample: summary.total_sample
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

    const query = `
      SELECT 
        ma.ac_code,
        ma.ac_name,
        i.caste_name,
        COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as caste_count
      FROM master_ac ma
      LEFT JOIN interview i ON ma.ac_code = i.ac_code
      WHERE ma.ac_code != 0 AND i.caste_name IS NOT NULL AND i.caste_name != ''
      GROUP BY ma.ac_code, ma.ac_name, i.caste_name
      ORDER BY ma.ac_code, caste_count DESC
    `;

    const results = await executeAnalyticsQuery<{
      ac_code: number;
      ac_name: string;
      caste_name: string;
      caste_count: number;
    }>(query);

    // Group by constituency
    const constituencies = results.reduce((acc: any, row) => {
      const key = `${row.ac_code}_${row.ac_name}`;
      if (!acc[key]) {
        acc[key] = {
          ac_code: row.ac_code,
          ac_name: row.ac_name,
          castes: []
        };
      }
      acc[key].castes.push({
        caste_name: row.caste_name,
        count: row.caste_count
      });
      return acc;
    }, {});

    const constituenciesArray = Object.values(constituencies);

    // Calculate summary
    const summary = {
      total_sample_achieved: results.reduce((sum, row) => sum + row.caste_count, 0),
      total_castes: new Set(results.map(row => row.caste_name)).size
    };

    const response = {
      constituencies: constituenciesArray,
      summary
    };

    logger.info('Caste-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: constituenciesArray.length,
      totalSample: summary.total_sample_achieved,
      totalCastes: summary.total_castes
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

    const query = `
      SELECT 
        pc_code,
        pc_name,
        COUNT(CASE WHEN gender = 1 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as male_sample,
        COUNT(CASE WHEN gender = 2 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as female_sample,
        COUNT(CASE WHEN status IN (10,30,40,50,60,70,80) THEN 1 END) as total_sample
      FROM master_pc mp
      LEFT JOIN interview i ON mp.pc_code = i.pc_code
      WHERE pc_code != 0
      GROUP BY pc_code, pc_name
      ORDER BY pc_code
    `;

    const results = await executeAnalyticsQuery<{
      pc_code: number;
      pc_name: string;
      male_sample: number;
      female_sample: number;
      total_sample: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_male += row.male_sample;
      acc.total_female += row.female_sample;
      acc.total_sample += row.total_sample;
      return acc;
    }, {
      total_male: 0,
      total_female: 0,
      total_sample: 0
    });

    const response = {
      constituencies: results,
      summary
    };

    logger.info('PC gender-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length,
      totalSample: summary.total_sample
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

    const query = `
      SELECT 
        pc_code,
        pc_name,
        COUNT(CASE WHEN age BETWEEN 18 AND 24 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_18_24,
        COUNT(CASE WHEN age BETWEEN 25 AND 34 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_25_34,
        COUNT(CASE WHEN age BETWEEN 35 AND 44 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_35_44,
        COUNT(CASE WHEN age BETWEEN 45 AND 54 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_45_54,
        COUNT(CASE WHEN age BETWEEN 55 AND 64 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_55_64,
        COUNT(CASE WHEN age >= 65 AND status IN (10,30,40,50,60,70,80) THEN 1 END) as age_65_plus,
        COUNT(CASE WHEN status IN (10,30,40,50,60,70,80) THEN 1 END) as total_sample
      FROM master_pc mp
      LEFT JOIN interview i ON mp.pc_code = i.pc_code
      WHERE pc_code != 0
      GROUP BY pc_code, pc_name
      ORDER BY pc_code
    `;

    const results = await executeAnalyticsQuery<{
      pc_code: number;
      pc_name: string;
      age_18_24: number;
      age_25_34: number;
      age_35_44: number;
      age_45_54: number;
      age_55_64: number;
      age_65_plus: number;
      total_sample: number;
    }>(query);

    // Calculate summary totals
    const summary = results.reduce((acc, row) => {
      acc.total_18_24 += row.age_18_24;
      acc.total_25_34 += row.age_25_34;
      acc.total_35_44 += row.age_35_44;
      acc.total_45_54 += row.age_45_54;
      acc.total_55_64 += row.age_55_64;
      acc.total_65_plus += row.age_65_plus;
      acc.total_sample += row.total_sample;
      return acc;
    }, {
      total_18_24: 0,
      total_25_34: 0,
      total_35_44: 0,
      total_45_54: 0,
      total_55_64: 0,
      total_65_plus: 0,
      total_sample: 0
    });

    const response = {
      constituencies: results,
      summary
    };

    logger.info('PC age-wise demographic data retrieved successfully', { 
      userId: req.user?.id,
      totalConstituencies: results.length,
      totalSample: summary.total_sample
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

    // Test basic demographic queries
    const testResults = {
      total_interviews: await executeAnalyticsQueryOne<{ count: number }>('SELECT COUNT(*) as count FROM interview WHERE status IN (10,30,40,50,60,70,80)'),
      total_ac_codes: await executeAnalyticsQueryOne<{ count: number }>('SELECT COUNT(DISTINCT ac_code) as count FROM interview WHERE ac_code != 0'),
      gender_distribution: await executeAnalyticsQuery('SELECT gender, COUNT(*) as count FROM interview WHERE status IN (10,30,40,50,60,70,80) GROUP BY gender'),
      age_distribution: await executeAnalyticsQuery('SELECT CASE WHEN age BETWEEN 18 AND 24 THEN "18-24" WHEN age BETWEEN 25 AND 34 THEN "25-34" WHEN age BETWEEN 35 AND 44 THEN "35-44" WHEN age BETWEEN 45 AND 54 THEN "45-54" WHEN age BETWEEN 55 AND 64 THEN "55-64" ELSE "65+" END as age_group, COUNT(*) as count FROM interview WHERE status IN (10,30,40,50,60,70,80) GROUP BY age_group')
    };

    logger.info('Demographic test queries completed successfully', { 
      userId: req.user?.id,
      totalInterviews: testResults.total_interviews?.count,
      totalACCodes: testResults.total_ac_codes?.count
    });

    return ResponseHelper.success(res, testResults, 'Demographic test queries executed successfully');
  } catch (error) {
    logger.error('Error testing demographic queries:', { error, userId: req.user?.id });
    next(error);
  }
};
