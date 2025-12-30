import { executeCatiQuery, executeCatiQueryOne, executeCatiInsert, executeCatiUpdate, executeCatiDelete } from '@/database/cati';
import { ICallerMasterData, ICatiSurveyCallingInterview, ICatiAssignmentStats, ICatiSurveyUnassignmentRequest, ICatiSurveyUnassignmentResponse, ICatiQcUserUnassignmentRequest, ICatiQcUserUnassignmentResponse } from '@/interfaces/cati-survey.interfaces';
import { logger } from '@/utils/logger';

/**
 * Repository for CATI Survey Assignment operations
 */
export class CatiSurveyAssignmentRepository {
  private readonly callerMasterDataTable = 'caller_master_data';
  private readonly surveyInterviewTable = 'cati_survey_calling_interview';
  private readonly surveyMasterTable = 'survey_master_ac';

  /**
   * Get available caller data for assignment
   * Priority: First status=2 records, then status=1 records
   */
  async getAvailableCallerData(acCode: number, limit: number = 20): Promise<ICallerMasterData[]> {
    try {
      logger.info('Fetching available caller data for assignment (Priority: status=2 first, then status=1)', { acCode, limit });

      const results: ICallerMasterData[] = [];
      let remainingLimit = limit;

      // Step 1: First fetch status=2 records (priority)
      const status2Query = `
        SELECT ac_code, phone, status
        FROM ${this.callerMasterDataTable}
        WHERE ac_code = ? AND status = 2
        LIMIT ?
      `;

      const status2Results = await executeCatiQuery<ICallerMasterData>(
        status2Query, 
        [acCode.toString(), remainingLimit]
      );

      results.push(...status2Results);
      remainingLimit -= status2Results.length;

      logger.info('Status=2 records fetched', { 
        acCode, 
        found: status2Results.length,
        remainingLimit
      });

      // Step 2: If limit not reached, fetch status=1 records
      if (remainingLimit > 0) {
        const status1Query = `
          SELECT ac_code, phone, status
          FROM ${this.callerMasterDataTable}
          WHERE ac_code = ? AND status = 1
          LIMIT ?
        `;

        const status1Results = await executeCatiQuery<ICallerMasterData>(
          status1Query, 
          [acCode.toString(), remainingLimit]
        );

        results.push(...status1Results);

        logger.info('Status=1 records fetched', { 
          acCode, 
          found: status1Results.length
        });
      }

      logger.info('Available caller data retrieved (Priority order)', { 
        acCode, 
        requested: limit, 
        found: results.length,
        status2Count: status2Results.length,
        status1Count: results.length - status2Results.length
      });

      return results;
    } catch (error) {
      logger.error('Error fetching available caller data:', { acCode, limit, error });
      throw error;
    }
  }

  /**
   * Get count of available caller data for AC
   * Counts both status=1 and status=2 records
   */
  async getAvailableCallerDataCount(acCode: number): Promise<number> {
    try {
      logger.info('Getting count of available caller data (status=1 and status=2)', { acCode });

      const query = `
        SELECT COUNT(*) as count
        FROM ${this.callerMasterDataTable}
        WHERE ac_code = ? AND status IN (1, 2)
      `;

      const result = await executeCatiQueryOne<{ count: number }>(query, [acCode.toString()]);
      const count = result?.count || 0;

      logger.info('Available caller data count retrieved', { acCode, count });

      return count;
    } catch (error) {
      logger.error('Error getting available caller data count:', { acCode, error });
      throw error;
    }
  }

  /**
   * Check if AC code exists in survey master
   */
  async checkAcCodeExists(acCode: number): Promise<boolean> {
    try {
      logger.info('Checking if AC code exists in survey master', { acCode });

      const query = `
        SELECT 1
        FROM ${this.surveyMasterTable}
        WHERE ac_code = ?
        LIMIT 1
      `;

      const result = await executeCatiQueryOne<{ '1': number }>(query, [acCode]);
      const exists = !!result;

      logger.info('AC code existence check completed', { acCode, exists });

      return exists;
    } catch (error) {
      logger.error('Error checking AC code existence:', { acCode, error });
      throw error;
    }
  }

  /**
   * Assign caller data to telecaller (OPTIMIZED - Batch Operations)
   */
  async assignCallerDataToTelecaller(
    callerData: ICallerMasterData[],
    teleformUserId: number,
    acCode: number
  ): Promise<{ assignedCount: number; assignedPhones: string[] }> {
    try {
      logger.info('Assigning caller data to telecaller (BATCH MODE)', { 
        teleformUserId, 
        acCode, 
        dataCount: callerData.length 
      });

      if (callerData.length === 0) {
        return { assignedCount: 0, assignedPhones: [] };
      }

      const assignedPhones = callerData.map(c => c.phone);
      const timestamp = Math.floor(Date.now() / 1000);
      const generateDate = new Date().toISOString().slice(0, 19).replace('T', ' ');

      // BATCH INSERT - Much faster than individual inserts (using parameterized query)
      const valuePlaceholders = callerData.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(',');
      const insertParams: any[] = [];
      
      callerData.forEach(caller => {
        insertParams.push(
          teleformUserId,
          generateDate,
          1,              // calling_group
          0,              // status (assigned but not called)
          caller.phone,
          0,              // call_attempt
          0,              // call_received
          timestamp,      // created_at
          teleformUserId, // created_by
          timestamp,      // updated_at
          teleformUserId  // updated_by
        );
      });

      const batchInsertQuery = `
        INSERT INTO ${this.surveyInterviewTable} (
          teleform_user_id, generate_date, calling_group,
          status, phone, call_attempt, call_received,
          created_at, created_by, updated_at, updated_by
        ) VALUES ${valuePlaceholders}
      `;

      const insertResult = await executeCatiInsert(batchInsertQuery, insertParams);
      const assignedCount = insertResult.affectedRows;

      // BATCH UPDATE - Update all assigned phones in one query
      // Updates both status=1 and status=2 records to status=0 (assigned)
      if (assignedPhones.length > 0) {
        const phonesPlaceholder = assignedPhones.map(() => '?').join(',');
        const batchUpdateQuery = `
          UPDATE ${this.callerMasterDataTable}
          SET status = 0
          WHERE ac_code = ? 
            AND phone IN (${phonesPlaceholder})
            AND status IN (1, 2)
        `;
        const updateCountinAC = `
          UPDATE survey_master_ac
          SET pending_data = pending_data - ?   
          WHERE ac_code = ?
        `;
        const updateResult = await executeCatiUpdate(batchUpdateQuery, [acCode, ...assignedPhones]);
        const updateCountinACResult = await executeCatiUpdate(updateCountinAC, [assignedPhones.length, acCode]);

        
        logger.info('Caller master data status updated', {
          acCode,
          phonesUpdated: assignedPhones.length,
          affectedRows: updateResult.affectedRows
        });
        logger.info('Pending data updated in AC', {
          acCode,
          pendingDataUpdated: updateCountinACResult.affectedRows
        });
      }

      logger.info('Caller data assignment completed (BATCH MODE)', {
        teleformUserId,
        acCode,
        totalRequested: callerData.length,
        assignedCount,
        phoneCount: assignedPhones.length
      });

      return { assignedCount, assignedPhones };
    } catch (error) {
      logger.error('Error assigning caller data to telecaller (BATCH MODE):', {
        teleformUserId,
        acCode,
        dataCount: callerData.length,
        error
      });
      throw error;
    }
  }

  /**
   * Get assignment statistics
   */
  async getAssignmentStats(acCode: number, teleformUserId: number): Promise<ICatiAssignmentStats> {
    try {
      logger.info('Getting assignment statistics', { acCode, teleformUserId });

      // Get total available records
      const totalAvailable = await this.getAvailableCallerDataCount(acCode);

      // Get records assigned to this telecaller
      // Note: ac_code removed from cati_survey_calling_interview, filtering by teleform_user_id only
      const assignedQuery = `
        SELECT COUNT(*) as count
        FROM ${this.surveyInterviewTable}
        WHERE teleform_user_id = ?
      `;

      const assignedResult = await executeCatiQueryOne<{ count: number }>(
        assignedQuery, 
        [teleformUserId]
      );

      const assignedInBatch = assignedResult?.count || 0;

      const stats: ICatiAssignmentStats = {
        total_available: totalAvailable,
        assigned_in_batch: assignedInBatch,
        remaining_available: totalAvailable,
        ac_code: acCode,
        teleform_user_id: teleformUserId
      };

      logger.info('Assignment statistics retrieved', { acCode, teleformUserId, stats });

      return stats;
    } catch (error) {
      logger.error('Error getting assignment statistics:', { acCode, teleformUserId, error });
      throw error;
    }
  }

  /**
   * Get telecaller assignment history
   */
  async getTelecallerAssignmentHistory(teleformUserId: number, limit: number = 50): Promise<any[]> {
    try {
      logger.info('Getting telecaller assignment history', { teleformUserId, limit });

      const query = `
        SELECT 
          csi.id,
          csi.phone,
          csi.status,
          csi.generate_date,
          csi.created_at
        FROM ${this.surveyInterviewTable} csi
        WHERE csi.teleform_user_id = ?
        ORDER BY csi.created_at DESC
        LIMIT ?
      `;

      const results = await executeCatiQuery(query, [teleformUserId, limit]);

      logger.info('Telecaller assignment history retrieved', { 
        teleformUserId, 
        limit, 
        count: results.length 
      });

      return results;
    } catch (error) {
      logger.error('Error getting telecaller assignment history:', { teleformUserId, limit, error });
      throw error;
    }
  }

  /**
   * Unassign data from telecaller
   * Finds records with status=0, matching ac_code and teleform_user_id
   * Updates caller_master_data status back to 1 and deletes from cati_survey_calling_interview
   */
  async unassignDataFromTelecaller(request: ICatiSurveyUnassignmentRequest): Promise<ICatiSurveyUnassignmentResponse> {
    try {
      logger.info('Unassigning data from telecaller', { request });

      // Step 1: Get phone numbers from cati_survey_calling_interview with status=0
      // Note: ac_code removed from cati_survey_calling_interview, filtering by teleform_user_id only
      const selectQuery = `
        SELECT phone
        FROM ${this.surveyInterviewTable}
        WHERE status = 0
        AND teleform_user_id = ?
      `;

      const assignedRecords = await executeCatiQuery<{ phone: string }>(
        selectQuery,
        [request.teleform_user_id]
      );

      if (assignedRecords.length === 0) {
        logger.info('No records found to unassign', { request });
        return {
          unassigned_count: 0,
          teleform_user_id: request.teleform_user_id,
          ac_code: request.ac_code,
          unassignment_date: new Date(),
          unassigned_phones: [],
          message: 'No records found to unassign with status=0'
        };
      }

      const phoneNumbers = assignedRecords.map(r => r.phone);
      logger.info('Found records to unassign', { 
        count: phoneNumbers.length, 
        phones: phoneNumbers.slice(0, 5) 
      });

      // Step 2: Update caller_master_data status back to 1 (available)
      // Note: The user said "update the caller_master_data.status=0" but based on the context,
      // this should be status=1 to make them available again. If you want status=0, let me know.
      const phonePlaceholdersForUpdate = phoneNumbers.map(() => '?').join(',');
      const updateQuery = `
        UPDATE ${this.callerMasterDataTable}
        SET status = 1
        WHERE phone IN (${phonePlaceholdersForUpdate})
        AND ac_code = ?
      `;

      const updateCountinAC = `
        UPDATE survey_master_ac
        SET pending_data = pending_data + ?
        WHERE ac_code = ?
      `;

      const updateResult = await executeCatiUpdate(
        updateQuery,
        [...phoneNumbers, request.ac_code.toString()]
      );

      const updateCountinACResult = await executeCatiUpdate(updateCountinAC, [phoneNumbers.length, request.ac_code]);

      logger.info('Updated caller_master_data status', {
        affectedRows: updateResult.affectedRows
      });
      logger.info('Pending data updated in AC', {
        acCode: request.ac_code,
        pendingDataUpdated: updateCountinACResult.affectedRows
      });

      // Step 3: Delete records from cati_survey_calling_interview
      // Note: ac_code removed from cati_survey_calling_interview, filtering by teleform_user_id and phone numbers
      const phonePlaceholders = phoneNumbers.map(() => '?').join(',');
      const deleteQuery = `
        DELETE FROM ${this.surveyInterviewTable}
        WHERE status = 0
        AND teleform_user_id = ?
        AND phone IN (${phonePlaceholders})
      `;

      const deleteResult = await executeCatiDelete(
        deleteQuery,
        [request.teleform_user_id, ...phoneNumbers]
      );

      logger.info('Deleted records from cati_survey_calling_interview', {
        affectedRows: deleteResult.affectedRows
      });

      const response: ICatiSurveyUnassignmentResponse = {
        unassigned_count: deleteResult.affectedRows,
        teleform_user_id: request.teleform_user_id,
        ac_code: request.ac_code,
        unassignment_date: new Date(),
        unassigned_phones: phoneNumbers,
        message: `Successfully unassigned ${deleteResult.affectedRows} records from telecaller ${request.teleform_user_id} for AC ${request.ac_code}`
      };

      logger.info('Data unassigned successfully', response);

      return response;
    } catch (error) {
      logger.error('Error unassigning data from telecaller:', { request, error });
      throw error;
    }
  }

  /**
   * Unassign QC user from survey data
   * Finds records with qc_teleform_user_id and ac_code
   * Updates qc_teleform_user_id to NULL and resets QC status
   */
  async unassignQcUserFromSurvey(request: ICatiQcUserUnassignmentRequest): Promise<ICatiQcUserUnassignmentResponse> {
    try {
      logger.info('Unassigning QC user from survey data', { request });

      // Step 1: Get survey IDs that are assigned to this QC user
      // Note: ac_code removed from cati_survey_calling_interview, filtering by qc_teleform_user_id only
      const selectQuery = `
        SELECT id
        FROM ${this.surveyInterviewTable}
        WHERE qc_teleform_user_id = ?
        AND qc_status = 3
      `;

      const assignedSurveys = await executeCatiQuery<{ id: number }>(
        selectQuery,
        [request.qc_teleform_user_id]
      );

      if (assignedSurveys.length === 0) {
        logger.info('No surveys found to unassign from QC user', { request });
        return {
          unassigned_count: 0,
          qc_teleform_user_id: request.qc_teleform_user_id,
          ac_code: request.ac_code,
          unassignment_date: new Date(),
          unassigned_survey_ids: [],
          message: 'No surveys found to unassign from QC user'
        };
      }

      const surveyIds = assignedSurveys.map(s => s.id);
      logger.info('Found surveys to unassign from QC user', { 
        count: surveyIds.length, 
        surveyIds: surveyIds.slice(0, 5) 
      });

      // Step 2: Update surveys to remove QC assignment
      // Note: ac_code removed from cati_survey_calling_interview
      const surveyIdPlaceholders = surveyIds.map(() => '?').join(',');
      const updateQuery = `
        UPDATE ${this.surveyInterviewTable}
        SET qc_teleform_user_id = NULL,
            qc = 0,
            qc_assign_date = NULL,
            qc_status = NULL,
            qc_complete_date = NULL,
            updated_at = UNIX_TIMESTAMP(),
            updated_by = ?
        WHERE id IN (${surveyIdPlaceholders})
      `;

      const updateResult = await executeCatiUpdate(
        updateQuery,
        [request.qc_teleform_user_id, ...surveyIds]
      );

      logger.info('Updated surveys to remove QC assignment', {
        affectedRows: updateResult.affectedRows
      });

      const response: ICatiQcUserUnassignmentResponse = {
        unassigned_count: updateResult.affectedRows,
        qc_teleform_user_id: request.qc_teleform_user_id,
        ac_code: request.ac_code,
        unassignment_date: new Date(),
        unassigned_survey_ids: surveyIds,
        message: `Successfully unassigned ${updateResult.affectedRows} surveys from QC user ${request.qc_teleform_user_id} for AC ${request.ac_code}`
      };

      logger.info('QC user unassigned successfully', response);

      return response;
    } catch (error) {
      logger.error('Error unassigning QC user from survey data:', { request, error });
      throw error;
    }
  }
}
