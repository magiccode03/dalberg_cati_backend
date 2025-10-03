import { executeCatiQuery, executeCatiQueryOne, executeCatiInsert } from '@/database/cati';
import { ICallerMasterData, ICatiSurveyCallingInterview, ICatiAssignmentStats } from '@/interfaces/cati-survey.interfaces';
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
   */
  async getAvailableCallerData(acCode: number, limit: number = 20): Promise<ICallerMasterData[]> {
    try {
      logger.info('Fetching available caller data for assignment', { acCode, limit });

      const query = `
        SELECT ac_code, phone, status
        FROM ${this.callerMasterDataTable}
        WHERE ac_code = ? AND status = 1
        ORDER BY RAND()
        LIMIT ?
      `;

      const results = await executeCatiQuery<ICallerMasterData>(query, [acCode.toString(), limit]);

      logger.info('Available caller data retrieved', { 
        acCode, 
        requested: limit, 
        found: results.length 
      });

      return results;
    } catch (error) {
      logger.error('Error fetching available caller data:', { acCode, limit, error });
      throw error;
    }
  }

  /**
   * Get count of available caller data for AC
   */
  async getAvailableCallerDataCount(acCode: number): Promise<number> {
    try {
      logger.info('Getting count of available caller data', { acCode });

      const query = `
        SELECT COUNT(*) as count
        FROM ${this.callerMasterDataTable}
        WHERE ac_code = ? AND status = 1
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
   * Assign caller data to telecaller
   */
  async assignCallerDataToTelecaller(
    callerData: ICallerMasterData[],
    teleformUserId: number,
    acCode: number
  ): Promise<{ assignedCount: number; assignedPhones: string[] }> {
    try {
      logger.info('Assigning caller data to telecaller', { 
        teleformUserId, 
        acCode, 
        dataCount: callerData.length 
      });

      const assignedPhones: string[] = [];
      let assignedCount = 0;

      // Process each caller data record
      for (const caller of callerData) {
        try {
          // Prepare survey calling interview record
          const surveyInterviewRecord: Partial<ICatiSurveyCallingInterview> = {
            survey_data_id: 0, // Default value
            agency_id: 1, // Default agency ID
            teleform_user_id: teleformUserId,
            generate_date: new Date(),
            track: 0,
            calling_group: 1,
            priority: 0,
            status: 0, // Assigned but not called yet
            ac_code: acCode,
            phone: caller.phone,
            call_attempt: 0,
            call_received: 0,
            created_at: Math.floor(Date.now() / 1000), // Unix timestamp
            created_by: teleformUserId,
            updated_at: Math.floor(Date.now() / 1000),
            updated_by: teleformUserId
          };

          // Insert into survey calling interview table
          const insertQuery = `
            INSERT INTO ${this.surveyInterviewTable} (
              survey_data_id, agency_id, teleform_user_id, generate_date,
              track, calling_group, priority, status, ac_code, phone,
              call_attempt, call_received, created_at, created_by,
              updated_at, updated_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `;

          const insertParams = [
            surveyInterviewRecord.survey_data_id,
            surveyInterviewRecord.agency_id,
            surveyInterviewRecord.teleform_user_id,
            surveyInterviewRecord.generate_date,
            surveyInterviewRecord.track,
            surveyInterviewRecord.calling_group,
            surveyInterviewRecord.priority,
            surveyInterviewRecord.status,
            surveyInterviewRecord.ac_code,
            surveyInterviewRecord.phone,
            surveyInterviewRecord.call_attempt,
            surveyInterviewRecord.call_received,
            surveyInterviewRecord.created_at,
            surveyInterviewRecord.created_by,
            surveyInterviewRecord.updated_at,
            surveyInterviewRecord.updated_by
          ];

          const insertResult = await executeCatiInsert(insertQuery, insertParams);

          if (insertResult.affectedRows > 0) {
            assignedCount++;
            assignedPhones.push(caller.phone);

            // Update caller master data status to 0 (assigned)
            const updateQuery = `
              UPDATE ${this.callerMasterDataTable}
              SET status = 0
              WHERE ac_code = ? AND phone = ?
            `;

            await executeCatiQuery(updateQuery, [caller.ac_code, caller.phone]);

            logger.debug('Caller data assigned successfully', {
              phone: caller.phone,
              acCode: caller.ac_code,
              teleformUserId
            });
          }
        } catch (recordError) {
          logger.error('Error assigning individual caller record:', {
            caller,
            teleformUserId,
            error: recordError
          });
          // Continue with next record instead of failing entire batch
        }
      }

      logger.info('Caller data assignment completed', {
        teleformUserId,
        acCode,
        totalRequested: callerData.length,
        assignedCount,
        assignedPhones
      });

      return { assignedCount, assignedPhones };
    } catch (error) {
      logger.error('Error assigning caller data to telecaller:', {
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

      // Get records assigned to this telecaller for this AC
      const assignedQuery = `
        SELECT COUNT(*) as count
        FROM ${this.surveyInterviewTable}
        WHERE ac_code = ? AND teleform_user_id = ?
      `;

      const assignedResult = await executeCatiQueryOne<{ count: number }>(
        assignedQuery, 
        [acCode, teleformUserId]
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
          csi.ac_code,
          csi.phone,
          csi.status,
          csi.generate_date,
          csi.created_at,
          sma.ac_name,
          sma.district_name
        FROM ${this.surveyInterviewTable} csi
        LEFT JOIN ${this.surveyMasterTable} sma ON csi.ac_code = sma.ac_code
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
}
