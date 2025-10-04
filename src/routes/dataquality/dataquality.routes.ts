/**
 * Data Quality Routes
 * PRIMARY USED IN PMT DASHBOARD - Route definitions for data quality functionality
 */

import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import { validateQuery } from '@/middleware/validation';
import { asyncHandler } from '@/utils/error-handler';
import { getDataQuality } from '@/controllers/dataquality/dataquality.controller';
import { getQCTeamRegistration } from '@/controllers/dataquality/qc-team-registration.controller';
import { getQCUserRegistration, getQCUserById, updateQCUser } from '@/controllers/dataquality/qc-user-registration.controller';
import { getQCUserProgress } from '@/controllers/dataquality/qc-user-progress.controller';
import { getInterviewList } from '@/controllers/dataquality/interview-list.controller';
import { getQCUserPendingData } from '@/controllers/dataquality/qc-user-pending-data.controller';
import { getACWisePendingData } from '@/controllers/dataquality/ac-wise-pending-data.controller';
import { getInterviewDateWiseReport } from '@/controllers/dataquality/interview-date-wise.controller';
import { getEnumeratorWiseReport } from '@/controllers/dataquality/enumerator-wise.controller';
import { getAcWiseReport } from '@/controllers/dataquality/ac-wise-report.controller';
import { getAssignedAcReport } from '@/controllers/dataquality/assigned-ac-report.controller';
import { DemographicPCController } from '@/controllers/dataquality/demographic-pc.controller';
import { DataQualityDto } from '@/dto/dataquality/dataquality.dto';
import { QCTeamRegistrationDto } from '@/dto/dataquality/qc-team-registration.dto';
import { QCUserRegistrationQueryDto } from '@/dto/dataquality/qc-user-registration.dto';
import { QCUserProgressQueryDto } from '@/dto/dataquality/qc-user-progress.dto';
import { InterviewListDto } from '@/dto/dataquality/interview-list.dto';
import { QCUserPendingDataDto } from '@/dto/dataquality/qc-user-pending-data.dto';
import { ACWisePendingDataDto } from '@/dto/dataquality/ac-wise-pending-data.dto';
import { InterviewDateWiseDto } from '@/dto/dataquality/interview-date-wise.dto';
import { EnumeratorWiseDto } from '@/dto/dataquality/enumerator-wise.dto';
import { AssignedAcReportDto } from '@/dto/dataquality/assigned-ac-report.dto';
import { DemographicPCDto } from '@/dto/dataquality/demographic-pc.dto';

const router = Router();
const demographicPCController = new DemographicPCController();

/**
 * @swagger
 * tags:
 *   name: Data Quality Analytics
 *   description: Data quality and fieldwork progress tracking APIs
 *   name: QC Team Registration
 *   description: QC team registration and agency management APIs
 *   name: QC User Registration
 *   description: QC user registration and management APIs
 *   name: QC User Progress
 *   description: QC user progress and performance tracking APIs
 *   name: Interview List
 *   description: Interview list with QC information APIs
 *   name: QC User Pending Data
 *   description: QC user pending data and assignment APIs
 *   name: AC-wise Pending Data
 *   description: AC-wise pending data and QC breakdown APIs
 *   name: Interview Date Wise Report
 *   description: Interview date wise report and statistics APIs
 *   name: Enumerator Wise Report
 *   description: Enumerator wise report and statistics APIs
 *   name: AC Wise Report
 *   description: AC wise report and statistics APIs
 *   name: Assigned AC Report
 *   description: Assigned AC report and QC user assignment APIs
 *   name: Demographic PC
 *   description: Demographic PC analysis APIs for gender, age, locality, religion, social category, and caste
 */

/**
 * GET /api/dataquality
 * Get data quality and fieldwork progress summary
 */
router.get(
  '/',
  requireAuthMiddleware,
  asyncHandler(getDataQuality)
);

/**
 * GET /api/qc-team-registration
 * Get QC team registration and agency information
 */
router.get(
  '/qc-team-registration',
  requireAuthMiddleware,
  asyncHandler(getQCTeamRegistration)
);

/**
 * GET /api/qc-user-registration
 * Get QC user registration and management information
 */
router.get(
  '/qc-user-registration',
  requireAuthMiddleware,
  validateQuery(QCUserRegistrationQueryDto),
  asyncHandler(getQCUserRegistration)
);

/**
 * GET /api/qc-user-registration/{qcUserId}
 * Get QC user by ID for editing
 */
router.get(
  '/qc-user-registration/:qcUserId',
  requireAuthMiddleware,
  asyncHandler(getQCUserById)
);

/**
 * PUT /api/qc-user-registration/{qcUserId}
 * Update QC user registration information
 */
router.put(
  '/qc-user-registration/:qcUserId',
  requireAuthMiddleware,
  asyncHandler(updateQCUser)
);

/**
 * GET /api/progress/qc-user-progress
 * Get QC user progress and performance tracking data
 */
router.get(
  '/progress/qc-user-progress',
  requireAuthMiddleware,
  validateQuery(QCUserProgressQueryDto),
  asyncHandler(getQCUserProgress)
);

/**
 * GET /api/progress/interview-list
 * Get interview list with QC information
 */
router.get(
  '/progress/interview-list',
  requireAuthMiddleware,
  validateQuery(InterviewListDto),
  asyncHandler(getInterviewList)
);

/**
 * GET /api/progress/qc-user-pending-data
 * Get QC user pending data and assignments
 */
router.get(
  '/progress/qc-user-pending-data',
  requireAuthMiddleware,
  validateQuery(QCUserPendingDataDto),
  asyncHandler(getQCUserPendingData)
);

/**
 * GET /api/ac-wise-pending-data
 * Get AC-wise pending data and QC breakdowns
 */
router.get(
  '/ac-wise-pending-data',
  requireAuthMiddleware,
  validateQuery(ACWisePendingDataDto),
  asyncHandler(getACWisePendingData)
);

/**
 * GET /api/report/interview-date-wise
 * Get interview date wise report and statistics
 */
router.get(
  '/report/interview-date-wise',
  requireAuthMiddleware,
  validateQuery(InterviewDateWiseDto),
  asyncHandler(getInterviewDateWiseReport)
);

/**
 * GET /api/report/enumerator-wise
 * Get enumerator wise report and statistics
 */
router.get(
  '/report/enumerator-wise',
  requireAuthMiddleware,
  validateQuery(EnumeratorWiseDto),
  asyncHandler(getEnumeratorWiseReport)
);

/**
 * GET /api/report/acwisereport
 * Get AC wise report and statistics
 */
router.get(
  '/report/acwisereport',
  requireAuthMiddleware,
  asyncHandler(getAcWiseReport)
);

/**
 * GET /api/report/assigned-ac
 * Get assigned AC report for QC users
 */
router.get(
  '/report/assigned-ac',
  requireAuthMiddleware,
  validateQuery(AssignedAcReportDto),
  asyncHandler(getAssignedAcReport)
);

/**
 * GET /api/demographicpc/genderwise
 * Get gender-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/genderwise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getGenderWise
);

/**
 * GET /api/demographicpc/agewise
 * Get age-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/agewise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getAgeWise
);

/**
 * GET /api/demographicpc/localitywise
 * Get locality-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/localitywise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getLocalityWise
);

/**
 * GET /api/demographicpc/religionwise
 * Get religion-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/religionwise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getReligionWise
);

/**
 * GET /api/demographicpc/socialcategorywise
 * Get social category-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/socialcategorywise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getSocialCategoryWise
);

/**
 * GET /api/demographicpc/castewise
 * Get caste-wise demographic analysis for all PCs
 */
router.get(
  '/demographicpc/castewise',
  requireAuthMiddleware,
  validateQuery(DemographicPCDto),
  demographicPCController.getCasteWise
);


export default router;
