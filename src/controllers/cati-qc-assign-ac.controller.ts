import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { logger } from '@/utils/logger';
import { CatiQcAssignAcService } from '@/services/cati-qc-assign-ac.service';
import { ICatiQcAssignAcResult } from '@/interfaces/cati-qc-assign-ac.interfaces';
import { CatiQcAssignAcDto } from '@/dto/cati-qc-assign-ac.dto';
import { validate } from 'class-validator';

const catiQcAssignAcService = new CatiQcAssignAcService();

/**
 * @swagger
 * /api/cati/qc/assign-ac:
 *   post:
 *     summary: Assign interviews to QC user
 *     description: |
 *       Assigns up to 150 random interviews from a specific AC to a QC user.
 *       
 *       **Assignment Logic:**
 *       - Finds interviews where:
 *         - `status = 2` (completed)
 *         - `ac_code` matches the provided AC code
 *         - `qc_teleform_user_id` is NULL or 0 (not assigned)
 *         - `thanks_future > 0` (interview completed successfully)
 *         - `consent = 1` (user consented)
 *         - `callid` exists in `call_reports` table (has call record)
 *       - Randomly selects up to 150 interviews
 *       - Updates the selected interviews with:
 *         - `qc_teleform_user_id` = provided teleform_user_id
 *         - `qc_assign_date` = current date
 *         - `qc_status` = 3 (pending QC)
 *       
 *       **Use Cases:**
 *       - Assign interviews to QC users for quality control
 *       - Distribute workload among QC team members
 *       - Track QC assignment dates
 *     tags: [CATI QC Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - teleform_user_id
 *               - ac_code
 *             properties:
 *               teleform_user_id:
 *                 type: integer
 *                 description: QC user ID to assign interviews to
 *                 example: 1024
 *               ac_code:
 *                 type: integer
 *                 description: AC code to assign interviews from
 *                 example: 126
 *     responses:
 *       200:
 *         description: Interviews assigned successfully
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
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     message:
 *                       type: string
 *                       example: "Successfully assigned 150 interviews to QC user"
 *                     data:
 *                       type: object
 *                       properties:
 *                         teleform_user_id:
 *                           type: number
 *                           example: 1024
 *                         ac_code:
 *                           type: number
 *                           example: 126
 *                         assigned_count:
 *                           type: number
 *                           description: Number of interviews actually assigned
 *                           example: 150
 *                         available_count:
 *                           type: number
 *                           description: Total number of available interviews
 *                           example: 200
 *                         qc_assign_date:
 *                           type: string
 *                           format: date
 *                           example: "2025-10-14"
 *                 message:
 *                   type: string
 *                   example: "Interviews assigned successfully"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - validation errors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Validation failed"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                         example: "teleform_user_id"
 *                       message:
 *                         type: string
 *                         example: "Teleform user ID is required"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const assignAcToQc = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    logger.info('Assigning AC to QC user', { userId: req.user?.id, body: req.body });

    // Create and validate DTO
    const assignDto = new CatiQcAssignAcDto();
    Object.assign(assignDto, req.body);

    const errors = await validate(assignDto);
    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return ResponseHelper.badRequest(res, `Validation failed: ${errorMessages.join('; ')}`);
    }

    const result: ICatiQcAssignAcResult = await catiQcAssignAcService.assignAcToQc({
      teleform_user_id: assignDto.teleform_user_id,
      ac_code: assignDto.ac_code
    });

    if (!result.success) {
      return ResponseHelper.badRequest(res, result.message);
    }

    logger.info('Interviews assigned successfully', { 
      userId: req.user?.id,
      teleform_user_id: result.data.teleform_user_id,
      ac_code: result.data.ac_code,
      assigned_count: result.data.assigned_count
    });

    return ResponseHelper.success(res, result, 'Interviews assigned successfully');
  } catch (error) {
    logger.error('Error assigning AC to QC user:', { error, userId: req.user?.id });
    next(error);
  }
};

