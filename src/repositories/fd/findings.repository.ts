/**
 * Findings Repository
 * Based on finding_api.md documentation
 * Handles database operations for findings API
 */

import { executeAnalyticsQuery } from '@/database/analytics';
import { logger } from '@/utils/logger';
import {
  IFindingsRepository,
  ChartDataQueryParams,
  FindingsQueryParams,
  ChartData,
  ChartDataPoint,
  ACDBResult,
  ChartDBResult,
  InterviewCountResult,
  ACData,
  DEFAULT_CHART_CONFIGS,
  DEFAULT_DEMOGRAPHIC_OPTIONS
} from '@/interfaces/fd/findings.interfaces';

export class FindingsRepository implements IFindingsRepository {
  
  /**
   * Get chart data for specific question and chart
   */
  async getChartData(params: ChartDataQueryParams): Promise<ChartData> {
    try {
      const { question_id, chart_id, weight_type = 'nonweight', demographic_filter, ac_code } = params;
      
      // Get chart configuration
      const chartConfig = DEFAULT_CHART_CONFIGS[chart_id];
      if (!chartConfig) {
        throw new Error(`Chart configuration not found for chart_id: ${chart_id}`);
      }

      const options = chartConfig.options;
      if (!options || options.length === 0) {
        throw new Error(`No options found for chart_id: ${chart_id}`);
      }

      // Build SELECT clause for each option
      let selectClause = '';
      let optionCodes: string[] = [];

      options.forEach((option, index) => {
        const codes = option.code.split(',').map(code => code.trim());
        optionCodes = optionCodes.concat(codes);
        
        const whenClause = codes.map(code => `\`${question_id}\` = '${code}'`).join(' OR ');
        selectClause += `count(CASE WHEN (${whenClause}) THEN \`${weight_type}\` END) as o${index},`;
      });

      selectClause += ` count(\`${weight_type}\`) as \`server_id\`, count(1) as total_sample`;

      // Build WHERE conditions
      let whereConditions = [
        `(\`${question_id}\`!='' AND \`${question_id}\` IS NOT NULL)`,
        `(\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80))`,
        `\`${question_id}\` IN (${optionCodes.map(code => `'${code}'`).join(',')})`
      ];

      // Add demographic filter if provided
      if (demographic_filter) {
        whereConditions.push(demographic_filter);
      }

      // Add AC code filter if provided
      if (ac_code) {
        whereConditions.push(`interview.\`ac_code\` = ${ac_code}`);
      }

      const query = `
        SELECT ${selectClause}
        FROM \`instance\` 
        LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
        WHERE ${whereConditions.join(' AND ')}
      `;

      logger.info('Executing chart data query:', { query, params });

      const results = await executeAnalyticsQuery(query) as ChartDBResult[];
      const result = results[0];

      if (!result) {
        throw new Error('No data found for the specified parameters');
      }

      // Transform results to chart data
      const chartData: ChartDataPoint[] = [];
      const colors: string[] = [];

      options.forEach((option, index) => {
        const count = result[`o${index}`] || 0;
        const total = result.server_id || 0;
        const percentage = total > 0 ? Math.round((count / total) * 100 * 100) / 100 : 0;

        chartData.push({
          name: option.label,
          y: percentage,
          count: this.formatNumber(count)
        });

        colors.push(option.color);
      });

      return {
        chart_type: chartConfig.chart_type,
        chart_id,
        question_id,
        total_sample: result.total_sample || 0,
        data: chartData,
        colors
      };

    } catch (error) {
      logger.error('Error in getChartData:', error);
      throw error;
    }
  }

  /**
   * Get total interviews count
   */
  async getTotalInterviews(): Promise<number> {
    try {
      const query = `
        SELECT COUNT(*) as total_interviews
        FROM \`interview\` 
        WHERE \`status\` IN (10, 30, 50, 40, 60, 70, 80)
      `;

      const results = await executeAnalyticsQuery(query) as InterviewCountResult[];
      return results[0]?.total_interviews || 0;

    } catch (error) {
      logger.error('Error in getTotalInterviews:', error);
      throw error;
    }
  }

  /**
   * Get AC level data
   */
  async getACData(filters: FindingsQueryParams): Promise<ACData[]> {
    try {
      const { progress_type = 'ac', weight_type = 'nonweight', page = 1, per_page = 15 } = filters;
      
      let query = '';
      let countQuery = '';

      if (progress_type === 'ac') {
        // Get AC data with vote share estimates
        query = `
          SELECT 
            ma.ac_code,
            ma.ac_name,
            COUNT(CASE WHEN i.status IN (10, 30, 50, 40, 60, 70, 80) THEN 1 END) as sample_achieved,
            COALESCE(ss.ac_sample, 300) as sample_target
          FROM master_ac ma
          LEFT JOIN interview i ON ma.ac_code = i.ac_code
          LEFT JOIN survey_setting ss ON 1=1
          WHERE ma.ac_code != 0
          GROUP BY ma.ac_code, ma.ac_name, ss.ac_sample
          ORDER BY ma.ac_code ASC
          LIMIT ${per_page} OFFSET ${(page - 1) * per_page}
        `;

        countQuery = `
          SELECT COUNT(*) as total
          FROM master_ac 
          WHERE ac_code != 0
        `;
      } else if (progress_type === 'pc') {
        // Get PC data
        query = `
          SELECT 
            mp.pc_code as ac_code,
            mp.pc_name as ac_name,
            COUNT(CASE WHEN i.status IN (10, 30, 50, 40, 60, 70, 80) THEN 1 END) as sample_achieved,
            COALESCE(mp.sample_target, 1800) as sample_target
          FROM master_pc mp
          LEFT JOIN interview i ON mp.pc_code = i.pc_code
          WHERE mp.pc_code != 0
          GROUP BY mp.pc_code, mp.pc_name, mp.sample_target
          ORDER BY mp.pc_code ASC
          LIMIT ${per_page} OFFSET ${(page - 1) * per_page}
        `;

        countQuery = `
          SELECT COUNT(*) as total
          FROM master_pc 
          WHERE pc_code != 0
        `;
      } else if (progress_type === 'district') {
        // Get District data
        query = `
          SELECT 
            md.district_code as ac_code,
            md.district as ac_name,
            COUNT(CASE WHEN i.status IN (10, 30, 50, 40, 60, 70, 80) THEN 1 END) as sample_achieved,
            COALESCE(md.sample_target, 0) as sample_target
          FROM master_district md
          LEFT JOIN interview i ON md.district_code = i.district_code
          WHERE md.district_code != 0
          GROUP BY md.district_code, md.district, md.sample_target
          ORDER BY md.district_code ASC
          LIMIT ${per_page} OFFSET ${(page - 1) * per_page}
        `;

        countQuery = `
          SELECT COUNT(*) as total
          FROM master_district 
          WHERE district_code != 0
        `;
      } else if (progress_type === 'zone') {
        // Get Zone data
        query = `
          SELECT 
            mr.region_code as ac_code,
            mr.region_name as ac_name,
            COUNT(CASE WHEN i.status IN (10, 30, 50, 40, 60, 70, 80) THEN 1 END) as sample_achieved,
            COALESCE(mr.sample_target, 0) as sample_target
          FROM master_region mr
          LEFT JOIN interview i ON mr.region_code = i.region_code
          WHERE mr.region_code != 0
          GROUP BY mr.region_code, mr.region_name, mr.sample_target
          ORDER BY mr.region_code ASC
          LIMIT ${per_page} OFFSET ${(page - 1) * per_page}
        `;

        countQuery = `
          SELECT COUNT(*) as total
          FROM master_region 
          WHERE region_code != 0
        `;
      }

      if (!query) {
        throw new Error(`Unsupported progress_type: ${progress_type}`);
      }

      const results = await executeAnalyticsQuery(query) as ACDBResult[];
      const countResults = await executeAnalyticsQuery(countQuery) as any[];

      // Transform results to ACData format with real data
      const acData: ACData[] = [];
      
      for (const row of results) {
        // Get 2020 AE data for this AC/PC
        const data2020 = await this.getACVoteShareData(row.ac_code, 'q9', 'party_2020', progress_type);
        
        // Get 2025 preference data for this AC/PC
        const data2025 = await this.getACVoteShareData(row.ac_code, 'q6', 'state_level_party', progress_type);
        
        acData.push({
          ac_code: row.ac_code,
          ac_name: row.ac_name,
          sample: `${row.sample_achieved}/${row.sample_target}`,
          years: {
            '2020_ae': data2020,
            '2025_preference': data2025
          }
        });
      }

      return acData;

    } catch (error) {
      logger.error('Error in getACData:', error);
      throw error;
    }
  }

  /**
   * Get demographic breakdown data
   */
  async getDemographicBreakdown(filters: FindingsQueryParams): Promise<any> {
    try {
      const { weight_type = 'nonweight', question_id = 'q6', chart_id = 'state_level_party' } = filters;
      
      const chartConfig = DEFAULT_CHART_CONFIGS[chart_id];
      if (!chartConfig) {
        throw new Error(`Chart configuration not found for chart_id: ${chart_id}`);
      }

      const options = chartConfig.options;
      const demographicOptions = DEFAULT_DEMOGRAPHIC_OPTIONS;

      const breakdown: any = {};

      // Get breakdown for each demographic category
      for (const [demographicKey, demographicCategory] of Object.entries(demographicOptions)) {
        breakdown[demographicKey] = {};

        for (const demographicOption of demographicCategory.options) {
          const demographicData = await this.getChartData({
            question_id,
            chart_id,
            weight_type,
            demographic_filter: demographicOption.query
          });

          // Convert chart data to party percentages
          const partyData: { [party: string]: number } = {};
          demographicData.data.forEach((point, index) => {
            const partyName = options[index]?.label_short || point.name;
            partyData[partyName] = point.y;
          });

          breakdown[demographicKey][demographicOption.label] = partyData;
        }
      }

      return breakdown;

    } catch (error) {
      logger.error('Error in getDemographicBreakdown:', error);
      throw error;
    }
  }

  /**
   * Get gain and losses data - Dynamic implementation matching PHP logic
   */
  async getGainAndLossesData(filters: FindingsQueryParams): Promise<any> {
    try {
      // Get state level gain and losses data
      const stateLevelData = await this.getStateLevelGainAndLossesData();
      
      // Get zone breakdown data with pagination
      const zoneBreakdownData = await this.getZoneGainAndLossesData(filters);

      return {
        state_level: stateLevelData,
        zone_breakdown: zoneBreakdownData.zone_breakdown,
        zone_pagination: zoneBreakdownData.zone_pagination
      };

    } catch (error) {
      logger.error('Error in getGainAndLossesData:', error);
      throw error;
    }
  }

  /**
   * Get state level gain and losses data - Matches PHP logic exactly
   */
  private async getStateLevelGainAndLossesData(): Promise<any> {
    try {
      // Get party options from party_2020 configuration (rows) and state_level_party (columns)
      const party2020Options = [
        { code: '3', label_short: 'BJP' },
        { code: '4', label_short: 'JDU' },
        { code: '17', label_short: 'HAMS' },
        { code: '10', label_short: 'VSIP' },
        { code: '6', label_short: 'LJP(RV)' },
        { code: '2', label_short: 'INC' },
        { code: '1', label_short: 'RJD' },
        { code: '5', label_short: 'CPI(M)' },
        { code: '19', label_short: 'JSP' },
        { code: '7,8,9,11,12,13,14,15,16,18,99', label_short: 'Others' },
        { code: '66,67,77,88,55,56,78', label_short: 'NWR' }
      ];

      const partyOptions = [
        { code: '3', label_short: 'BJP' },
        { code: '4', label_short: 'JDU' },
        { code: '17', label_short: 'HAMS' },
        { code: '10', label_short: 'VSIP' },
        { code: '6', label_short: 'LJP(RV)' },
        { code: '2', label_short: 'INC' },
        { code: '1', label_short: 'RJD' },
        { code: '5', label_short: 'CPI(M)' },
        { code: '19', label_short: 'JSP' },
        { code: '7,8,9,11,12,13,14,15,16,18,99', label_short: 'Others' },
        { code: '66,67,77,88,55,56,78', label_short: 'NWR' }
      ];

      const stateLevelData = [];

      for (const party2020Option of party2020Options) {
        try {
          // Build dynamic query like PHP: count(CASE WHEN q6 IN (party_code) THEN 1 END) as o0, o1, etc.
          let selectClause = '';
          partyOptions.forEach((_, index) => {
            selectClause += `count(CASE WHEN \`instance\`.\`q6\` IN (${partyOptions[index].code}) THEN 1 END) as o${index},`;
          });
          selectClause += ' count(1) as server_id, count(1) as total_sample';

          const query = `
            SELECT ${selectClause}
            FROM \`instance\` 
            LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
            WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
              AND \`q9\` IN (${party2020Option.code})
          `;

          const result = await executeAnalyticsQuery(query) as any[];
          const data = result[0];

          if (data && data.server_id > 0) {
            const breakdown: { [key: string]: number } = {};
            let runningTotal = 0;

            partyOptions.forEach((partyOption, index) => {
              const count = data[`o${index}`] || 0;
              let percentage = (count / data.server_id) * 100;
              
              // Special logic for NWR: 100 - running_total (like PHP)
              if (partyOption.label_short === 'NWR') {
                percentage = 100 - runningTotal;
              }
              
              breakdown[partyOption.label_short] = parseFloat(percentage.toFixed(1));
              runningTotal += percentage;
            });

            // Get 2020 vote share for this party
            const voteShareQuery = `
              SELECT COUNT(*) as count
              FROM \`instance\` 
              LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
              WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                AND \`q9\` IN (${party2020Option.code})
            `;

            const voteShareResult = await executeAnalyticsQuery(voteShareQuery) as any[];
            const voteShareCount = voteShareResult[0]?.count || 0;

            // Get total sample for percentage calculation
            const totalSampleQuery = `
              SELECT COUNT(*) as total_sample
              FROM \`instance\` 
              LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
              WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80))
            `;

            const totalSampleResult = await executeAnalyticsQuery(totalSampleQuery) as any[];
            const totalSample = totalSampleResult[0]?.total_sample || 1;
            const voteSharePercentage = (voteShareCount / totalSample) * 100;

            stateLevelData.push({
              '2020_party': party2020Option.label_short,
              '2020_vote_share': parseFloat(voteSharePercentage.toFixed(1)),
              '2025_preference': breakdown
            });
          } else {
            // Return zero breakdown if no data
            const zeroBreakdown: { [key: string]: number } = {};
            partyOptions.forEach(partyOption => {
              zeroBreakdown[partyOption.label_short] = 0.0;
            });

            stateLevelData.push({
              '2020_party': party2020Option.label_short,
              '2020_vote_share': 0.0,
              '2025_preference': zeroBreakdown
            });
          }
        } catch (error) {
          logger.error(`Error processing 2020 party ${party2020Option.label_short}:`, error);
          // Add zero breakdown on error
          const zeroBreakdown: { [key: string]: number } = {};
          partyOptions.forEach(partyOption => {
            zeroBreakdown[partyOption.label_short] = 0.0;
          });

          stateLevelData.push({
            '2020_party': party2020Option.label_short,
            '2020_vote_share': 0.0,
            '2025_preference': zeroBreakdown
          });
        }
      }

      return {
        title: 'State Level',
        data: stateLevelData
      };

    } catch (error) {
      logger.error('Error in getStateLevelGainAndLossesData:', error);
      throw error;
    }
  }

  /**
   * Get zone breakdown gain and losses data with pagination - Matches PHP logic exactly
   */
  private async getZoneGainAndLossesData(filters: FindingsQueryParams): Promise<any> {
    try {
      const { page = 1, per_page = 5 } = filters;
      const offset = (page - 1) * per_page;

      // Get zones from master_region table with pagination
      const zoneQuery = `
        SELECT DISTINCT mr.region_code, mr.region_name
        FROM master_region mr
        WHERE mr.region_code != 0
        ORDER BY mr.region_code
        LIMIT ${per_page} OFFSET ${offset}
      `;

      const zones = await executeAnalyticsQuery(zoneQuery) as any[];

      // Get total count for pagination
      const countQuery = `
        SELECT COUNT(DISTINCT mr.region_code) as total
        FROM master_region mr
        WHERE mr.region_code != 0
      `;
      const countResult = await executeAnalyticsQuery(countQuery) as any[];
      const totalCount = countResult[0]?.total || 0;

      // Get party options from party_2020 configuration (rows) and state_level_party (columns)
      const party2020Options = [
        { code: '3', label_short: 'BJP' },
        { code: '4', label_short: 'JDU' },
        { code: '17', label_short: 'HAMS' },
        { code: '10', label_short: 'VSIP' },
        { code: '6', label_short: 'LJP(RV)' },
        { code: '2', label_short: 'INC' },
        { code: '1', label_short: 'RJD' },
        { code: '5', label_short: 'CPI(M)' },
        { code: '19', label_short: 'JSP' },
        { code: '7,8,9,11,12,13,14,15,16,18,99', label_short: 'Others' },
        { code: '66,67,77,88,55,56,78', label_short: 'NWR' }
      ];

      const partyOptions = [
        { code: '3', label_short: 'BJP' },
        { code: '4', label_short: 'JDU' },
        { code: '17', label_short: 'HAMS' },
        { code: '10', label_short: 'VSIP' },
        { code: '6', label_short: 'LJP(RV)' },
        { code: '2', label_short: 'INC' },
        { code: '1', label_short: 'RJD' },
        { code: '5', label_short: 'CPI(M)' },
        { code: '19', label_short: 'JSP' },
        { code: '7,8,9,11,12,13,14,15,16,18,99', label_short: 'Others' },
        { code: '66,67,77,88,55,56,78', label_short: 'NWR' }
      ];

      const zoneBreakdown = [];

      for (const zone of zones) {
        try {
          const zoneData = [];

          for (const party2020Option of party2020Options) {
            try {
              // Build dynamic query like PHP with region_code filter
              let selectClause = '';
              partyOptions.forEach((_, index) => {
                selectClause += `count(CASE WHEN \`instance\`.\`q6\` IN (${partyOptions[index].code}) THEN 1 END) as o${index},`;
              });
              selectClause += ' count(1) as server_id, count(1) as total_sample';

              const query = `
                SELECT ${selectClause}
                FROM \`instance\` 
                LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
                WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                  AND \`q9\` IN (${party2020Option.code})
                  AND region_code = ${zone.region_code}
              `;

              const result = await executeAnalyticsQuery(query) as any[];
              const data = result[0];

              if (data && data.server_id > 0) {
                const breakdown: { [key: string]: number } = {};
                let runningTotal = 0;

                partyOptions.forEach((partyOption, index) => {
                  const count = data[`o${index}`] || 0;
                  let percentage = (count / data.server_id) * 100;
                  
                  // Special logic for NWR: 100 - running_total (like PHP)
                  if (partyOption.label_short === 'NWR') {
                    percentage = 100 - runningTotal;
                  }
                  
                  breakdown[partyOption.label_short] = parseFloat(percentage.toFixed(1));
                  runningTotal += percentage;
                });

                // Get 2020 vote share for this party in this zone
                const voteShareQuery = `
                  SELECT COUNT(*) as count
                  FROM \`instance\` 
                  LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
                  WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                    AND \`q9\` IN (${party2020Option.code})
                    AND region_code = ${zone.region_code}
                `;

                const voteShareResult = await executeAnalyticsQuery(voteShareQuery) as any[];
                const voteShareCount = voteShareResult[0]?.count || 0;

                // Get total sample for this zone for percentage calculation
                const totalSampleQuery = `
                  SELECT COUNT(*) as total_sample
                  FROM \`instance\` 
                  LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
                  WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80))
                    AND region_code = ${zone.region_code}
                `;

                const totalSampleResult = await executeAnalyticsQuery(totalSampleQuery) as any[];
                const totalSample = totalSampleResult[0]?.total_sample || 1;
                const voteSharePercentage = (voteShareCount / totalSample) * 100;

                zoneData.push({
                  '2020_party': party2020Option.label_short,
                  '2020_vote_share': parseFloat(voteSharePercentage.toFixed(1)),
                  '2025_preference': breakdown
                });
              } else {
                // Return zero breakdown if no data
                const zeroBreakdown: { [key: string]: number } = {};
                partyOptions.forEach(partyOption => {
                  zeroBreakdown[partyOption.label_short] = 0.0;
                });

                zoneData.push({
                  '2020_party': party2020Option.label_short,
                  '2020_vote_share': 0.0,
                  '2025_preference': zeroBreakdown
                });
              }
            } catch (error) {
              logger.error(`Error processing 2020 party ${party2020Option.label_short} in zone ${zone.region_code}:`, error);
              // Add zero breakdown on error
              const zeroBreakdown: { [key: string]: number } = {};
              partyOptions.forEach(partyOption => {
                zeroBreakdown[partyOption.label_short] = 0.0;
              });

              zoneData.push({
                '2020_party': party2020Option.label_short,
                '2020_vote_share': 0.0,
                '2025_preference': zeroBreakdown
              });
            }
          }

          zoneBreakdown.push({
            zone_code: zone.region_code,
            zone_name: zone.region_name,
            data: zoneData
          });
        } catch (error) {
          logger.error(`Error processing zone ${zone.region_code}:`, error);
          zoneBreakdown.push({
            zone_code: zone.region_code,
            zone_name: zone.region_name,
            data: []
          });
        }
      }

      const totalPages = Math.ceil(totalCount / per_page);

      return {
        zone_breakdown: zoneBreakdown,
        zone_pagination: {
          current_page: page,
          per_page: per_page,
          total_count: totalCount,
          total_pages: totalPages
        }
      };

    } catch (error) {
      logger.error('Error in getZoneGainAndLossesData:', error);
      throw error;
    }
  }

  /**
   * Get second choice data - Dynamic implementation
   */
  async getSecondChoiceData(filters: FindingsQueryParams): Promise<any> {
    try {
      // Get state level second choice data
      const stateLevelData = await this.getStateLevelSecondChoiceData();
      
      // Get zone breakdown data with pagination
      const zoneBreakdownData = await this.getZoneSecondChoiceData(filters);

      return {
        state_level: stateLevelData,
        zone_breakdown: zoneBreakdownData.zone_breakdown,
        zone_pagination: zoneBreakdownData.zone_pagination
      };

    } catch (error) {
      logger.error('Error in getSecondChoiceData:', error);
      throw error;
    }
  }

  /**
   * Get state level second choice data - Simplified approach
   */
  private async getStateLevelSecondChoiceData(): Promise<any> {
    try {
      // Get party options from state_level_party configuration
      const partyOptions = [
        { code: '3', label_short: 'BJP' },
        { code: '4', label_short: 'JDU' },
        { code: '17', label_short: 'HAMS' },
        { code: '10', label_short: 'VSIP' },
        { code: '6', label_short: 'LJP(RV)' },
        { code: '2', label_short: 'INC' },
        { code: '1', label_short: 'RJD' },
        { code: '5', label_short: 'CPI(M)' },
        { code: '19', label_short: 'JSP' },
        { code: '7,8,9,11,12,13,14,15,16,18,99', label_short: 'Others' },
        { code: '66,67,77,88,55,56,78', label_short: 'NWR' }
      ];

      const stateLevelData = [];

      for (const partyOption of partyOptions) {
        try {
          // Get total count for this first choice party
          const totalQuery = `
            SELECT COUNT(*) as total_count
            FROM \`instance\` 
            LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
            WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
              AND \`q6\` IN (${partyOption.code})
          `;

          const totalResult = await executeAnalyticsQuery(totalQuery) as any[];
          const totalCount = totalResult[0]?.total_count || 0;

          if (totalCount > 0) {
            const breakdown: { [key: string]: number } = {};
            let runningTotal = 0;

            // Get second choice breakdown for each party
            for (let i = 0; i < partyOptions.length; i++) {
              const secondParty = partyOptions[i];
              
              const secondChoiceQuery = `
                SELECT COUNT(*) as count
                FROM \`instance\` 
                LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
                WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                  AND \`q6\` IN (${partyOption.code})
                  AND \`q8\` IN (${secondParty.code})
              `;

              const secondResult = await executeAnalyticsQuery(secondChoiceQuery) as any[];
              const count = secondResult[0]?.count || 0;
              
              let percentage = (count / totalCount) * 100;
              
              // Special logic for NWR: 100 - running_total (like PHP)
              if (secondParty.label_short === 'NWR') {
                percentage = 100 - runningTotal;
              }
              
              breakdown[secondParty.label_short] = parseFloat(percentage.toFixed(1));
              runningTotal += percentage;
            }

            stateLevelData.push({
              first_choice: partyOption.label_short,
              second_choice_breakdown: breakdown
            });
          } else {
            // Return zero breakdown if no data
            const zeroBreakdown: { [key: string]: number } = {};
            partyOptions.forEach(secondParty => {
              zeroBreakdown[secondParty.label_short] = 0.0;
            });

            stateLevelData.push({
              first_choice: partyOption.label_short,
              second_choice_breakdown: zeroBreakdown
            });
          }
        } catch (error) {
          logger.error(`Error processing party ${partyOption.label_short}:`, error);
          // Add zero breakdown on error
          const zeroBreakdown: { [key: string]: number } = {};
          partyOptions.forEach(secondParty => {
            zeroBreakdown[secondParty.label_short] = 0.0;
          });

          stateLevelData.push({
            first_choice: partyOption.label_short,
            second_choice_breakdown: zeroBreakdown
          });
        }
      }

      return {
        title: 'State Level',
        data: stateLevelData
      };

    } catch (error) {
      logger.error('Error in getStateLevelSecondChoiceData:', error);
      throw error;
    }
  }

  /**
   * Get zone breakdown second choice data - Simplified approach
   */
  private async getZoneSecondChoiceData(filters: FindingsQueryParams): Promise<any> {
    try {
      const { page = 1, per_page = 5 } = filters;
      const offset = (page - 1) * per_page;

      // Get zones from master_region table with pagination
      const zoneQuery = `
        SELECT DISTINCT mr.region_code, mr.region_name
        FROM master_region mr
        WHERE mr.region_code != 0
        ORDER BY mr.region_code
        LIMIT ${per_page} OFFSET ${offset}
      `;

      // Get total count for pagination
      const countQuery = `
        SELECT COUNT(DISTINCT mr.region_code) as total
        FROM master_region mr
        WHERE mr.region_code != 0
      `;
      const countResult = await executeAnalyticsQuery(countQuery) as any[];
      const totalCount = countResult[0]?.total || 0;

      const zones = await executeAnalyticsQuery(zoneQuery) as any[];

      // Get party options from state_level_party configuration
      const partyOptions = [
        { code: '3', label_short: 'BJP' },
        { code: '4', label_short: 'JDU' },
        { code: '17', label_short: 'HAMS' },
        { code: '10', label_short: 'VSIP' },
        { code: '6', label_short: 'LJP(RV)' },
        { code: '2', label_short: 'INC' },
        { code: '1', label_short: 'RJD' },
        { code: '5', label_short: 'CPI(M)' },
        { code: '19', label_short: 'JSP' },
        { code: '7,8,9,11,12,13,14,15,16,18,99', label_short: 'Others' },
        { code: '66,67,77,88,55,56,78', label_short: 'NWR' }
      ];

      const zoneBreakdown = [];

      for (const zone of zones) {
        try {
          const zoneData = [];

          for (const partyOption of partyOptions) {
            try {
              // Get total count for this first choice party in this zone
              const totalQuery = `
                SELECT COUNT(*) as total_count
                FROM \`instance\` 
                LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
                WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                  AND \`q6\` IN (${partyOption.code})
                  AND region_code = ${zone.region_code}
              `;

              const totalResult = await executeAnalyticsQuery(totalQuery) as any[];
              const totalCount = totalResult[0]?.total_count || 0;

              if (totalCount > 0) {
                const breakdown: { [key: string]: number } = {};
                let runningTotal = 0;

                // Get second choice breakdown for each party
                for (let i = 0; i < partyOptions.length; i++) {
                  const secondParty = partyOptions[i];
                  
                  const secondChoiceQuery = `
                    SELECT COUNT(*) as count
                    FROM \`instance\` 
                    LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
                    WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                      AND \`q6\` IN (${partyOption.code})
                      AND \`q8\` IN (${secondParty.code})
                      AND region_code = ${zone.region_code}
                  `;

                  const secondResult = await executeAnalyticsQuery(secondChoiceQuery) as any[];
                  const count = secondResult[0]?.count || 0;
                  
                  let percentage = (count / totalCount) * 100;
                  
                  // Special logic for NWR: 100 - running_total (like PHP)
                  if (secondParty.label_short === 'NWR') {
                    percentage = 100 - runningTotal;
                  }
                  
                  breakdown[secondParty.label_short] = parseFloat(percentage.toFixed(1));
                  runningTotal += percentage;
                }

                zoneData.push({
                  first_choice: partyOption.label_short,
                  second_choice_breakdown: breakdown
                });
              } else {
                // Return zero breakdown if no data
                const zeroBreakdown: { [key: string]: number } = {};
                partyOptions.forEach(secondParty => {
                  zeroBreakdown[secondParty.label_short] = 0.0;
                });

                zoneData.push({
                  first_choice: partyOption.label_short,
                  second_choice_breakdown: zeroBreakdown
                });
              }
            } catch (error) {
              logger.error(`Error processing party ${partyOption.label_short} in zone ${zone.region_code}:`, error);
              // Add zero breakdown on error
              const zeroBreakdown: { [key: string]: number } = {};
              partyOptions.forEach(secondParty => {
                zeroBreakdown[secondParty.label_short] = 0.0;
              });

              zoneData.push({
                first_choice: partyOption.label_short,
                second_choice_breakdown: zeroBreakdown
              });
            }
          }

          zoneBreakdown.push({
            zone_code: zone.region_code,
            zone_name: zone.region_name,
            data: zoneData
          });
        } catch (error) {
          logger.error(`Error processing zone ${zone.region_code}:`, error);
          zoneBreakdown.push({
            zone_code: zone.region_code,
            zone_name: zone.region_name,
            data: []
          });
        }
      }

      const totalPages = Math.ceil(totalCount / per_page);

      return {
        zone_breakdown: zoneBreakdown,
        zone_pagination: {
          current_page: page,
          per_page: per_page,
          total_count: totalCount,
          total_pages: totalPages
        }
      };

    } catch (error) {
      logger.error('Error in getZoneSecondChoiceData:', error);
      throw error;
    }
  }

  /**
   * Get party name from code - matches PHP graphoption() array
   */
  private getPartyName(code: number): string {
    const partyNames: { [key: number]: string } = {
      1: 'RJD',
      2: 'INC', 
      3: 'BJP',
      4: 'JDU',
      5: 'CPI(M)',
      6: 'LJP(RV)',
      7: 'Others',
      8: 'Others',
      9: 'Others',
      10: 'VSIP',
      11: 'Others',
      12: 'Others',
      13: 'Others',
      14: 'Others',
      15: 'Others',
      16: 'Others',
      17: 'HAMS',
      18: 'Others',
      19: 'JSP',
      20: 'Others',
      44: 'NOTA/NWR',
      55: 'NOTA/NWR',
      56: 'NOTA/NWR',
      66: 'NOTA/NWR',
      67: 'NOTA/NWR',
      68: 'NOTA/NWR',
      77: 'NOTA/NWR',
      78: 'NOTA/NWR',
      88: 'NOTA/NWR',
      99: 'Others'
    };
    return partyNames[code] || 'Others';
  }

  /**
   * Get approval ratings data
   */
  async getApprovalRatingsData(filters: FindingsQueryParams): Promise<any> {
    try {
      const { weight_type = 'nonweight' } = filters;

      // Get satisfaction with state government data
      const satisfactionData = await this.getChartData({
        question_id: 'q12',
        chart_id: 'satisfaction_with_state_govt',
        weight_type
      });

      // Get preferred CM data
      const preferredCMData = await this.getChartData({
        question_id: 'q11',
        chart_id: 'preferred_cm',
        weight_type
      });

      // Get MLA satisfaction data
      const mlaSatisfactionData = await this.getMLASatisfactionData(filters);

      return {
        charts: {
          satisfaction_state_govt: satisfactionData,
          preferred_cm: preferredCMData
        },
        mla_satisfaction: mlaSatisfactionData
      };

    } catch (error) {
      logger.error('Error in getApprovalRatingsData:', error);
      throw error;
    }
  }

  /**
   * Get MLA satisfaction data
   */
  async getMLASatisfactionData(filters: FindingsQueryParams): Promise<any> {
    try {
      const { page = 1, per_page = 15 } = filters;
      const offset = (page - 1) * per_page;

      // Get AC list with MLA names
      const acQuery = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.current_mla as mla_name
        FROM master_ac ma
        WHERE ma.ac_code != 0
        ORDER BY ma.ac_code ASC
        LIMIT ${per_page} OFFSET ${offset}
      `;

      const acResults = await executeAnalyticsQuery(acQuery) as any[];

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM master_ac
        WHERE ac_code != 0
      `;
      const countResult = await executeAnalyticsQuery(countQuery) as any[];
      const totalCount = countResult[0]?.total || 0;

      // Get satisfaction data for each AC
      const acData = await Promise.all(
        acResults.map(async (ac) => {
          const satisfactionQuery = `
            SELECT 
              COUNT(CASE WHEN q13 = '5' THEN 1 END) as highly_satisfied,
              COUNT(CASE WHEN q13 = '4' THEN 1 END) as somewhat_satisfied,
              COUNT(CASE WHEN q13 = '3' THEN 1 END) as neither,
              COUNT(CASE WHEN q13 = '2' THEN 1 END) as somewhat_dissatisfied,
              COUNT(CASE WHEN q13 = '1' THEN 1 END) as highly_dissatisfied,
              COUNT(*) as total
            FROM instance i
            LEFT JOIN interview intv ON i.server_id = intv.server_id
            WHERE intv.status IN (10, 30, 50, 40, 60, 70, 80)
              AND intv.ac_code = ?
              AND q13 IS NOT NULL AND q13 != ''
          `;

          const satisfactionResult = await executeAnalyticsQuery(satisfactionQuery, [ac.ac_code]) as any[];
          const satisfaction = satisfactionResult[0];

          if (satisfaction && satisfaction.total > 0) {
            return {
              ac_code: ac.ac_code,
              ac_name: ac.ac_name,
              mla_name: ac.mla_name || 'Unknown',
              satisfaction_breakdown: {
                'Highly Satisfied': parseFloat(((satisfaction.highly_satisfied / satisfaction.total) * 100).toFixed(1)),
                'Somewhat satisfied': parseFloat(((satisfaction.somewhat_satisfied / satisfaction.total) * 100).toFixed(1)),
                'Neither satisfied nor dissatisfied': parseFloat(((satisfaction.neither / satisfaction.total) * 100).toFixed(1)),
                'Somewhat dissatisfied': parseFloat(((satisfaction.somewhat_dissatisfied / satisfaction.total) * 100).toFixed(1)),
                'Highly Dissatisfied': parseFloat(((satisfaction.highly_dissatisfied / satisfaction.total) * 100).toFixed(1))
              }
            };
          } else {
            return {
              ac_code: ac.ac_code,
              ac_name: ac.ac_name,
              mla_name: ac.mla_name || 'Unknown',
              satisfaction_breakdown: {
                'Highly Satisfied': 0,
                'Somewhat satisfied': 0,
                'Neither satisfied nor dissatisfied': 0,
                'Somewhat dissatisfied': 0,
                'Highly Dissatisfied': 0
              }
            };
          }
        })
      );

      const totalPages = Math.ceil(totalCount / per_page);

      return {
        title: 'Satisfaction with current MLA',
        ac_data: acData,
        pagination: {
          current_page: page,
          per_page: per_page,
          total_count: totalCount,
          total_pages: totalPages
        }
      };

    } catch (error) {
      logger.error('Error in getMLASatisfactionData:', error);
      throw error;
    }
  }

  /**
   * Get wisdom of crowds data
   */
  async getWisdomOfCrowdsData(filters: FindingsQueryParams): Promise<any> {
    try {
      const { weight_type = 'nonweight' } = filters;

      // Get wisdom of crowds data
      const wisdomData = await this.getChartData({
        question_id: 'q21',
        chart_id: 'wisdom_of_crowds',
        weight_type
      });

      return {
        charts: {
          party_likely_to_win: {
            ...wisdomData,
            title: 'Party Likely to Win Upcoming Elections (AE)'
          }
        }
      };

    } catch (error) {
      logger.error('Error in getWisdomOfCrowdsData:', error);
      throw error;
    }
  }

  /**
   * Get vote share data for a specific AC/PC
   */
  private async getACVoteShareData(acCode: number, questionId: string, chartId: string, progressType: string = 'ac'): Promise<{ [party: string]: number }> {
    try {
      const chartConfig = DEFAULT_CHART_CONFIGS[chartId];
      if (!chartConfig) {
        throw new Error(`Chart configuration not found for chart_id: ${chartId}`);
      }

      const options = chartConfig.options;
      const weightType = 'nonweight';

      // Build SELECT clause for each option
      let selectClause = '';
      let optionCodes: string[] = [];

      options.forEach((option, index) => {
        const codes = option.code.split(',').map(code => code.trim());
        optionCodes = optionCodes.concat(codes);
        
        const whenClause = codes.map(code => `\`${questionId}\` = '${code}'`).join(' OR ');
        selectClause += `count(CASE WHEN (${whenClause}) THEN \`${weightType}\` END) as o${index},`;
      });

      selectClause += ` count(\`${weightType}\`) as \`server_id\`, count(1) as total_sample`;

      // Build WHERE conditions
      let codeColumn = 'ac_code';
      if (progressType === 'pc') {
        codeColumn = 'pc_code';
      } else if (progressType === 'district') {
        codeColumn = 'district_code';
      } else if (progressType === 'zone') {
        codeColumn = 'region_code';
      }
      
      const whereConditions = [
        `interview.\`${codeColumn}\` = ${acCode}`,
        `(\`${questionId}\`!='' AND \`${questionId}\` IS NOT NULL)`,
        `(\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80))`,
        `\`${questionId}\` IN (${optionCodes.map(code => `'${code}'`).join(',')})`
      ];

      const query = `
        SELECT ${selectClause}
        FROM \`instance\` 
        LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
        WHERE ${whereConditions.join(' AND ')}
      `;

      const results = await executeAnalyticsQuery(query) as ChartDBResult[];
      const result = results[0];

      if (!result || result.server_id === 0) {
        // Return zero data if no results
        const zeroData: { [party: string]: number } = {};
        options.forEach(option => {
          zeroData[option.label_short] = 0;
        });
        return zeroData;
      }

      // Transform results to party percentages
      const partyData: { [party: string]: number } = {};
      const total = result.server_id || 0;

      options.forEach((option, index) => {
        const count = result[`o${index}`] || 0;
        const percentage = total > 0 ? Math.round((count / total) * 100 * 100) / 100 : 0;
        partyData[option.label_short] = percentage;
      });

      return partyData;

    } catch (error) {
      logger.error('Error in getACVoteShareData:', error);
      // Return zero data on error
      const chartConfig = DEFAULT_CHART_CONFIGS[chartId];
      const zeroData: { [party: string]: number } = {};
      if (chartConfig) {
        chartConfig.options.forEach(option => {
          zeroData[option.label_short] = 0;
        });
      }
      return zeroData;
    }
  }

  /**
   * Helper method to format numbers with commas
   */
  private formatNumber(num: number): string {
    return num.toLocaleString();
  }

}
