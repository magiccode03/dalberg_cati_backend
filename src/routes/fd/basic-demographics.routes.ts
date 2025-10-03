/**
 * Basic Demographics Routes
 * Based on basic_demographic.md documentation
 */

import { Router } from 'express';
import { validateQuery } from '@/middleware/validation';
import { requireAuthMiddleware } from '@/middleware/auth';
import { getBasicDemographics } from '@/controllers/fd/basic-demographics.controller';
import { BasicDemographicsDto } from '@/dto/fd/basic-demographics.dto';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Demographics
 *     description: Basic Demographics API endpoints for demographic analysis across organizational levels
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
 *       
 *       ## Usage Examples:
 *       
 *       ### Main Dashboard
 *       ```
 *       GET /api/demographics/basic-demographics
 *       ```
 *       
 *       ### AC Level Progress (Default)
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4
 *       ```
 *       
 *       ### PC Level Progress
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=1
 *       ```
 *       
 *       ### District Level Progress
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=2
 *       ```
 *       
 *       ### Zone Level Progress
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=3
 *       ```
 *       
 *       ### Search by Code/Name
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&psu_code=101
 *       GET /api/demographics/basic-demographics?progress_type=4&psu_name=Delhi
 *       ```
 *       
 *       ### Drill-down to Specific Row
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&progress_sub_type=101
 *       ```
 *       
 *       ### Gender Filter (Low Female Coverage)
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&gender_met=1
 *       ```
 *       
 *       ### Locality Filter (Low Urban Coverage)
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&locality_met=1
 *       ```
 *       
 *       ### Religion Filter (Low Muslim Coverage)
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&religion_met=1
 *       ```
 *       
 *       ### Social Category Filters
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&social_category_met=1
 *       GET /api/demographics/basic-demographics?progress_type=4&social_category_met=2
 *       GET /api/demographics/basic-demographics?progress_type=4&social_category_met=3
 *       ```
 *       
 *       ### Age Group Filters
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&age_met=1
 *       GET /api/demographics/basic-demographics?progress_type=4&age_met=2
 *       GET /api/demographics/basic-demographics?progress_type=4&age_met=3
 *       GET /api/demographics/basic-demographics?progress_type=4&age_met=4
 *       ```
 *       
 *       ### Combined Filters
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&gender_met=1&locality_met=1&religion_met=1
 *       ```
 *       
 *       ### Caste Analysis
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=4&psu_caste_met=1
 *       GET /api/demographics/basic-demographics?progress_type=4&psu_caste_met=2
 *       GET /api/demographics/basic-demographics?progress_type=4&psu_caste_met=3
 *       ```
 *       
 *       ### Cross-Level Navigation Examples
 *       ```
 *       GET /api/demographics/basic-demographics?progress_type=1&progress_sub_type=123
 *       GET /api/demographics/basic-demographics?progress_type=2&progress_sub_type=456
 *       GET /api/demographics/basic-demographics?progress_type=3&progress_sub_type=789
 *       ```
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
 *                   type: object
 *                   description: Response data structure varies based on request parameters
 *                 message:
 *                   type: string
 *                   example: "Basic demographics data retrieved successfully"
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
 *                       social_category_coverage:
 *                         general: 25.4
 *                         obc: 41.2
 *                         sc: 20.1
 *                         st: 13.3
 *                         general_achievement: 24.8
 *                         obc_achievement: 41.9
 *                         sc_achievement: 19.7
 *                         st_achievement: 13.6
 *                       age_coverage:
 *                         age_18_24: 18.5
 *                         age_25_34: 28.3
 *                         age_35_50: 32.1
 *                         age_50_above: 21.1
 *                         age_18_24_achievement: 17.9
 *                         age_25_34_achievement: 28.8
 *                         age_35_50_achievement: 32.4
 *                         age_50_above_achievement: 20.9
 *                       religion_coverage:
 *                         hindu: 78.2
 *                         muslim: 14.1
 *                         sikh: 4.2
 *                         christian: 2.1
 *                         other: 1.4
 *                         hindu_achievement: 77.8
 *                         muslim_achievement: 14.5
 *                         sikh_achievement: 4.1
 *                         christian_achievement: 2.2
 *                         other_achievement: 1.4
 *                     navigation_tiles:
 *                       total_ac_count: 50
 *                       total_pc_count: 15
 *                       total_district_count: 6
 *                       total_zone_count: 2
 *                   message: "Basic demographics data retrieved successfully"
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
 *                           age_18_24: 18.0
 *                           age_25_34: 28.0
 *                           age_35_50: 32.0
 *                           age_50_above: 22.0
 *                           age_18_24_achievement: 17.5
 *                           age_25_34_achievement: 28.5
 *                           age_35_50_achievement: 32.5
 *                           age_50_above_achievement: 21.5
 *                           urban: 35.0
 *                           rural: 65.0
 *                           urban_achievement: 34.0
 *                           rural_achievement: 66.0
 *                           urban_difference: -1.0
 *                           rural_difference: 1.0
 *                           hindu: 78.0
 *                           muslim: 14.0
 *                           sikh: 4.0
 *                           christian: 2.0
 *                           religion_others: 2.0
 *                           hindu_achievement: 77.5
 *                           muslim_achievement: 14.5
 *                           sikh_achievement: 4.0
 *                           christian_achievement: 2.0
 *                           religion_others_achievement: 2.0
 *                           general: 25.0
 *                           obc: 41.0
 *                           sc: 20.0
 *                           st: 14.0
 *                           general_achievement: 24.5
 *                           obc_achievement: 41.5
 *                           sc_achievement: 19.5
 *                           st_achievement: 14.5
 *                   message: "Basic demographics data retrieved successfully"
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
 *                         pc_code: 2
 *                         pc_name: "Delhi South PC"
 *                         district_code: 2
 *                         district_name: "South Delhi"
 *                         region_code: 2
 *                         region_name: "South Zone"
 *                         sample_target: 1000
 *                         valid_underqc_achived: 800
 *                         demographics:
 *                           female: 48.0
 *                           female_achievement: 45.0
 *                           female_difference: -3.0
 *                   message: "Basic demographics data retrieved successfully"
 *               caste_response:
 *                 summary: Caste Analysis Response
 *                 value:
 *                   success: true
 *                   data:
 *                     view_type: "caste_progress"
 *                     progress_type: 4
 *                     progress_page: "ac"
 *                     caste_filter: "psu_caste_met=1"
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
 *                         caste_data:
 *                           - caste_name: "General"
 *                             population_percentage: 25.0
 *                             achievement_percentage: 24.5
 *                             difference: -0.5
 *                             minsample: 250
 *                             achievement_count: 233
 *                             rank: 1
 *                           - caste_name: "OBC"
 *                             population_percentage: 41.0
 *                             achievement_percentage: 41.5
 *                             difference: 0.5
 *                             minsample: 410
 *                             achievement_count: 394
 *                             rank: 2
 *                   message: "Basic demographics data retrieved successfully"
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
router.get('/basic-demographics', requireAuthMiddleware, validateQuery(BasicDemographicsDto), getBasicDemographics);

export default router;
