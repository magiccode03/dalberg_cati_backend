import { executeCatiQuery, executeCatiUpdate } from '@/database/cati';
import {
  ICatiQcAssignAcRequest,
  ICatiQcAssignAcResult,
  ICatiQcAssignAcRepository
} from '@/interfaces/cati-qc-assign-ac.interfaces';
import { logger } from '@/utils/logger';

export class CatiQcAssignAcRepository implements ICatiQcAssignAcRepository {
  /**
   * Assign AC to QC user
   */
  async assignAcToQc(assignData: ICatiQcAssignAcRequest): Promise<ICatiQcAssignAcResult> {
    logger.info('Assigning AC to QC user', { assignData });

    try {
      // Step 1: Get available interviews count (only those with call records)
      const countQuery = `
        SELECT COUNT(*) as available_count
        FROM cati_survey_calling_interview i
        INNER JOIN call_reports cr ON i.callid = cr.call_id
        WHERE i.status = 2
          AND i.ac_code = ?
          AND (i.qc_teleform_user_id = 0 OR i.qc_teleform_user_id IS NULL)
          AND i.thanks_future > 0
          AND i.consent = 1
          AND i.assign_qc = 1
          AND i.resp_age >= 18
          AND i.resp_registered_voter = 1
          AND i.callid IS NOT NULL
          AND i.callid != ''
          AND cr.talk_duration > 60
      `;

      const countResult = await executeCatiQuery<{ available_count: number }>(
        countQuery,
        [assignData.ac_code]
      );

      const availableCount = countResult[0]?.available_count || 0;

      if (availableCount === 0) {
        return {
          success: false,
          message: 'No available interviews found for this AC code',
          data: {
            teleform_user_id: assignData.teleform_user_id,
            ac_code: assignData.ac_code,
            assigned_count: 0,
            available_count: 0,
            qc_assign_date: ''
          }
        };
      }

      // Step 2: Get 150 random interview IDs (only those with call records)
      const limitCount = Math.min(150, availableCount);
      
      const selectQuery = `
        SELECT i.id
        FROM cati_survey_calling_interview i
        INNER JOIN call_reports cr ON i.callid = cr.call_id
        WHERE i.status = 2
          AND i.ac_code = ?
          AND (i.qc_teleform_user_id = 0 OR i.qc_teleform_user_id IS NULL)
          AND i.thanks_future > 0
          AND i.consent = 1
          AND i.resp_age >= 18
          AND i.resp_registered_voter = 1
          AND i.callid IS NOT NULL
          AND i.callid != ''
          AND cr.talk_duration > 60
          AND i.q5 IS NOT NULL
          AND i.q6 IS NOT NULL
          AND i.q8 IS NOT NULL
          AND i.resp_gender IS NOT NULL
          AND i.resp_age IS NOT NULL
          AND i.assign_qc = 1
          AND (
                (i.q5 IS NOT NULL AND i.resp_age >= 22)
                OR (i.q6 IS NOT NULL AND i.resp_age >= 19)
              )
        ORDER BY RAND()
        LIMIT ?
      `;

      const interviewResults = await executeCatiQuery<{ id: number }>(
        selectQuery,
        [assignData.ac_code, limitCount]
      );

      const interviewIds = interviewResults.map(row => row.id);

      if (interviewIds.length === 0) {
        return {
          success: false,
          message: 'No interviews available for assignment',
          data: {
            teleform_user_id: assignData.teleform_user_id,
            ac_code: assignData.ac_code,
            assigned_count: 0,
            available_count: availableCount,
            qc_assign_date: ''
          }
        };
      }

      // Step 3: Update the selected interviews
      const placeholders = interviewIds.map(() => '?').join(',');
      const assignedDate = new Date().toISOString().split('T')[0]; // Today's date in YYYY-MM-DD format

      const updateQuery = `
        UPDATE cati_survey_calling_interview
        SET qc_teleform_user_id = ?,
            qc_assign_date = ?,
            qc_status = 3
        WHERE id IN (${placeholders})
      `;

      const updateResult = await executeCatiUpdate(
        updateQuery,
        [assignData.teleform_user_id, assignedDate, ...interviewIds]
      );

      logger.info('Interviews assigned successfully', {
        teleform_user_id: assignData.teleform_user_id,
        ac_code: assignData.ac_code,
        assigned_count: updateResult.affectedRows,
        available_count: availableCount
      });

      return {
        success: true,
        message: `Successfully assigned ${updateResult.affectedRows} interviews to QC user`,
        data: {
          teleform_user_id: assignData.teleform_user_id,
          ac_code: assignData.ac_code,
          assigned_count: updateResult.affectedRows,
          available_count: availableCount,
          qc_assign_date: assignedDate
        }
      };
    } catch (error) {
      logger.error('Error assigning AC to QC user', { assignData, error });
      throw error;
    }
  }
}

