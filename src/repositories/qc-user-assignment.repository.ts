import { executeAnalyticsQuery, executeAnalyticsQueryOne } from '@/database/analytics';
import { logger } from '@/utils/logger';
import {
  IQcUserAssignment,
  IQcUserAssignmentFilters,
  IQcUserAssignmentRepository,
  IInterviewerAssignment,
  IQcUserAssignmentResponse
} from '@/interfaces/qc-user-assignment.interfaces';

export class QcUserAssignmentRepository implements IQcUserAssignmentRepository {
  /**
   * Get QC user assignments with AC and interviewer details
   */
  async getQcUserAssignments(filters: IQcUserAssignmentFilters): Promise<IQcUserAssignmentResponse> {
    try {
      logger.debug('QC User Assignment Repository: Fetching assignments', { filters });

      // Build WHERE clause
      const conditions: string[] = [];
      const params: any[] = [];

      // Always filter for interviews assigned to QC
      conditions.push('interview.qc_id IS NOT NULL');
      conditions.push('interview.interviewer_id IS NOT NULL');

      if (filters.qc_id) {
        conditions.push('interview.qc_id = ?');
        params.push(filters.qc_id);
      }

      if (filters.ac_code) {
        conditions.push('interview.ac_code = ?');
        params.push(filters.ac_code);
      }

      if (filters.interviewer_id) {
        conditions.push('interview.interviewer_id = ?');
        params.push(filters.interviewer_id);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Pagination
      const page = filters.page || 1;
      const pageSize = filters.pageSize || 20;
      const offset = (page - 1) * pageSize;

      // Count total distinct QC users
      const countQuery = `
        SELECT COUNT(DISTINCT qc_user.qc_id) as total
        FROM qc_user
        INNER JOIN interview ON qc_user.qc_id = interview.qc_id
        LEFT JOIN master_ac ac ON interview.ac_code = ac.ac_code
        ${whereClause}
      `;

      logger.debug('Executing count query', { countQuery, params });

      const countResult = await executeAnalyticsQueryOne<{ total: number }>(countQuery, params);
      const totalCount = countResult?.total || 0;
      const totalPages = Math.ceil(totalCount / pageSize);

      // Get paginated QC user IDs
      const qcUserIdsQuery = `
        SELECT DISTINCT qc_user.qc_id
        FROM qc_user
        INNER JOIN interview ON qc_user.qc_id = interview.qc_id
        LEFT JOIN master_ac ac ON interview.ac_code = ac.ac_code
        ${whereClause}
        ORDER BY qc_user.qc_id ASC
        LIMIT ${pageSize} OFFSET ${offset}
      `;

      logger.debug('Executing QC user IDs query', { qcUserIdsQuery, params });

      const qcUserIdsResults = await executeAnalyticsQuery<{ qc_id: number }>(qcUserIdsQuery, params);
      const qcUserIds = qcUserIdsResults.map(row => parseInt(row.qc_id as any) || 0);

      if (qcUserIds.length === 0) {
        return {
          data: [],
          pagination: {
            current_page: page,
            total_pages: totalPages,
            total_count: totalCount,
            page_size: pageSize,
            has_next: page < totalPages,
            has_previous: page > 1
          }
        };
      }

      // Query to get all assignments for the paginated QC users
      const assignmentConditions = [...conditions];
      assignmentConditions.push(`qc_user.qc_id IN (${qcUserIds.join(',')})`);
      const assignmentWhereClause = `WHERE ${assignmentConditions.join(' AND ')}`;

      const query = `
        SELECT 
          qc_user.qc_id,
          qc_user.name as qc_user_name,
          interview.ac_code,
          ac.ac_name,
          interview.interviewer_id,
          COUNT(CASE WHEN interview.audio_qc_status = 3 THEN 1 END) as qc_pending,
          COUNT(CASE WHEN interview.audio_qc_status < 3 AND interview.audio_qc > 0 THEN 1 END) as qc_completed,
          COUNT(CASE WHEN interview.qc_id IS NOT NULL THEN 1 END) as qc_total
        FROM qc_user
        INNER JOIN interview ON qc_user.qc_id = interview.qc_id
        LEFT JOIN master_ac ac ON interview.ac_code = ac.ac_code
        ${assignmentWhereClause}
        GROUP BY qc_user.qc_id, qc_user.name, interview.ac_code, ac.ac_name, interview.interviewer_id
        ORDER BY qc_user.qc_id ASC, interview.ac_code ASC, interview.interviewer_id ASC
      `;

      logger.debug('Executing QC user assignment query', { query, params });

      const results = await executeAnalyticsQuery<any>(query, params);

      // Group results by QC user
      const qcUserMap = new Map<number, IQcUserAssignment>();

      results.forEach((row: any) => {
        const qcId = parseInt(row.qc_id) || 0;

        if (!qcUserMap.has(qcId)) {
          qcUserMap.set(qcId, {
            qc_id: qcId,
            qc_user_name: row.qc_user_name || '',
            assignments: []
          });
        }

        const qcUser = qcUserMap.get(qcId)!;
        qcUser.assignments.push({
          ac_code: parseInt(row.ac_code) || 0,
          ac_name: row.ac_name || '',
          interviewer_id: parseInt(row.interviewer_id) || 0,
          qc_pending: parseInt(row.qc_pending) || 0,
          qc_completed: parseInt(row.qc_completed) || 0,
          qc_total: parseInt(row.qc_total) || 0
        });
      });

      const qcUserAssignments = Array.from(qcUserMap.values());

      logger.info('QC User Assignment Repository: Assignments retrieved successfully', {
        total_qc_users: qcUserAssignments.length,
        total_count: totalCount,
        current_page: page,
        total_pages: totalPages,
        total_assignments: results.length,
        filters
      });

      return {
        data: qcUserAssignments,
        pagination: {
          current_page: page,
          total_pages: totalPages,
          total_count: totalCount,
          page_size: pageSize,
          has_next: page < totalPages,
          has_previous: page > 1
        }
      };
    } catch (error) {
      logger.error('QC User Assignment Repository: Error fetching assignments', { filters, error });
      throw error;
    }
  }
}

