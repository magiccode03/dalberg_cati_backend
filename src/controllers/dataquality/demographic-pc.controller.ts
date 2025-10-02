import { Request, Response } from 'express';
import { DemographicPCService } from '@/services/dataquality/demographic-pc.service';
import { ResponseHelper } from '@/utils/response';
import { asyncHandler } from '@/utils/error-handler';
import { validateQuery } from '@/middleware/validation';
import { DemographicPCDto } from '@/dto/dataquality/demographic-pc.dto';
import { logger } from '@/utils/logger';

export class DemographicPCController {
  private service: DemographicPCService;

  constructor() {
    this.service = new DemographicPCService();
  }

  /**
   * @swagger
   * /api/demographicpc/genderwise:
   *   get:
   *     summary: Get gender-wise demographic analysis for all PCs
   *     tags: [Demographic PC]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Gender-wise demographic data retrieved successfully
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
   *                         total_pcs:
   *                           type: number
   *                           example: 25
   *                         total_sample:
   *                           type: number
   *                           example: 1250
   *                     pc_data:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           pc_code:
   *                             type: number
   *                             example: 1
   *                           pc_name:
   *                             type: string
   *                             example: "Delhi North"
   *                           sample_achieved:
   *                             type: number
   *                             example: 50
   *                           male:
   *                             type: object
   *                             properties:
   *                               population:
   *                                 type: number
   *                                 example: 45.2
   *                               quota:
   *                                 type: number
   *                                 example: 25
   *                               covered:
   *                                 type: number
   *                                 example: 23
   *                               balance:
   *                                 type: number
   *                                 example: 2
   *                               color_indicator:
   *                                 type: string
   *                                 example: "inherit"
   *                           female:
   *                             type: object
   *                             properties:
   *                               population:
   *                                 type: number
   *                                 example: 54.8
   *                               quota:
   *                                 type: number
   *                                 example: 25
   *                               covered:
   *                                 type: number
   *                                 example: 27
   *                               balance:
   *                                 type: number
   *                                 example: -2
   *                               color_indicator:
   *                                 type: string
   *                                 example: "inherit"
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Internal server error
   */
  getGenderWise = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('DemographicPCController: Processing gender wise request');
      
      const result = await this.service.getGenderWiseData();
      
      logger.info('DemographicPCController: Gender wise data processed successfully');
      return ResponseHelper.success(res, result, 'Gender-wise demographic data retrieved successfully');
    } catch (error) {
      logger.error('DemographicPCController: Error processing gender wise request', error);
      return ResponseHelper.internalError(res, 'Failed to retrieve gender-wise demographic data');
    }
  });

  /**
   * @swagger
   * /api/demographicpc/agewise:
   *   get:
   *     summary: Get age-wise demographic analysis for all PCs
   *     tags: [Demographic PC]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Age-wise demographic data retrieved successfully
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
   *                         total_pcs:
   *                           type: number
   *                           example: 25
   *                         total_sample:
   *                           type: number
   *                           example: 1250
   *                     pc_data:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           pc_code:
   *                             type: number
   *                             example: 1
   *                           pc_name:
   *                             type: string
   *                             example: "Delhi North"
   *                           sample_achieved:
   *                             type: number
   *                             example: 50
   *                           age_groups:
   *                             type: object
   *                             properties:
   *                               age_18_24:
   *                                 type: object
   *                                 properties:
   *                                   min_sample:
   *                                     type: number
   *                                     example: 12
   *                                   achieved:
   *                                     type: number
   *                                     example: 10
   *                                   balance:
   *                                     type: number
   *                                     example: 2
   *                                   color_indicator:
   *                                     type: string
   *                                     example: "pink"
   *                               age_25_34:
   *                                 type: object
   *                                 properties:
   *                                   min_sample:
   *                                     type: number
   *                                     example: 15
   *                                   achieved:
   *                                     type: number
   *                                     example: 16
   *                                   balance:
   *                                     type: number
   *                                     example: -1
   *                                   color_indicator:
   *                                     type: string
   *                                     example: "inherit"
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Internal server error
   */
  getAgeWise = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('DemographicPCController: Processing age wise request');
      
      const result = await this.service.getAgeWiseData();
      
      logger.info('DemographicPCController: Age wise data processed successfully');
      return ResponseHelper.success(res, result, 'Age-wise demographic data retrieved successfully');
    } catch (error) {
      logger.error('DemographicPCController: Error processing age wise request', error);
      return ResponseHelper.internalError(res, 'Failed to retrieve age-wise demographic data');
    }
  });

  /**
   * @swagger
   * /api/demographicpc/localitywise:
   *   get:
   *     summary: Get locality-wise demographic analysis for all PCs
   *     tags: [Demographic PC]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Locality-wise demographic data retrieved successfully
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
   *                           example: 1250
   *                         urban_sample:
   *                           type: number
   *                           example: 750
   *                         rural_sample:
   *                           type: number
   *                           example: 500
   *                         urban_percentage:
   *                           type: number
   *                           example: 60.0
   *                         rural_percentage:
   *                           type: number
   *                           example: 40.0
   *                     overall:
   *                       type: object
   *                       properties:
   *                         urban:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 65.2
   *                             sample:
   *                               type: number
   *                               example: 750
   *                             difference:
   *                               type: number
   *                               example: 5.2
   *                         rural:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 34.8
   *                             sample:
   *                               type: number
   *                               example: 500
   *                             difference:
   *                               type: number
   *                               example: 5.2
   *                     pc_data:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           pc_code:
   *                             type: number
   *                             example: 1
   *                           pc_name:
   *                             type: string
   *                             example: "Delhi North"
   *                           sample_achieved:
   *                             type: number
   *                             example: 50
   *                           urban:
   *                             type: object
   *                             properties:
   *                               population:
   *                                 type: number
   *                                 example: 70.5
   *                               sample_percentage:
   *                                 type: number
   *                                 example: 65.0
   *                               difference:
   *                                 type: number
   *                                 example: 5.5
   *                           rural:
   *                             type: object
   *                             properties:
   *                               population:
   *                                 type: number
   *                                 example: 29.5
   *                               sample_percentage:
   *                                 type: number
   *                                 example: 35.0
   *                               difference:
   *                                 type: number
   *                                 example: 5.5
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Internal server error
   */
  getLocalityWise = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('DemographicPCController: Processing locality wise request');
      
      const result = await this.service.getLocalityWiseData();
      
      logger.info('DemographicPCController: Locality wise data processed successfully');
      return ResponseHelper.success(res, result, 'Locality-wise demographic data retrieved successfully');
    } catch (error) {
      logger.error('DemographicPCController: Error processing locality wise request', error);
      return ResponseHelper.internalError(res, 'Failed to retrieve locality-wise demographic data');
    }
  });

  /**
   * @swagger
   * /api/demographicpc/religionwise:
   *   get:
   *     summary: Get religion-wise demographic analysis for all PCs
   *     tags: [Demographic PC]
   *     security:
   *       - bearerAuth: []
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
   *                           example: 1250
   *                         hindu_sample:
   *                           type: number
   *                           example: 900
   *                         muslim_sample:
   *                           type: number
   *                           example: 250
   *                         christian_sample:
   *                           type: number
   *                           example: 75
   *                         others_sample:
   *                           type: number
   *                           example: 25
   *                     overall:
   *                       type: object
   *                       properties:
   *                         hindu:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 75.2
   *                             sample:
   *                               type: number
   *                               example: 900
   *                             difference:
   *                               type: number
   *                               example: 3.2
   *                         muslim:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 18.5
   *                             sample:
   *                               type: number
   *                               example: 250
   *                             difference:
   *                               type: number
   *                               example: 1.5
   *                         christian:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 5.8
   *                             sample:
   *                               type: number
   *                               example: 75
   *                             difference:
   *                               type: number
   *                               example: 0.8
   *                         others:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 0.5
   *                             sample:
   *                               type: number
   *                               example: 25
   *                             difference:
   *                               type: number
   *                               example: 0.5
   *                     pc_data:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           pc_code:
   *                             type: number
   *                             example: 1
   *                           pc_name:
   *                             type: string
   *                             example: "Delhi North"
   *                           sample_achieved:
   *                             type: number
   *                             example: 50
   *                           hindu:
   *                             type: object
   *                             properties:
   *                               population:
   *                                 type: number
   *                                 example: 80.0
   *                               sample_percentage:
   *                                 type: number
   *                                 example: 78.0
   *                               difference:
   *                                 type: number
   *                                 example: 2.0
   *                           muslim:
   *                             type: object
   *                             properties:
   *                               population:
   *                                 type: number
   *                                 example: 15.0
   *                               sample_percentage:
   *                                 type: number
   *                                 example: 18.0
   *                               difference:
   *                                 type: number
   *                                 example: 3.0
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Internal server error
   */
  getReligionWise = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('DemographicPCController: Processing religion wise request');
      
      const result = await this.service.getReligionWiseData();
      
      logger.info('DemographicPCController: Religion wise data processed successfully');
      return ResponseHelper.success(res, result, 'Religion-wise demographic data retrieved successfully');
    } catch (error) {
      logger.error('DemographicPCController: Error processing religion wise request', error);
      return ResponseHelper.internalError(res, 'Failed to retrieve religion-wise demographic data');
    }
  });

  /**
   * @swagger
   * /api/demographicpc/socialcategorywise:
   *   get:
   *     summary: Get social category-wise demographic analysis for all PCs
   *     tags: [Demographic PC]
   *     security:
   *       - bearerAuth: []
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
   *                           example: 1250
   *                         sc_sample:
   *                           type: number
   *                           example: 200
   *                         st_sample:
   *                           type: number
   *                           example: 150
   *                         general_sample:
   *                           type: number
   *                           example: 600
   *                         obc_sample:
   *                           type: number
   *                           example: 300
   *                     overall:
   *                       type: object
   *                       properties:
   *                         sc:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 16.5
   *                             sample:
   *                               type: number
   *                               example: 200
   *                             difference:
   *                               type: number
   *                               example: 0.5
   *                         st:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 12.0
   *                             sample:
   *                               type: number
   *                               example: 150
   *                             difference:
   *                               type: number
   *                               example: 0.0
   *                         general:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 48.0
   *                             sample:
   *                               type: number
   *                               example: 600
   *                             difference:
   *                               type: number
   *                               example: 0.0
   *                         obc:
   *                           type: object
   *                           properties:
   *                             population:
   *                               type: number
   *                               example: 23.5
   *                             sample:
   *                               type: number
   *                               example: 300
   *                             difference:
   *                               type: number
   *                               example: 0.5
   *                     pc_data:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           pc_code:
   *                             type: number
   *                             example: 1
   *                           pc_name:
   *                             type: string
   *                             example: "Delhi North"
   *                           sample_achieved:
   *                             type: number
   *                             example: 50
   *                           sc:
   *                             type: object
   *                             properties:
   *                               population:
   *                                 type: number
   *                                 example: 18.0
   *                               sample_percentage:
   *                                 type: number
   *                                 example: 16.0
   *                               difference:
   *                                 type: number
   *                                 example: 2.0
   *                           st:
   *                             type: object
   *                             properties:
   *                               population:
   *                                 type: number
   *                                 example: 10.0
   *                               sample_percentage:
   *                                 type: number
   *                                 example: 12.0
   *                               difference:
   *                                 type: number
   *                                 example: 2.0
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Internal server error
   */
  getSocialCategoryWise = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('DemographicPCController: Processing social category wise request');
      
      const result = await this.service.getSocialCategoryWiseData();
      
      logger.info('DemographicPCController: Social category wise data processed successfully');
      return ResponseHelper.success(res, result, 'Social category-wise demographic data retrieved successfully');
    } catch (error) {
      logger.error('DemographicPCController: Error processing social category wise request', error);
      return ResponseHelper.internalError(res, 'Failed to retrieve social category-wise demographic data');
    }
  });

  /**
   * @swagger
   * /api/demographicpc/castewise:
   *   get:
   *     summary: Get caste-wise demographic analysis for all PCs
   *     tags: [Demographic PC]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Caste-wise demographic data retrieved successfully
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
   *                         total_pcs:
   *                           type: number
   *                           example: 25
   *                         max_castes:
   *                           type: number
   *                           example: 10
   *                     pc_data:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           pc_code:
   *                             type: number
   *                             example: 1
   *                           pc_name:
   *                             type: string
   *                             example: "Delhi North"
   *                           sample_achieved:
   *                             type: number
   *                             example: 50
   *                           castes:
   *                             type: array
   *                             items:
   *                               type: object
   *                               properties:
   *                                 rank:
   *                                   type: number
   *                                   example: 1
   *                                 caste_name:
   *                                   type: string
   *                                   example: "Jat"
   *                                 caste_code:
   *                                   type: number
   *                                   example: 101
   *                                 caste_percentage:
   *                                   type: number
   *                                   example: 30.0
   *                                 quota:
   *                                   type: number
   *                                   example: 15
   *                                 covered:
   *                                   type: number
   *                                   example: 12
   *                                 balance:
   *                                   type: number
   *                                   example: 3
   *                                 color_indicator:
   *                                   type: string
   *                                   example: "pink"
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Internal server error
   */
  getCasteWise = asyncHandler(async (req: Request, res: Response) => {
    try {
      logger.info('DemographicPCController: Processing caste wise request');
      
      const result = await this.service.getCasteWiseData();
      
      logger.info('DemographicPCController: Caste wise data processed successfully');
      return ResponseHelper.success(res, result, 'Caste-wise demographic data retrieved successfully');
    } catch (error) {
      logger.error('DemographicPCController: Error processing caste wise request', error);
      return ResponseHelper.internalError(res, 'Failed to retrieve caste-wise demographic data');
    }
  });
}
