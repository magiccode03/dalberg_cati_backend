/**
 * Basic Demographics Controller
 * Based on basic_demographic.md documentation
 */

import { Request, Response } from 'express';
import { asyncHandler } from '@/utils/error-handler';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { BasicDemographicsService } from '@/services/fd/basic-demographics.service';
import { BasicDemographicsDto } from '@/dto/fd/basic-demographics.dto';
import { IBasicDemographicsFilters } from '@/interfaces/fd/basic-demographics.interfaces';

/**
 * @swagger
 * components:
 *   schemas:
 *     BasicDemographicsFilters:
 *       type: object
 *       properties:
 *         progress_type:
 *           type: integer
 *           enum: [1, 2, 3, 4]
 *           description: "Progress type - 1=PC, 2=District, 3=Zone, 4=AC (default: 4)"
 *           example: 4
 *         progress_sub_type:
 *           type: string
 *           description: "For drill-down navigation"
 *           example: "101"
 *         psu_code:
 *           type: string
 *           description: "Search by specific code"
 *           example: "101"
 *         psu_name:
 *           type: string
 *           description: "Search by name"
 *           example: "Delhi"
 *         gender_met:
 *           type: integer
 *           enum: [1]
 *           description: "1=Low Female Coverage"
 *           example: 1
 *         locality_met:
 *           type: integer
 *           enum: [1]
 *           description: "1=Low Urban Coverage"
 *           example: 1
 *         religion_met:
 *           type: integer
 *           enum: [1]
 *           description: "1=Low Muslim Coverage"
 *           example: 1
 *         social_category_met:
 *           type: integer
 *           enum: [1, 2, 3]
 *           description: "1=Low G+O+E Coverage, 2=Low SC Coverage, 3=Low ST Coverage"
 *           example: 1
 *         age_met:
 *           type: integer
 *           enum: [1, 2, 3, 4]
 *           description: "1=Low 18-24 Coverage, 2=Low 25-34 Coverage, 3=Low 35-50 Coverage, 4=Low 50+ Coverage"
 *           example: 1
 *         psu_caste_met:
 *           type: integer
 *           enum: [1, 2, 3]
 *           description: "1=First Caste Not Met, 2=Second Caste Not Met, 3=Third Caste Not Met"
 *           example: 1
 *     
 *     DemographicData:
 *       type: object
 *       properties:
 *         male:
 *           type: number
 *           description: Male population percentage
 *         female:
 *           type: number
 *           description: Female population percentage
 *         male_achievement:
 *           type: number
 *           description: Male achievement percentage
 *         female_achievement:
 *           type: number
 *           description: Female achievement percentage
 *         male_difference:
 *           type: number
 *           description: Male difference (achievement - population)
 *         female_difference:
 *           type: number
 *           description: Female difference (achievement - population)
 *         age_18_24:
 *           type: number
 *           description: 18-24 age group population percentage
 *         age_25_34:
 *           type: number
 *           description: 25-34 age group population percentage
 *         age_35_50:
 *           type: number
 *           description: 35-50 age group population percentage
 *         age_50_above:
 *           type: number
 *           description: 50+ age group population percentage
 *         urban:
 *           type: number
 *           description: Urban population percentage
 *         rural:
 *           type: number
 *           description: Rural population percentage
 *         hindu:
 *           type: number
 *           description: Hindu population percentage
 *         muslim:
 *           type: number
 *           description: Muslim population percentage
 *         general:
 *           type: number
 *           description: General category population percentage
 *         obc:
 *           type: number
 *           description: OBC population percentage
 *         sc:
 *           type: number
 *           description: SC population percentage
 *         st:
 *           type: number
 *           description: ST population percentage
 *     
 *     ACDemographicsRecord:
 *       type: object
 *       properties:
 *         ac_code:
 *           type: integer
 *           description: Assembly Constituency code
 *         ac_name:
 *           type: string
 *           description: Assembly Constituency name
 *         pc_code:
 *           type: integer
 *           description: Parliamentary Constituency code
 *         pc_name:
 *           type: string
 *           description: Parliamentary Constituency name
 *         district_code:
 *           type: integer
 *           description: District code
 *         district_name:
 *           type: string
 *           description: District name
 *         region_code:
 *           type: integer
 *           description: Region/Zone code
 *         region_name:
 *           type: string
 *           description: Region/Zone name
 *         sample_target:
 *           type: integer
 *           description: Sample target for AC
 *         valid_underqc_achived:
 *           type: integer
 *           description: Valid under QC achieved count
 *         demographics:
 *           $ref: '#/components/schemas/DemographicData'
 *     
 *     MainDashboardResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [main_dashboard]
 *         demographic_charts:
 *           type: object
 *           properties:
 *             gender_coverage:
 *               type: object
 *               properties:
 *                 male:
 *                   type: number
 *                 female:
 *                   type: number
 *                 male_achievement:
 *                   type: number
 *                 female_achievement:
 *                   type: number
 *                 male_difference:
 *                   type: number
 *                 female_difference:
 *                   type: number
 *             locality_coverage:
 *               type: object
 *               properties:
 *                 urban:
 *                   type: number
 *                 rural:
 *                   type: number
 *                 urban_achievement:
 *                   type: number
 *                 rural_achievement:
 *                   type: number
 *                 urban_difference:
 *                   type: number
 *                 rural_difference:
 *                   type: number
 *             social_category_coverage:
 *               type: object
 *               properties:
 *                 general:
 *                   type: number
 *                 obc:
 *                   type: number
 *                 sc:
 *                   type: number
 *                 st:
 *                   type: number
 *                 general_achievement:
 *                   type: number
 *                 obc_achievement:
 *                   type: number
 *                 sc_achievement:
 *                   type: number
 *                 st_achievement:
 *                   type: number
 *             age_coverage:
 *               type: object
 *               properties:
 *                 age_18_24:
 *                   type: number
 *                 age_25_34:
 *                   type: number
 *                 age_35_50:
 *                   type: number
 *                 age_50_above:
 *                   type: number
 *                 age_18_24_achievement:
 *                   type: number
 *                 age_25_34_achievement:
 *                   type: number
 *                 age_35_50_achievement:
 *                   type: number
 *                 age_50_above_achievement:
 *                   type: number
 *             religion_coverage:
 *               type: object
 *               properties:
 *                 hindu:
 *                   type: number
 *                 muslim:
 *                   type: number
 *                 sikh:
 *                   type: number
 *                 christian:
 *                   type: number
 *                 other:
 *                   type: number
 *                 hindu_achievement:
 *                   type: number
 *                 muslim_achievement:
 *                   type: number
 *                 sikh_achievement:
 *                   type: number
 *                 christian_achievement:
 *                   type: number
 *                 other_achievement:
 *                   type: number
 *         navigation_tiles:
 *           type: object
 *           properties:
 *             total_ac_count:
 *               type: integer
 *             total_pc_count:
 *               type: integer
 *             total_district_count:
 *               type: integer
 *             total_zone_count:
 *               type: integer
 *     
 *     ProgressResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [ac_progress, pc_progress, district_progress, zone_progress, ac_progress_filtered, pc_progress_filtered, district_progress_filtered, zone_progress_filtered]
 *         progress_type:
 *           type: integer
 *           enum: [1, 2, 3, 4]
 *         progress_page:
 *           type: string
 *           enum: [ac, pc, district, zone]
 *         filter_applied:
 *           type: string
 *           description: Applied filters as query string
 *         filter_description:
 *           type: string
 *           description: Human-readable filter description
 *         data_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ACDemographicsRecord'
 *         sub_model:
 *           $ref: '#/components/schemas/ACDemographicsRecord'
 *           description: Selected record for drill-down view
 */

/**
 * @swagger
 * /api/demographics/basic-demographics:
 *   get:
 *     summary: Get Basic Demographics Data
 *     description: |
 *       Comprehensive demographic analysis across different organizational levels (AC, PC, District, Zone) 
 *       with detailed coverage metrics for gender, age, locality, religion, social category, and caste demographics.
 *       
 *       **Main Dashboard**: Returns demographic charts and navigation tiles when no parameters are provided.
 *       
 *       **Progress Views**: Returns detailed demographic data for specific organizational levels.
 *       
 *       **Filtering**: Supports filtering by demographic criteria to identify areas with low coverage.
 *       
 *       **Drill-down**: Supports navigation to specific records for detailed analysis.
 *       
 *       **Caste Analysis**: Special endpoint for caste-wise demographic analysis.
 *     tags:
 *       - Demographics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: progress_type
 *         schema:
 *           type: integer
 *           enum: [1, 2, 3, 4]
 *         description: |
 *           Progress type for organizational level:
 *           - 1 = PC (Parliamentary Constituency)
 *           - 2 = District
 *           - 3 = Zone/Region
 *           - 4 = AC (Assembly Constituency) - Default
 *         example: 4
 *       - in: query
 *         name: progress_sub_type
 *         schema:
 *           type: string
 *         description: Specific code for drill-down navigation
 *         example: "101"
 *       - in: query
 *         name: psu_code
 *         schema:
 *           type: string
 *         description: Search by specific code (AC/PC/District/Zone code)
 *         example: "101"
 *       - in: query
 *         name: psu_name
 *         schema:
 *           type: string
 *         description: Search by name (AC/PC/District/Zone name)
 *         example: "Delhi"
 *       - in: query
 *         name: gender_met
 *         schema:
 *           type: integer
 *           enum: [1]
 *         description: Filter for low female coverage (female_difference <= 0)
 *         example: 1
 *       - in: query
 *         name: locality_met
 *         schema:
 *           type: integer
 *           enum: [1]
 *         description: Filter for low urban coverage (urban_difference <= 0)
 *         example: 1
 *       - in: query
 *         name: religion_met
 *         schema:
 *           type: integer
 *           enum: [1]
 *         description: Filter for low Muslim coverage (muslim_difference <= 0)
 *         example: 1
 *       - in: query
 *         name: social_category_met
 *         schema:
 *           type: integer
 *           enum: [1, 2, 3]
 *         description: |
 *           Filter for social category coverage:
 *           - 1 = Low G+O+E Coverage (general_obc_difference <= 0)
 *           - 2 = Low SC Coverage (sc_difference <= 0)
 *           - 3 = Low ST Coverage (st_difference <= 0)
 *         example: 1
 *       - in: query
 *         name: age_met
 *         schema:
 *           type: integer
 *           enum: [1, 2, 3, 4]
 *         description: |
 *           Filter for age group coverage:
 *           - 1 = Low 18-24 years Coverage (age_18_24_difference <= 0)
 *           - 2 = Low 25-34 years Coverage (age_25_34_difference <= 0)
 *           - 3 = Low 35-50 years Coverage (age_35_50_difference <= 0)
 *           - 4 = Low 50+ years Coverage (age_50_above_difference <= 0)
 *         example: 1
 *       - in: query
 *         name: psu_caste_met
 *         schema:
 *           type: integer
 *           enum: [1, 2, 3]
 *         description: |
 *           Filter for caste coverage (enables caste analysis mode):
 *           - 1 = First Caste Not Met
 *           - 2 = Second Caste Not Met
 *           - 3 = Third Caste Not Met
 *         example: 1
 *     responses:
 *       200:
 *         description: Successful response with demographic data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   oneOf:
 *                     - $ref: '#/components/schemas/MainDashboardResponse'
 *                     - $ref: '#/components/schemas/ProgressResponse'
 *             examples:
 *               main_dashboard:
 *                 summary: Main Dashboard Response
 *                 value:
 *                   success: true
 *                   data:
 *                     view_type: "main_dashboard"
 *                     demographic_charts:
 *                       gender_coverage:
 *                         male: 52.3
 *                         female: 47.7
 *                         male_achievement: 51.8
 *                         female_achievement: 48.2
 *                         male_difference: -0.5
 *                         female_difference: 0.5
 *                       locality_coverage:
 *                         urban: 35.2
 *                         rural: 64.8
 *                         urban_achievement: 34.1
 *                         rural_achievement: 65.9
 *                         urban_difference: -1.1
 *                         rural_difference: 1.1
 *                     navigation_tiles:
 *                       total_ac_count: 50
 *                       total_pc_count: 15
 *                       total_district_count: 6
 *                       total_zone_count: 2
 *               ac_progress:
 *                 summary: AC Progress Response
 *                 value:
 *                   success: true
 *                   data:
 *                     view_type: "ac_progress"
 *                     progress_type: 4
 *                     progress_page: "ac"
 *                     data_provider:
 *                       - ac_code: 101
 *                         ac_name: "Delhi North AC"
 *                         pc_code: 1
 *                         pc_name: "Delhi North PC"
 *                         district_code: 1
 *                         district_name: "North Delhi"
 *                         region_code: 1
 *                         region_name: "North Zone"
 *                         sample_target: 1000
 *                         valid_underqc_achived: 950
 *                         demographics:
 *                           male: 52.0
 *                           female: 48.0
 *                           male_achievement: 51.5
 *                           female_achievement: 48.5
 *                           male_difference: -0.5
 *                           female_difference: 0.5
 *               filtered_response:
 *                 summary: Filtered Response (Low Female Coverage)
 *                 value:
 *                   success: true
 *                   data:
 *                     view_type: "ac_progress_filtered"
 *                     progress_type: 4
 *                     progress_page: "ac"
 *                     filter_applied: "gender_met=1"
 *                     filter_description: "Low Female Coverage"
 *                     data_provider:
 *                       - ac_code: 102
 *                         ac_name: "Delhi South AC"
 *                         sample_target: 1000
 *                         valid_underqc_achived: 800
 *                         demographics:
 *                           female: 48.0
 *                           female_achievement: 45.0
 *                           female_difference: -3.0
 *       400:
 *         description: Bad request - Invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid progress_type value"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid or expired token"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
export const getBasicDemographics = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = (req as any).user?.id || 'unknown';
  
  try {
    logger.info('BasicDemographicsController: Processing basic demographics request', { userId });

    // Extract filters from query parameters
    const filters: IBasicDemographicsFilters = {
      progress_type: req.query.progress_type !== undefined ? parseInt(req.query.progress_type as string) : undefined,
      progress_sub_type: req.query.progress_sub_type as string,
      psu_code: req.query.psu_code as string,
      psu_name: req.query.psu_name as string,
      progress_sub_type_label: req.query.progress_sub_type_label as string,
      progress_page: req.query.progress_page as string,
      gender_met: req.query.gender_met !== undefined ? parseInt(req.query.gender_met as string) : undefined,
      locality_met: req.query.locality_met !== undefined ? parseInt(req.query.locality_met as string) : undefined,
      religion_met: req.query.religion_met !== undefined ? parseInt(req.query.religion_met as string) : undefined,
      social_category_met: req.query.social_category_met !== undefined ? parseInt(req.query.social_category_met as string) : undefined,
      age_met: req.query.age_met !== undefined ? parseInt(req.query.age_met as string) : undefined,
      psu_caste_met: req.query.psu_caste_met !== undefined ? parseInt(req.query.psu_caste_met as string) : undefined
    };

    // Initialize service and process request
    const basicDemographicsService = new BasicDemographicsService();
    const result = await basicDemographicsService.processBasicDemographics(filters);

    logger.info('BasicDemographicsController: Basic demographics request processed successfully', { 
      userId, 
      viewType: result.view_type,
      dataCount: Array.isArray((result as any).data_provider) ? (result as any).data_provider.length : 'N/A'
    });

    ResponseHelper.success(res, result, 'Basic demographics data retrieved successfully');
  } catch (error) {
    logger.error('BasicDemographicsController: Error processing basic demographics request', { 
      error, 
      userId 
    });
    ResponseHelper.error(res, 'Failed to retrieve basic demographics data', 500);
  }
});
