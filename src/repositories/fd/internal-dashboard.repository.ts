import { executeAnalyticsQuery } from '@/database/analytics';
import { executeCatiQuery } from '@/database/cati';
import { executeQuery } from '@/database/mysql';
import { 
  InternalDashboardRecord, 
  InternalDashboardTotals, 
  InternalDashboardFilters,
  ACMasterData,
  InterviewData,
  InstanceData,
  DatabaseQueryResult
} from '@/interfaces/fd/internal-dashboard.interfaces';

/**
 * Internal Dashboard Repository
 * Handles all database operations for the Internal Dashboard module
 */
export class InternalDashboardRepository {
  
  /**
   * Get master AC data (no filters)
   */
  async getMasterACData(): Promise<ACMasterData[]> {
    try {
      const query = `
        SELECT 
          ac_code,
          ac_name,
          pc_code,
          pc_name,
          district_code,
          district_name,
          total_electorate,
          male,
          female,
          rural,
          urban,
          sc,
          st,
          general_obc,
          hindu,
          muslim,
          christian,
          sikh,
          buddhist,
          jain,
          religion_others,
          religion_not_stated,
          age_18_24,
          age_25_34,
          age_35_50,
          age_50_above
        FROM master_ac 
        WHERE ac_code != 0
        ORDER BY ac_code ASC
      `;
      
      const result = await executeAnalyticsQuery<ACMasterData>(query);
      return Array.isArray(result) ? result : [];
    } catch (error) {
      console.error('Error fetching master AC data:', error);
      throw new Error('Failed to fetch master AC data');
    }
  }

  /**
   * Get client data count for a specific AC
   */
  async getClientDataCount(acCode: number, dateFilter?: string): Promise<number> {
    try {
      let query = 'SELECT COUNT(*) as count FROM instance_data WHERE ac_code = ?';
      const params: any[] = [acCode.toString()];
      
      if (dateFilter) {
        query += ' AND StartTime >= ?';
        params.push(dateFilter);
      }
      
      const result = await executeAnalyticsQuery<{ count: number }>(query, params);
      return result?.[0]?.count || 0;
    } catch (error) {
      console.error('Error fetching client data count:', error);
      throw new Error('Failed to fetch client data count');
    }
  }

  /**
   * Get PMT data count for a specific AC with date filter
   */
  async getPMTDataCount(acCode: number, dateFilter?: string): Promise<number> {
    try {
      let query = `
        SELECT COUNT(*) as count 
        FROM interview 
        WHERE ac_code = ? AND status = 10
      `;
      const params: any[] = [acCode];
      
      if (dateFilter) {
        query += ' AND interview_date <= ?';
        params.push(dateFilter);
      } else {
        // Default: exclude last 2 days
        const twoDaysAgo = new Date();
        twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
        query += ' AND interview_date <= ?';
        params.push(twoDaysAgo.toISOString().split('T')[0]);
      }
      
      const result = await executeAnalyticsQuery<{ count: number }>(query, params);
      return result?.[0]?.count || 0;
    } catch (error) {
      console.error('Error fetching PMT data count:', error);
      throw new Error('Failed to fetch PMT data count');
    }
  }

  /**
   * Get target sample for a specific AC
   */
  async getTargetSample(acCode: number): Promise<number> {
    try {
      // This would typically come from a configuration table
      // For now, using a default value or calculating based on AC characteristics
      const query = `
        SELECT sample_target
        FROM master_ac 
        WHERE ac_code = ?
      `;
      
      const result = await executeAnalyticsQuery<{ sample_target: number }>(query, [acCode]);
      const targetSample = result?.[0]?.sample_target || 300;
      return targetSample;
    } catch (error) {
      console.error('Error fetching target sample:', error);
      return 300; // Default fallback
    }
  }

  /**
   * Get total statistics for the dashboard
   */
  async getTotalStatistics(): Promise<InternalDashboardTotals> {
    try {
      // Get total target sample from sample_target column
      const targetQuery = `
        SELECT SUM(sample_target) as total_target_sample
        FROM master_ac 
        WHERE ac_code != 0
      `;
      
      const targetResult = await executeAnalyticsQuery<{ total_target_sample: number }>(targetQuery);
      const totalTargetSample = targetResult?.[0]?.total_target_sample || 0;
      
      // Get total client data from instance_data table
      const clientQuery = 'SELECT COUNT(*) as total_client FROM instance_data';
      const clientResult = await executeAnalyticsQuery<{ total_client: number }>(clientQuery);
      const totalClient = clientResult?.[0]?.total_client || 0;
      
      // Get total PMT data (excluding last 2 days)
      const twoDaysAgo = new Date();
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
      const pmtQuery = `
        SELECT COUNT(*) as total_pmt 
        FROM interview 
        WHERE status = 10 AND interview_date <= ?
      `;
      const pmtResult = await executeAnalyticsQuery<{ total_pmt: number }>(pmtQuery, [twoDaysAgo.toISOString().split('T')[0]]);
      const totalPMT = pmtResult?.[0]?.total_pmt || 0;
      
      const completionPercentage = totalTargetSample > 0 ? Math.round((totalPMT / totalTargetSample) * 100) : 0;
      const dataSyncStatus = (totalPMT - totalClient) <= 0 ? 'good' : (totalPMT - totalClient) <= 49 ? 'warning' : 'critical';
      
      return {
        target_sample: totalTargetSample,
        valid_client: totalClient,
        valid_pmt: totalPMT,
        difference: totalPMT - totalClient,
        completion_percentage: completionPercentage,
        data_sync_status: dataSyncStatus
      };
    } catch (error) {
      console.error('Error fetching total statistics:', error);
      throw new Error('Failed to fetch total statistics');
    }
  }

  /**
   * Get AC statistics for a specific AC
   */
  async getACStatistics(acCode: number): Promise<{
    target_sample: number;
    valid_client: number;
    valid_pmt: number;
    difference: number;
  }> {
    try {
      const targetSample = await this.getTargetSample(acCode);
      const validClient = await this.getClientDataCount(acCode);
      const validPMT = await this.getPMTDataCount(acCode);
      
      return {
        target_sample: targetSample,
        valid_client: validClient,
        valid_pmt: validPMT,
        difference: validPMT - validClient
      };
    } catch (error) {
      console.error('Error fetching AC statistics:', error);
      throw new Error('Failed to fetch AC statistics');
    }
  }

  /**
   * Get dashboard data (no filters)
   */
  async getDashboardData(): Promise<InternalDashboardRecord[]> {
    try {
      const masterACData = await this.getMasterACData();
      const records: InternalDashboardRecord[] = [];
      
      for (const ac of masterACData) {
        const statistics = await this.getACStatistics(ac.ac_code);
        const colorCode = this.getColorCode(statistics.difference);
        
        records.push({
          ac_code: ac.ac_code,
          ac_name: ac.ac_name,
          target_sample: statistics.target_sample,
          valid_client: statistics.valid_client,
          valid_pmt: statistics.valid_pmt,
          difference: statistics.difference,
          color_code: colorCode
        });
      }
      
      return records;
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw new Error('Failed to fetch dashboard data');
    }
  }

  /**
   * Get dashboard data with pagination
   */
  async getDashboardDataWithPagination(params: any): Promise<{
    data: InternalDashboardRecord[];
    total: number;
    page: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
  }> {
    try {
      const { page = 1, limit = 50, ...filters } = params;
      const offset = (page - 1) * limit;
      
      // Get all master AC data first
      const allMasterACData = await this.getMasterACData();
      
      // Apply filters if provided
      let filteredACData = allMasterACData;
      
      if (filters.ac_code) {
        filteredACData = filteredACData.filter(ac => ac.ac_code === filters.ac_code);
      }
      
      if (filters.ac_name) {
        filteredACData = filteredACData.filter(ac => 
          ac.ac_name.toLowerCase().includes(filters.ac_name.toLowerCase())
        );
      }
      
      if (filters.district_code) {
        filteredACData = filteredACData.filter(ac => ac.district_code === filters.district_code);
      }
      
      if (filters.district_name) {
        filteredACData = filteredACData.filter(ac => 
          ac.district_name?.toLowerCase().includes(filters.district_name.toLowerCase())
        );
      }
      
      if (filters.pc_code) {
        filteredACData = filteredACData.filter(ac => ac.pc_code === filters.pc_code);
      }
      
      if (filters.pc_name) {
        filteredACData = filteredACData.filter(ac => 
          ac.pc_name?.toLowerCase().includes(filters.pc_name.toLowerCase())
        );
      }
      
      // Calculate pagination
      const total = filteredACData.length;
      const total_pages = Math.ceil(total / limit);
      const has_next = page < total_pages;
      const has_previous = page > 1;
      
      // Get paginated data
      const paginatedACData = filteredACData.slice(offset, offset + limit);
      
      // Build records for paginated data
      const records: InternalDashboardRecord[] = [];
      
      for (const ac of paginatedACData) {
        const statistics = await this.getACStatistics(ac.ac_code);
        const colorCode = this.getColorCode(statistics.difference);
        
        records.push({
          ac_code: ac.ac_code,
          ac_name: ac.ac_name,
          target_sample: statistics.target_sample,
          valid_client: statistics.valid_client,
          valid_pmt: statistics.valid_pmt,
          difference: statistics.difference,
          color_code: colorCode
        });
      }
      
      return {
        data: records,
        total,
        page,
        total_pages,
        has_next,
        has_previous
      };
    } catch (error) {
      console.error('Error fetching dashboard data with pagination:', error);
      throw new Error('Failed to fetch dashboard data with pagination');
    }
  }

  /**
   * Get color code based on difference value
   */
  private getColorCode(difference: number): string {
    if (difference <= 0) {
      return '#b4eed4'; // Green - Good
    } else if (difference >= 1 && difference <= 49) {
      return '#f5bcbc'; // Light Red - Low Alert
    } else if (difference >= 50) {
      return '#ff5757'; // Red - High Alert
    } else {
      return '';
    }
  }

  /**
   * Get AC details by AC code
   */
  async getACDetails(acCode: number): Promise<ACMasterData | null> {
    try {
      const query = `
        SELECT 
          ac_code,
          ac_name,
          pc_code,
          pc_name,
          district_code,
          district_name,
          total_electorate,
          male,
          female,
          rural,
          urban,
          sc,
          st,
          general_obc,
          hindu,
          muslim,
          christian,
          sikh,
          buddhist,
          jain,
          religion_others,
          religion_not_stated,
          age_18_24,
          age_25_34,
          age_35_50,
          age_50_above
        FROM master_ac 
        WHERE ac_code = ?
      `;
      
      const result = await executeQuery<ACMasterData>(query, [acCode]);
      return result?.[0] || null;
    } catch (error) {
      console.error('Error fetching AC details:', error);
      throw new Error('Failed to fetch AC details');
    }
  }

  /**
   * Get filter options for dropdowns
   */
  async getFilterOptions(): Promise<{
    ac_codes: Array<{ ac_code: number; ac_name: string }>;
    districts: Array<{ district_code: number; district_name: string }>;
    pc_codes: Array<{ pc_code: number; pc_name: string }>;
    agencies: Array<{ agency_id: number; agency_name: string }>;
  }> {
    try {
      // Get AC codes
      const acQuery = `
        SELECT DISTINCT ac_code, ac_name 
        FROM master_ac 
        WHERE ac_code != 0 
        ORDER BY ac_code ASC
      `;
      const acResult = await executeAnalyticsQuery<{ ac_code: number; ac_name: string }>(acQuery);
      
      // Get districts
      const districtQuery = `
        SELECT DISTINCT district_code, district_name 
        FROM master_ac 
        WHERE district_code IS NOT NULL 
        ORDER BY district_name ASC
      `;
      const districtResult = await executeAnalyticsQuery<{ district_code: number; district_name: string }>(districtQuery);
      
      // Get PC codes
      const pcQuery = `
        SELECT DISTINCT pc_code, pc_name 
        FROM master_ac 
        WHERE pc_code IS NOT NULL 
        ORDER BY pc_name ASC
      `;
      const pcResult = await executeAnalyticsQuery<{ pc_code: number; pc_name: string }>(pcQuery);
      
      return {
        ac_codes: acResult || [],
        districts: districtResult || [],
        pc_codes: pcResult || [],
        agencies: [] // No agencies table in analytics database
      };
    } catch (error) {
      console.error('Error fetching filter options:', error);
      throw new Error('Failed to fetch filter options');
    }
  }

  /**
   * Get statistics for dashboard cards
   */
  async getDashboardStatistics(): Promise<{
    total_client_data: number;
    total_pmt_data: number;
    total_acs: number;
    completed_acs: number;
    in_progress_acs: number;
    yet_to_begin_acs: number;
  }> {
    try {
      // Get total client data
      const clientQuery = 'SELECT COUNT(*) as total FROM instance_data';
      const clientResult = await executeCatiQuery<{ total: number }>(clientQuery);
      const totalClientData = clientResult[0]?.total || 0;
      
      // Get total PMT data
      const twoDaysAgo = new Date();
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
      const pmtQuery = `
        SELECT COUNT(*) as total 
        FROM interview 
        WHERE status = 10 AND interview_date <= ?
      `;
      const pmtResult = await executeAnalyticsQuery<{ total: number }>(pmtQuery, [twoDaysAgo.toISOString().split('T')[0]]);
      const totalPMTData = pmtResult[0]?.total || 0;
      
      // Get AC statistics
      const acQuery = `
        SELECT COUNT(*) as total_acs FROM master_ac WHERE ac_code != 0
      `;
      const acResult = await executeAnalyticsQuery<{ total_acs: number }>(acQuery);
      const totalACs = acResult[0]?.total_acs || 0;
      
      // For now, using simplified logic for AC status
      // In a real implementation, this would be more complex
      const completedACs = Math.floor(totalACs * 0.3); // 30% completed
      const inProgressACs = Math.floor(totalACs * 0.5); // 50% in progress
      const yetToBeginACs = totalACs - completedACs - inProgressACs;
      
      return {
        total_client_data: totalClientData,
        total_pmt_data: totalPMTData,
        total_acs: totalACs,
        completed_acs: completedACs,
        in_progress_acs: inProgressACs,
        yet_to_begin_acs: yetToBeginACs
      };
    } catch (error) {
      console.error('Error fetching dashboard statistics:', error);
      throw new Error('Failed to fetch dashboard statistics');
    }
  }
}
