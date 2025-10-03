/**
 * Fieldwork Progress Routes
 * Based on fieldwork_progress.md documentation
 */

import { Router } from 'express';
import { FieldworkProgressController } from '@/controllers/fd/fieldwork-progress.controller';
import { FieldworkProgressDto } from '@/dto/fd/fieldwork-progress.dto';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';

const router = Router();
const fieldworkProgressController = new FieldworkProgressController();

/**
 * @swagger
 * tags:
 *   - name: Fieldwork Progress
 *     description: Fieldwork progress tracking and visualization APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     SummaryTiles:
 *       type: object
 *       properties:
 *         target_sample:
 *           type: number
 *           description: Total target sample across all ACs
 *           example: 50000
 *         interviews_attempted:
 *           type: number
 *           description: Total interviews attempted
 *           example: 45000
 *         interviews_attempted_percentage:
 *           type: number
 *           description: Percentage of interviews attempted
 *           example: 90
 *         interviews_achieved:
 *           type: number
 *           description: Total valid under QC interviews achieved
 *           example: 40000
 *         interviews_achieved_percentage:
 *           type: number
 *           description: Percentage of interviews achieved
 *           example: 80
 *     
 *     ProgressStatus:
 *       type: object
 *       properties:
 *         completed:
 *           type: number
 *           description: Number of completed items
 *           example: 25
 *         in_progress:
 *           type: number
 *           description: Number of in-progress items
 *           example: 15
 *         yet_to_begin:
 *           type: number
 *           description: Number of yet-to-begin items
 *           example: 10
 *         total:
 *           type: number
 *           description: Total number of items
 *           example: 50
 *     
 *     ProgressCharts:
 *       type: object
 *       properties:
 *         ac_progress:
 *           $ref: '#/components/schemas/ProgressStatus'
 *         pc_progress:
 *           $ref: '#/components/schemas/ProgressStatus'
 *         district_progress:
 *           $ref: '#/components/schemas/ProgressStatus'
 *         zone_progress:
 *           $ref: '#/components/schemas/ProgressStatus'
 *     
 *     MainDashboardResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [main_dashboard]
 *           example: "main_dashboard"
 *         summary_tiles:
 *           $ref: '#/components/schemas/SummaryTiles'
 *         progress_charts:
 *           $ref: '#/components/schemas/ProgressCharts'
 *     
 *     ACProgressRecord:
 *       type: object
 *       properties:
 *         ac_code:
 *           type: number
 *           description: Assembly Constituency code
 *           example: 101
 *         ac_name:
 *           type: string
 *           description: Assembly Constituency name
 *           example: "Delhi North AC"
 *         pc_name:
 *           type: string
 *           description: Parliamentary Constituency name
 *           example: "Delhi North"
 *         sample_target:
 *           type: number
 *           description: Target sample size
 *           example: 1000
 *         valid_underqc_achived:
 *           type: number
 *           description: Valid under QC interviews achieved
 *           example: 950
 *         progress_completion_per:
 *           type: number
 *           description: Progress completion percentage
 *           example: 95.0
 *         progress_status:
 *           type: number
 *           description: Progress status (1=Completed, 2=InProgress, 3=Yet to begin)
 *           example: 1
 *     
 *     PCProgressRecord:
 *       type: object
 *       properties:
 *         pc_code:
 *           type: number
 *           description: Parliamentary Constituency code
 *           example: 1
 *         pc_name:
 *           type: string
 *           description: Parliamentary Constituency name
 *           example: "Delhi North"
 *         sample_target:
 *           type: number
 *           description: Target sample size
 *           example: 5000
 *         valid_underqc_achived:
 *           type: number
 *           description: Valid under QC interviews achieved
 *           example: 4800
 *         progress_completion_per:
 *           type: number
 *           description: Progress completion percentage
 *           example: 96.0
 *         progress_status:
 *           type: number
 *           description: Progress status (1=Completed, 2=InProgress, 3=Yet to begin)
 *           example: 1
 *     
 *     DistrictProgressRecord:
 *       type: object
 *       properties:
 *         district_code:
 *           type: number
 *           description: District code
 *           example: 456
 *         district:
 *           type: string
 *           description: District name
 *           example: "North Delhi"
 *         sample_target:
 *           type: number
 *           description: Target sample size
 *           example: 3000
 *         valid_underqc_achived:
 *           type: number
 *           description: Valid under QC interviews achieved
 *           example: 1800
 *         progress_completion_per:
 *           type: number
 *           description: Progress completion percentage
 *           example: 60.0
 *         progress_status:
 *           type: number
 *           description: Progress status (1=Completed, 2=InProgress, 3=Yet to begin)
 *           example: 2
 *     
 *     ZoneProgressRecord:
 *       type: object
 *       properties:
 *         region_code:
 *           type: number
 *           description: Zone/Region code
 *           example: 789
 *         region_name:
 *           type: string
 *           description: Zone/Region name
 *           example: "North Zone"
 *         sample_target:
 *           type: number
 *           description: Target sample size
 *           example: 10000
 *         valid_underqc_achived:
 *           type: number
 *           description: Valid under QC interviews achieved
 *           example: 8500
 *         progress_completion_per:
 *           type: number
 *           description: Progress completion percentage
 *           example: 85.0
 *         progress_status:
 *           type: number
 *           description: Progress status (1=Completed, 2=InProgress, 3=Yet to begin)
 *           example: 1
 *     
 *     PollingStationProgressRecord:
 *       type: object
 *       properties:
 *         polling_station_no:
 *           type: string
 *           description: Polling station number
 *           example: "PS001"
 *         polling_station_name:
 *           type: string
 *           description: Polling station name
 *           example: "Government School"
 *         sample_target:
 *           type: number
 *           description: Target sample size
 *           example: 50
 *         valid_underqc_achived:
 *           type: number
 *           description: Valid under QC interviews achieved
 *           example: 48
 *         percentage_completion:
 *           type: number
 *           description: Completion percentage
 *           example: 96
 *     
 *     PCProgressResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [pc_progress]
 *           example: "pc_progress"
 *         progress_type:
 *           type: number
 *           example: 1
 *         progress_sub_type:
 *           type: number
 *           example: 4
 *         progress_page:
 *           type: string
 *           example: "pc"
 *         progress_label:
 *           type: string
 *           example: "PC (All)"
 *         progress_sub_type_label:
 *           type: string
 *           example: "All"
 *         progress_bg_color_label:
 *           type: string
 *           example: "bg-info"
 *         data_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/PCProgressRecord'
 *     
 *     PCDrillDownResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [pc_drilldown]
 *           example: "pc_drilldown"
 *         progress_type:
 *           type: number
 *           example: 1
 *         progress_sub_type:
 *           type: number
 *           example: 4
 *         progress_sub_type_code:
 *           type: string
 *           example: "123"
 *         progress_page:
 *           type: string
 *           example: "pc"
 *         progress_label:
 *           type: string
 *           example: "PC (123 - Delhi North)"
 *         sub_model:
 *           $ref: '#/components/schemas/PCProgressRecord'
 *         subdata_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ACProgressRecord'
 *     
 *     DistrictProgressResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [district_progress]
 *           example: "district_progress"
 *         progress_type:
 *           type: number
 *           example: 2
 *         progress_sub_type:
 *           type: number
 *           example: 2
 *         progress_page:
 *           type: string
 *           example: "district"
 *         progress_label:
 *           type: string
 *           example: "District (InProgress)"
 *         progress_sub_type_label:
 *           type: string
 *           example: "InProgress"
 *         progress_bg_color_label:
 *           type: string
 *           example: "bg-inprogress"
 *         data_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DistrictProgressRecord'
 *     
 *     DistrictDrillDownResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [district_drilldown]
 *           example: "district_drilldown"
 *         progress_type:
 *           type: number
 *           example: 2
 *         progress_sub_type:
 *           type: number
 *           example: 4
 *         progress_sub_type_code:
 *           type: string
 *           example: "456"
 *         progress_page:
 *           type: string
 *           example: "district"
 *         progress_label:
 *           type: string
 *           example: "District (456 - North Delhi)"
 *         sub_model:
 *           $ref: '#/components/schemas/DistrictProgressRecord'
 *         subdata_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ACProgressRecord'
 *     
 *     ZoneProgressResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [zone_progress]
 *           example: "zone_progress"
 *         progress_type:
 *           type: number
 *           example: 3
 *         progress_sub_type:
 *           type: number
 *           example: 1
 *         progress_page:
 *           type: string
 *           example: "zone"
 *         progress_label:
 *           type: string
 *           example: "Zone (Completed)"
 *         progress_sub_type_label:
 *           type: string
 *           example: "Completed"
 *         progress_bg_color_label:
 *           type: string
 *           example: "bg-valid"
 *         data_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ZoneProgressRecord'
 *     
 *     ZoneDrillDownResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [zone_drilldown]
 *           example: "zone_drilldown"
 *         progress_type:
 *           type: number
 *           example: 3
 *         progress_sub_type:
 *           type: number
 *           example: 4
 *         progress_sub_type_code:
 *           type: string
 *           example: "789"
 *         progress_page:
 *           type: string
 *           example: "zone"
 *         progress_label:
 *           type: string
 *           example: "Zone (789 - North Zone)"
 *         sub_model:
 *           $ref: '#/components/schemas/ZoneProgressRecord'
 *         subdata_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DistrictProgressRecord'
 *     
 *     ACProgressResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [ac_progress]
 *           example: "ac_progress"
 *         progress_type:
 *           type: number
 *           example: 4
 *         progress_sub_type:
 *           type: number
 *           example: 4
 *         progress_page:
 *           type: string
 *           example: "ac"
 *         progress_label:
 *           type: string
 *           example: "AC (All)"
 *         progress_sub_type_label:
 *           type: string
 *           example: "All"
 *         progress_bg_color_label:
 *           type: string
 *           example: "bg-info"
 *         data_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ACProgressRecord'
 *     
 *     ACDrillDownResponse:
 *       type: object
 *       properties:
 *         view_type:
 *           type: string
 *           enum: [ac_drilldown]
 *           example: "ac_drilldown"
 *         progress_type:
 *           type: number
 *           example: 4
 *         progress_sub_type:
 *           type: number
 *           example: 4
 *         progress_sub_type_code:
 *           type: string
 *           example: "101"
 *         progress_page:
 *           type: string
 *           example: "ac"
 *         progress_label:
 *           type: string
 *           example: "AC (101 - Delhi North AC)"
 *         sub_model:
 *           $ref: '#/components/schemas/ACProgressRecord'
 *         subdata_provider:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/PollingStationProgressRecord'
 */

// Main fieldwork progress endpoint
router.get(
  '/',
  requireAuthMiddleware,
  validateQuery(FieldworkProgressDto),
  fieldworkProgressController.getFieldworkProgress
);

// Daily progress data endpoint for line charts
router.get(
  '/daily',
  requireAuthMiddleware,
  fieldworkProgressController.getDailyProgressData
);

export default router;
