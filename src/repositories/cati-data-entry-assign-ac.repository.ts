import { executeCatiQuery, executeCatiUpdate } from '@/database/cati';
import {
  ICatiDataEntryAssignAcRequest,
  ICatiDataEntryAssignAcResult,
  ICatiDataEntryUnassignAcRequest,
  ICatiDataEntryUnassignAcResult,
  ICatiDataEntryAssignAcRepository
} from '@/interfaces/cati-data-entry-assign-ac.interfaces';
import { logger } from '@/utils/logger';

export class CatiDataEntryAssignAcRepository implements ICatiDataEntryAssignAcRepository {
  /**
   * Assign AC interviews to a data-entry user
   */
  async assignAcToDataEntry(assignData: ICatiDataEntryAssignAcRequest): Promise<ICatiDataEntryAssignAcResult> {
    logger.info('Assigning AC to Data-Entry user', { assignData });

    try {
      const countQuery = `
        SELECT COUNT(*) as available_count
        FROM cati_survey_calling_interview i
        INNER JOIN call_reports cr ON i.callid = cr.call_id
        WHERE i.status = 4
          AND i.ac_code = ?
          AND i.data_entry_user IS NULL
          AND i.data_entry_status = 0
          AND i.data_entry_assign_date IS NULL
          AND i.callid IS NOT NULL
          AND i.callid != ''
          AND ((cr.talk_duration > 180 AND DATE(i.call_date) <= '2025-11-05') OR (cr.talk_duration > 60 AND DATE(i.call_date) > '2025-11-05'))
      `;

      const countResult = await executeCatiQuery<{ available_count: number }>(countQuery, [assignData.ac_code]);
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
            data_entry_assign_date: ''
          }
        };
      }

      const limitCount = Math.min(150, availableCount);
      const selectQuery = `
        SELECT i.id
        FROM cati_survey_calling_interview i
        INNER JOIN call_reports cr ON i.callid = cr.call_id
        WHERE i.status = 4
          AND i.ac_code = ?
          AND i.data_entry_user IS NULL
          AND i.data_entry_status = 0
          AND i.data_entry_assign_date IS NULL
          AND i.callid IS NOT NULL
          AND i.callid != ''
          AND ((cr.talk_duration > 180 AND DATE(i.call_date) <= '2025-11-05') OR (cr.talk_duration > 60 AND DATE(i.call_date) > '2025-11-05'))
        ORDER BY RAND()
        LIMIT ?
      `;

      const interviewResults = await executeCatiQuery<{ id: number }>(selectQuery, [assignData.ac_code, limitCount]);
      const interviewIds = interviewResults.map(r => r.id);

      if (interviewIds.length === 0) {
        return {
          success: false,
          message: 'No interviews available for assignment',
          data: {
            teleform_user_id: assignData.teleform_user_id,
            ac_code: assignData.ac_code,
            assigned_count: 0,
            available_count: availableCount,
            data_entry_assign_date: ''
          }
        };
      }

      const placeholders = interviewIds.map(() => '?').join(',');
      const assignDate = new Date().toISOString().split('T')[0];
      const updateQuery = `
        UPDATE cati_survey_calling_interview
        SET data_entry_user = ?,
            data_entry_assign_date = ?,
            data_entry_status = 0
        WHERE id IN (${placeholders})
      `;

      const updateResult = await executeCatiUpdate(updateQuery, [assignData.teleform_user_id, assignDate, ...interviewIds]);

      logger.info('Interviews assigned to data-entry user', {
        teleform_user_id: assignData.teleform_user_id,
        ac_code: assignData.ac_code,
        assigned_count: updateResult.affectedRows,
        available_count: availableCount
      });

      return {
        success: true,
        message: `Successfully assigned ${updateResult.affectedRows} interviews to data-entry user`,
        data: {
          teleform_user_id: assignData.teleform_user_id,
          ac_code: assignData.ac_code,
          assigned_count: updateResult.affectedRows,
          available_count: availableCount,
          data_entry_assign_date: assignDate
        }
      };
    } catch (error) {
      logger.error('Error assigning AC to data-entry user', { assignData, error });
      throw error;
    }
  }

  /**
   * Unassign data-entry user from AC interviews
   */
  async unassignAcFromDataEntry(unassignData: ICatiDataEntryUnassignAcRequest): Promise<ICatiDataEntryUnassignAcResult> {
    logger.info('Unassigning data-entry user from AC interviews', { unassignData });
    try {
      const selectQuery = `
        SELECT id
        FROM cati_survey_calling_interview
        WHERE data_entry_user = ?
          AND ac_code = ?
          AND data_entry_status = 0
      `;

      const assignedSurveys = await executeCatiQuery<{ id: number }>(selectQuery, [unassignData.teleform_user_id, unassignData.ac_code]);

      if (assignedSurveys.length === 0) {
        return {
          unassigned_count: 0,
          teleform_user_id: unassignData.teleform_user_id,
          ac_code: unassignData.ac_code,
          unassignment_date: new Date().toISOString(),
          unassigned_survey_ids: [],
          message: 'No surveys found to unassign from data-entry user'
        };
      }

      const surveyIds = assignedSurveys.map(s => s.id);
      const surveyIdPlaceholders = surveyIds.map(() => '?').join(',');

      const updateQuery = `
        UPDATE cati_survey_calling_interview
        SET data_entry_user = NULL,
            data_entry_assign_date = NULL,
            data_entry_status = 0,
            data_entry_complete_date = NULL
        WHERE id IN (${surveyIdPlaceholders})
          AND ac_code = ?
      `;

      const updateResult = await executeCatiUpdate(updateQuery, [...surveyIds, unassignData.ac_code]);

      logger.info('Unassigned data-entry user from surveys', {
        teleform_user_id: unassignData.teleform_user_id,
        ac_code: unassignData.ac_code,
        unassigned_count: updateResult.affectedRows
      });

      return {
        unassigned_count: updateResult.affectedRows,
        teleform_user_id: unassignData.teleform_user_id,
        ac_code: unassignData.ac_code,
        unassignment_date: new Date().toISOString(),
        unassigned_survey_ids: surveyIds,
        message: `Successfully unassigned ${updateResult.affectedRows} surveys from data-entry user ${unassignData.teleform_user_id}`
      };
    } catch (error) {
      logger.error('Error unassigning data-entry user from surveys', { unassignData, error });
      throw error;
    }
  }
}
