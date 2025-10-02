/**
 * QC User Pending Data Repository
 * PRIMARY USED IN PMT DASHBOARD - Data access layer for QC User Pending Data functionality
 */

import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { 
  IQCUserPendingDataRepository, 
  IQCUserPendingDataResponse, 
  IQCUserPendingDataFilters,
  IQCUserPendingDataRecord,
  IPagination
} from '@/interfaces/dataquality/qc-user-pending-data.interfaces';
import { BaseRepository } from '@/repositories/base.repository';
import { logger } from '@/utils/logger';

export class QCUserPendingDataRepository extends BaseRepository implements IQCUserPendingDataRepository {
  
  async getQCUserPendingData(filters: IQCUserPendingDataFilters): Promise<IQCUserPendingDataResponse> {
    try {
      // As per MD file: No parameters needed, returns all active QC users for the agency
      // Default values: status = 1 (Active), agency_id = 1 (Default agency)
      const agency_id = 1; // Default agency_id as per MD file
      const status = 1; // Active QC users

      // Main query to get all active QC users for the agency (as per MD file)
      const qcUsersQuery = `
        SELECT qc_id, name 
        FROM qc_user 
        WHERE agency_id = ? 
          AND status = ?
        ORDER BY qc_id ASC
      `;
      
      const qcUsers = await executeAnalyticsQuery<any>(qcUsersQuery, [agency_id, status]);
      
      if (qcUsers.length === 0) {
        // No QC users found, return empty result
        return {
          data: [],
          pagination: {
            page: 1,
            pageSize: false,
            totalCount: 0,
            pageCount: 1
          }
        };
      }

      // For each QC user, calculate pending interview count (as per MD file logic)
      const pendingDataRecords: IQCUserPendingDataRecord[] = [];
      
      for (const qcUser of qcUsers) {
        const qc_id = qcUser.qc_id;
        
        // Pending Interview Count Query (exactly as per MD file)
        const pendingCountQuery = `
          SELECT count(1) as pending_interview 
          FROM interview 
          WHERE status = 40 
            AND concat(ac_code,'_',interviewer_id) IN (
              SELECT concat(ac_code,'_',interviewer_id) as ac_interviewer 
              FROM qc_user_ac_interviewer 
              WHERE qc_user_id = ? 
                AND status = 1
            )
        `;
        
        const pendingResult = await executeAnalyticsQueryOne<any>(pendingCountQuery, [qc_id]);
        const pendingCount = pendingResult?.pending_interview || 0;
        
        pendingDataRecords.push({
          qc_id: qcUser.qc_id,
          name: qcUser.name,
          pending_interview: pendingCount
        });
      }

      // Calculate pagination (as per MD file: no pagination, pageSize = false)
      const totalCount = pendingDataRecords.length;
      const pageCount = 1; // No pagination

      const pagination: IPagination = {
        page: 1,
        pageSize: false,
        totalCount,
        pageCount
      };

      logger.info('QCUserPendingDataRepository: Successfully retrieved QC user pending data', {
        totalCount,
        returnedCount: pendingDataRecords.length,
        agency_id,
        status
      });

      return {
        data: pendingDataRecords,
        pagination
      };

    } catch (error) {
      this.logError('getQCUserPendingData', error);
      throw error;
    }
  }
}
