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
  DEFAULT_DEMOGRAPHIC_OPTIONS,
  ChartDataQueryParamsOpposition,
  ChartDataOpposition,
  ChartDataPointOpposition,
  BarChartDataQueryParams,
  BarChartDataPoint,
  BarChartData,
  DEFAULT_BAR_CHART_CONFIGS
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
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

        chartData.push({
          name: option.label,
          y: percentage,
          count: this.formatNumber(count)
        });

        colors.push(option.color);
      });

      logger.info('Chart Configuration Options:', {
        chartId: chart_id,
        optionCount: chartConfig.options.length,
        options: chartConfig.options.map((o, i) => ({
          index: i,
          code: o.code,
          label_short: o.label_short
        }))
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

  // top reasons for choosing party - Multi-select question with dynamic CASE WHEN
  /**
   * Get bar chart data for multi-select questions (e.g., q11 reasons for choosing party)
   * Builds dynamic CASE WHEN SELECT for each option column (q11_1, q11_2, ..., q11_99)
   */
  async getBarChartData(params: BarChartDataQueryParams): Promise<BarChartData> {
    try {
      const { question_id, chart_id, ac_code } = params;

      // Get chart configuration
      const chartConfig = DEFAULT_BAR_CHART_CONFIGS[chart_id];
      if (!chartConfig) {
        throw new Error(`Chart configuration not found for chart_id: ${chart_id}`);
      }

      const options = chartConfig.options;
      if (!options || options.length === 0) {
        throw new Error(`No options found for chart_id: ${chart_id}`);
      }

      const selectClauses: string[] = [];

      options.forEach((option, index) => {
        const code = option.code.split(',')[0].trim(); 
        const question = `\`instance\`.\`${question_id}_${code}\``;
        const caseWhen = `count(CASE WHEN ${question} IN (1) THEN 1 END) as \`o${index}\``;
        selectClauses.push(caseWhen);
      });
      selectClauses.push('count(1) as total_sample');
      const selectClause = selectClauses.join(', ');

      // Build WHERE conditions
      let whereConditions = [
        `(\`interview\`.\`status\` IN (10, 40))`
      ];

      // Add AC code filter if provided
      if (ac_code) {
        whereConditions.push(`\`interview\`.\`ac_code\` = ${ac_code}`);
      }

      const query = `
        SELECT ${selectClause}
        FROM \`instance\` 
        LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
        WHERE ${whereConditions.join(' AND ')}
      `;

      logger.info('Executing bar chart data query:', { query, params });

      const results = await executeAnalyticsQuery(query) as ChartDBResult[];
      const result = results[0];

      if (!result) {
        throw new Error('No data found for the specified parameters');
      }

      // Transform results to chart data
      const chartData: BarChartDataPoint[] = [];
      const colors: string[] = [];

      options.forEach((option, index) => {
        const count = result[`o${index}`] || 0;
        const total = result.total_sample || 0;
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

        chartData.push({
          name: option.label,
          percentage: percentage,
          count: this.formatNumber(count)
        });

        colors.push(option.color);
      });

      logger.info('Bar Chart Configuration Options:', {
        chartId: chart_id,
        questionId: question_id,
        optionCount: chartConfig.options.length,
        options: chartConfig.options.map((o, i) => ({
          index: i,
          code: o.code,
          label_short: o.label_short
        }))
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
      logger.error('Error in getBarChartData:', error);
      throw error;
    }
  }

  // for the pc name and mp name
  /**
   * Get chart data for specific question and chart
   */
  async getChartDataOpposition(params: ChartDataQueryParamsOpposition): Promise<ChartDataOpposition> {
    try {
      const { question_id, chart_id, weight_type = 'nonweight', demographic_filter, pc_code } = params;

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
        `(\`interview\`.\`status\` IN (10, 40))`,
        `\`${question_id}\` IN (${optionCodes.map(code => `'${code}'`).join(',')})`
      ];

      // Add demographic filter if provided
      if (demographic_filter) {
        whereConditions.push(demographic_filter);
      }

      // Add AC code filter if provided
      if (pc_code) {
        whereConditions.push(`interview.\`pc_code\` = ${pc_code}`);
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
      const chartData: ChartDataPointOpposition[] = [];
      const colors: string[] = [];

      options.forEach((option, index) => {
        const count = result[`o${index}`] || 0;
        const total = result.server_id || 0;
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

        chartData.push({
          name: option.label,
          achieved: percentage,
          count: this.formatNumber(count)
        });

        colors.push(option.color);
      });

      logger.info('Chart Configuration Options:', {
        chartId: chart_id,
        optionCount: chartConfig.options.length,
        options: chartConfig.options.map((o, i) => ({
          index: i,
          code: o.code,
          label_short: o.label_short
        }))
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
      const { progress_type = 'ac', weight_type = 'nonweight' } = filters;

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
            mp.pc_code as pc_code,
            mp.pc_name as pc_name,
            COUNT(CASE WHEN i.status IN (10, 30, 50, 40, 60, 70, 80) THEN 1 END) as sample_achieved,
            COALESCE(mp.sample_target, 1800) as sample_target
          FROM master_pc mp
          LEFT JOIN interview i ON mp.pc_code = i.pc_code
          WHERE mp.pc_code != 0
          GROUP BY mp.pc_code, mp.pc_name, mp.sample_target
          ORDER BY mp.pc_code ASC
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
            md.district_code as district_code,
            md.district as district,
            COUNT(CASE WHEN i.status IN (10, 30, 50, 40, 60, 70, 80) THEN 1 END) as sample_achieved,
            COALESCE(md.sample_target, 0) as sample_target
          FROM master_district md
          LEFT JOIN interview i ON md.district_code = i.district_code
          WHERE md.district_code != 0
          GROUP BY md.district_code, md.district, md.sample_target
          ORDER BY md.district_code ASC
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
            mr.region_code as region_code,
            mr.region_name as region_name,
            COUNT(CASE WHEN i.status IN (10, 30, 50, 40, 60, 70, 80) THEN 1 END) as sample_achieved,
            COALESCE(mr.sample_target, 0) as sample_target
          FROM master_region mr
          LEFT JOIN interview i ON mr.region_code = i.region_code
          WHERE mr.region_code != 0
          GROUP BY mr.region_code, mr.region_name, mr.sample_target
          ORDER BY mr.region_code ASC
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

      // Transform results to ACData format with real data
      const acData: ACData[] = [];

      for (const row of results) {
        // Get the appropriate code and name based on progress_type
        let code: number;
        let name: string;

        if (progress_type === 'pc') {
          code = row.pc_code;
          name = row.pc_name;
        } else if (progress_type === 'district') {
          code = row.district_code;
          name = row.district;
        } else if (progress_type === 'zone') {
          code = row.region_code;
          name = row.region_name;
        } else {
          // AC type
          code = row.ac_code;
          name = row.ac_name;
        }

        // Get 2020 AE data for this AC/PC/District/Zone
        const data2020 = await this.getACVoteShareData(code, 'q5', 'party_2020', progress_type);

        // Get 2025 preference data for this AC/PC/District/Zone
        const data2025 = await this.getACVoteShareData(code, 'q8', 'state_level_party', progress_type);

        // Create response object with appropriate field names based on progress_type
        const responseData: any = {
          sample: `${row.sample_achieved}/${row.sample_target}`,
          years: {
            '2021_ae': data2020,
            '2025_preference': data2025
          }
        };

        // Add the correct code and name fields based on progress_type
        if (progress_type === 'pc') {
          responseData.pc_code = code;
          responseData.pc_name = name;
        } else if (progress_type === 'district') {
          responseData.district_code = code;
          responseData.district = name;
        } else if (progress_type === 'zone') {
          responseData.region_code = code;
          responseData.region_name = name;
        } else {
          // AC type
          responseData.ac_code = code;
          responseData.ac_name = name;
        }

        acData.push(responseData);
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
      const { weight_type = 'nonweight', question_id = 'q8', chart_id = 'state_level_party' } = filters;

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
      logger.info('Chart Configuration Options twooooooo: ', {
        chartId: chart_id,
        optionCount: chartConfig.options.length,
        options: chartConfig.options.map((o, i) => ({
          index: i,
          code: o.code,
          label_short: o.label_short
        }))
      });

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

      // Get zone breakdown data (no pagination)
      const zoneBreakdownData = await this.getZoneGainAndLossesData(filters);

      return {
        state_level: stateLevelData,
        zone_breakdown: zoneBreakdownData.zone_breakdown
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
        { code: '1', label_short: 'AITC' },
        { code: '2', label_short: 'BJP' },
        { code: '3', label_short: 'INC' },
        { code: '4', label_short: 'Left Front' },
        { code: '12', label_short: 'Independent' },
        { code: '15', label_short: 'AJSU' },
        { code: '44', label_short: 'Others' },
        { code: '55,66,77,88,99', label_short: 'NOTA' }
      ];

      const partyOptions = [
        { code: '1', label_short: 'AITC' },
        { code: '2', label_short: 'BJP' },
        { code: '3', label_short: 'INC' },
        { code: '4', label_short: 'Left Front' },
        { code: '12', label_short: 'Independent' },
        { code: '15', label_short: 'AJSU' },
        { code: '44', label_short: 'Others' },
        { code: '55,66,77,88,99', label_short: 'NOTA' }
      ];

      const stateLevelData = [];

      for (const party2020Option of party2020Options) {
        try {
          // Build dynamic query like PHP: count(CASE WHEN q6 IN (party_code) THEN 1 END) as o0, o1, etc.
          let selectClause = '';
          partyOptions.forEach((_, index) => {
            selectClause += `count(CASE WHEN \`instance\`.\`q8\` IN (${partyOptions[index].code}) THEN 1 END) as o${index},`;
          });
          selectClause += ' count(1) as server_id, count(1) as total_sample';

          const query = `
            SELECT ${selectClause}
            FROM \`instance\` 
            LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
            WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
              AND \`q5\` IN (${party2020Option.code})
          `;

          const result = await executeAnalyticsQuery(query) as any[];
          const data = result[0];

          if (data && data.server_id > 0) {
            const breakdown: { [key: string]: number } = {};
            let runningTotal = 0;

            partyOptions.forEach((partyOption, index) => {
              const count = data[`o${index}`] || 0;
              console.log("count is  : - ", count);
              console.log("data.server_id is  : - ", data.server_id);
              let percentage = (count / data.server_id) * 100;

              console.log("percentage is  : - ", percentage);
              console.log("runningTotal is  : - ", runningTotal);
              if (partyOption.label_short === 'NOTA') {
                percentage = 100 - runningTotal;
              }

              breakdown[partyOption.label_short] = Math.round(percentage);
              runningTotal += percentage;
            });

            // Get 2020 vote share for this party
            const voteShareQuery = `
              SELECT COUNT(*) as count
              FROM \`instance\` 
              LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\` 
              WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                AND \`q5\` IN (${party2020Option.code})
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
            console.log("vote share count", voteShareCount);
            console.log("total sample", totalSample);

            stateLevelData.push({
              '2021_party': party2020Option.label_short,
              '2021_vote_share': Math.round(voteSharePercentage),
              'upcoming': breakdown
            });
          } else {
            // Return zero breakdown if no data
            const zeroBreakdown: { [key: string]: number } = {};
            partyOptions.forEach(partyOption => {
              zeroBreakdown[partyOption.label_short] = 0.0;
            });

            stateLevelData.push({
              '2021_party': party2020Option.label_short,
              '2021_vote_share': 0.0,
              'upcoming': zeroBreakdown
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
            '2021_party': party2020Option.label_short,
            '2021_vote_share': 0.0,
            'upcoming': zeroBreakdown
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
   * Get zone breakdown gain and losses data - No pagination
   */
  private async getZoneGainAndLossesData(filters: FindingsQueryParams): Promise<any> {
    try {
      // Get all zones from master_region table
      const zoneQuery = `
        SELECT DISTINCT mr.region_code, mr.region_name
        FROM master_region mr
        WHERE mr.region_code != 0
        ORDER BY mr.region_code
      `;

      const zones = await executeAnalyticsQuery(zoneQuery) as any[];

      const party2020Options = [
        { code: '1', label_short: 'AITC' },
        { code: '2', label_short: 'BJP' },
        { code: '3', label_short: 'INC' },
        { code: '4', label_short: 'Left Front' },
        { code: '12', label_short: 'Independent' },
        { code: '15', label_short: 'AJSU' },
        { code: '44', label_short: 'Others' },
        { code: '55,66,77,88,99', label_short: 'NOTA' }
      ];

      const partyOptions = [
        { code: '1', label_short: 'AITC' },
        { code: '2', label_short: 'BJP' },
        { code: '3', label_short: 'INC' },
        { code: '4', label_short: 'Left Front' },
        { code: '12', label_short: 'Independent' },
        { code: '15', label_short: 'AJSU' },
        { code: '44', label_short: 'Others' },
        { code: '55,66,77,88,99', label_short: 'NOTA' }
      ];

      const zoneBreakdown = [];

      for (const zone of zones) {
        try {
          const zoneData = [];

          for (const party2020Option of party2020Options) {
            try {
              let selectClause = '';
              partyOptions.forEach((_, index) => {
                selectClause += `count(CASE WHEN \`instance\`.\`q8\` IN (${partyOptions[index].code}) THEN 1 END) as o${index},`;
              });
              selectClause += ' count(1) as server_id, count(1) as total_sample';

              const query = `
                SELECT ${selectClause}
                FROM \`instance\` 
                LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\`
                WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                  AND \`q5\` IN (${party2020Option.code})
                  AND \`interview\`.\`region_code\` = ${zone.region_code}
              `;

              const result = await executeAnalyticsQuery(query) as any[];
              const data = result[0];

              if (data && data.server_id > 0) {
                const breakdown: { [key: string]: number } = {};
                let runningTotal = 0;

                partyOptions.forEach((partyOption, index) => {
                  const count = data[`o${index}`] || 0;
                  let percentage = (count / data.server_id) * 100;

                  if (partyOption.label_short === 'NOTA') {
                    percentage = 100 - runningTotal;
                  }

                  breakdown[partyOption.label_short] = Math.round(percentage);
                  runningTotal += percentage;
                });

                const voteShareQuery = `
                  SELECT COUNT(*) as count
                  FROM \`instance\` 
                  LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\`
                  WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80)) 
                    AND \`q5\` IN (${party2020Option.code})
                    AND \`interview\`.\`region_code\` = ${zone.region_code}
                `;

                const voteShareResult = await executeAnalyticsQuery(voteShareQuery) as any[];
                const voteShareCount = voteShareResult[0]?.count || 0;

                const totalSampleQuery = `
                  SELECT COUNT(*) as total_sample
                  FROM \`instance\` 
                  LEFT JOIN \`interview\` ON \`instance\`.\`server_id\` = \`interview\`.\`server_id\`
                  WHERE (\`interview\`.\`status\` IN (10, 30, 50, 40, 60, 70, 80))
                    AND \`interview\`.\`region_code\` = ${zone.region_code}
                `;

                const totalSampleResult = await executeAnalyticsQuery(totalSampleQuery) as any[];
                const totalSample = totalSampleResult[0]?.total_sample || 1;
                const voteSharePercentage = (voteShareCount / totalSample) * 100;

                zoneData.push({
                  '2021_party': party2020Option.label_short,
                  '2021_vote_share': Math.round(voteSharePercentage),
                  'upcoming': breakdown
                });
              } else {
                const zeroBreakdown: { [key: string]: number } = {};
                partyOptions.forEach(partyOption => {
                  zeroBreakdown[partyOption.label_short] = 0.0;
                });

                zoneData.push({
                  '2021_party': party2020Option.label_short,
                  '2021_vote_share': 0.0,
                  'upcoming': zeroBreakdown
                });
              }
            } catch (error) {
              logger.error(`Error processing 2020 party ${party2020Option.label_short} in zone ${zone.region_code}:`, error);
              const zeroBreakdown: { [key: string]: number } = {};
              partyOptions.forEach(partyOption => {
                zeroBreakdown[partyOption.label_short] = 0.0;
              });

              zoneData.push({
                '2021_party': party2020Option.label_short,
                '2021_vote_share': 0.0,
                'upcoming': zeroBreakdown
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

      return {
        zone_breakdown: zoneBreakdown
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

      // Get zone breakdown data (no pagination)
      const zoneBreakdownData = await this.getZoneSecondChoiceData(filters);

      return {
        state_level: stateLevelData,
        zone_breakdown: zoneBreakdownData.zone_breakdown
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
        { code: '1', label_short: 'AITC' },
        { code: '2', label_short: 'BJP' },
        { code: '3', label_short: 'INC' },
        { code: '4', label_short: 'Left Front' },
        { code: '12', label_short: 'Independent' },
        { code: '15', label_short: 'AJSU' },
        { code: '44', label_short: 'Others' },
        { code: '55,66,77,88,99', label_short: 'NOTA' }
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
              AND \`q8\` IN (${partyOption.code})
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
                  AND \`q8\` IN (${partyOption.code})
                  AND \`q9\` IN (${secondParty.code})
              `;

              const secondResult = await executeAnalyticsQuery(secondChoiceQuery) as any[];
              const count = secondResult[0]?.count || 0;

              let percentage = (count / totalCount) * 100;
              console.log("totalCount", totalCount);
              console.log("count", count);
              console.log("count", percentage);


              breakdown[secondParty.label_short] = Math.round(percentage);
              runningTotal += percentage;
              console.log("runningTotal", runningTotal)
              console.log("breakdown", breakdown)
            }

            stateLevelData.push({
              upcoming: partyOption.label_short,
              second_choice: breakdown
            });
          } else {
            // Return zero breakdown if no data
            const zeroBreakdown: { [key: string]: number } = {};
            partyOptions.forEach(secondParty => {
              zeroBreakdown[secondParty.label_short] = 0.0;
            });

            stateLevelData.push({
              upcoming: partyOption.label_short,
              second_choice: zeroBreakdown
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
            upcoming: partyOption.label_short,
            second_choice: zeroBreakdown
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
      // Get all zones from master_region table (no pagination)
      const zoneQuery = `
        SELECT DISTINCT mr.region_code, mr.region_name
        FROM master_region mr
        WHERE mr.region_code != 0
        ORDER BY mr.region_code
      `;

      const zones = await executeAnalyticsQuery(zoneQuery) as any[];

      // Get party options from state_level_party configuration
      const partyOptions = [
        { code: '1', label_short: 'AITC' },
        { code: '2', label_short: 'BJP' },
        { code: '3', label_short: 'INC' },
        { code: '4', label_short: 'Left Front' },
        { code: '12', label_short: 'Independent' },
        { code: '15', label_short: 'AJSU' },
        { code: '44', label_short: 'Others' },
        { code: '55,66,77,88,99', label_short: 'NOTA' }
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
                  AND \`q8\` IN (${partyOption.code})
                  AND interview.region_code = ${zone.region_code}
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
                      AND \`q8\` IN (${partyOption.code})
                      AND \`q9\` IN (${secondParty.code})
                      AND interview.region_code = ${zone.region_code}
                  `;

                  const secondResult = await executeAnalyticsQuery(secondChoiceQuery) as any[];
                  const count = secondResult[0]?.count || 0;

                  let percentage = (count / totalCount) * 100;

                  // Special logic for NWR: 100 - running_total (like PHP)
                  if (secondParty.label_short === 'NWR') {
                    percentage = 100 - runningTotal;
                  }

                  breakdown[secondParty.label_short] = Math.round(percentage);
                  runningTotal += percentage;
                }

                zoneData.push({
                  upcoming: partyOption.label_short,
                  second_choice: breakdown
                });
              } else {
                // Return zero breakdown if no data
                const zeroBreakdown: { [key: string]: number } = {};
                partyOptions.forEach(secondParty => {
                  zeroBreakdown[secondParty.label_short] = 0.0;
                });

                zoneData.push({
                  upcoming: partyOption.label_short,
                  second_choice: zeroBreakdown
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
                upcoming: partyOption.label_short,
                second_choice: zeroBreakdown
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

      return {
        zone_breakdown: zoneBreakdown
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
      1: 'AITC',
      2: 'BJP',
      3: 'INC',
      4: 'Left Front',
      12: 'Independent',
      15: 'AJSU',
      44: 'Others',
      55: 'NOTA',
      66: 'NOTA',
      77: 'NOTA',
      88: 'NOTA',
      99: 'NOTA'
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
        question_id: 'q14',
        chart_id: 'satisfaction_with_state_govt',
        weight_type
      });

      // Get preferred CM data - commented out for now
      // const preferredCMData = await this.getChartData({
      //   question_id: 'q11',
      //   chart_id: 'preferred_cm',
      //   weight_type
      // });

      // Get MLA satisfaction data
      const mlaSatisfactionData = await this.getMLASatisfactionData(filters);

      return {
        charts: {
          satisfaction_state_govt: satisfactionData
          // preferred_cm: preferredCMData - commented out for now
        },
        mla_satisfaction: mlaSatisfactionData
      };

    } catch (error) {
      logger.error('Error in getApprovalRatingsData:', error);
      throw error;
    }
  }

  /**
   * Get Preferred chief minister data data
   */
  async getPreferredCm(): Promise<any> {
    try {
      // Get preferred CM data
      const preferredCMData = await this.getChartData({
        question_id: 'q17',
        chart_id: 'preferred_cm',
      });
      return {
        charts: {
          preferred_cm: preferredCMData
        },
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
      // Get all AC list with MLA names (no pagination)
      const acQuery = `
        SELECT 
          ma.ac_code,
          ma.ac_name,
          ma.current_mla as mla_name
        FROM master_ac ma
        WHERE ma.ac_code != 0
        ORDER BY ma.ac_code ASC
      `;

      const acResults = await executeAnalyticsQuery(acQuery) as any[];

      // Get satisfaction data for each AC
      const acData = await Promise.all(
        acResults.map(async (ac) => {
          const satisfactionQuery = `
            SELECT 
              COUNT(CASE WHEN q16_b = '1' THEN 1 END) as highly_satisfied,
              COUNT(CASE WHEN q16_b = '2' THEN 1 END) as somewhat_satisfied,
              COUNT(CASE WHEN q16_b = '3' THEN 1 END) as neither,
              COUNT(CASE WHEN q16_b = '4' THEN 1 END) as somewhat_dissatisfied,
              COUNT(CASE WHEN q16_b = '5' THEN 1 END) as highly_dissatisfied,
              COUNT(*) as total
            FROM instance i
            LEFT JOIN interview intv ON i.server_id = intv.server_id
            WHERE intv.status IN (10, 30, 50, 40, 60, 70, 80)
              AND intv.ac_code = ?
              AND q16_b IS NOT NULL AND q16_b != ''
          `;

          const satisfactionResult = await executeAnalyticsQuery(satisfactionQuery, [ac.ac_code]) as any[];
          const satisfaction = satisfactionResult[0];

          if (satisfaction && satisfaction.total > 0) {
            return {
              ac_code: ac.ac_code,
              ac_name: ac.ac_name,
              mla_name: ac.mla_name || 'Unknown',
              satisfaction_breakdown: {
                'Highly Satisfied': Math.round((satisfaction.highly_satisfied / satisfaction.total) * 100),
                'Somewhat satisfied': Math.round((satisfaction.somewhat_satisfied / satisfaction.total) * 100),
                'Neither satisfied nor dissatisfied': Math.round((satisfaction.neither / satisfaction.total) * 100),
                'Somewhat dissatisfied': Math.round((satisfaction.somewhat_dissatisfied / satisfaction.total) * 100),
                'Highly Dissatisfied': Math.round((satisfaction.highly_dissatisfied / satisfaction.total) * 100)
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

      return {
        title: 'Satisfaction with current MLA',
        ac_data: acData
      };

    } catch (error) {
      logger.error('Error in getMLASatisfactionData:', error);
      throw error;
    }
  }



  /**
   * Get approval ratings data PC Wise
   */
  async getApprovalRatingsPcWiseData(filters: FindingsQueryParams): Promise<any> {
    try {
      const { weight_type = 'nonweight' } = filters;

      // Get satisfaction with state government data
      const satisfactionData = await this.getChartDataOpposition({
        question_id: 'q15',
        chart_id: 'satisfaction_with_bjp_govt_with_opposition',
        weight_type
      });

      // Get MP satisfaction data
      const mpSatisfactionData = await this.getMPSatisfactionData(filters);

      return {
        charts: {
          satisfaction_bjp_govt: satisfactionData
        },
        mp_satisfaction: mpSatisfactionData
      };

    } catch (error) {
      logger.error('Error in getApprovalRatingsData:', error);
      throw error;
    }
  }



  /**
   * Get MP satisfaction data
   */
  async getMPSatisfactionData(filters: FindingsQueryParams): Promise<any> {
    try {
      // Get all AC list with MLA names (no pagination)
      const pcQuery = `
        SELECT 
          mp.pc_code,
          mp.pc_name,
          mp.current_mp as mp_name
        FROM master_pc mp
        WHERE mp.pc_code != 0
        ORDER BY mp.pc_code ASC
      `;

      const pcResults = await executeAnalyticsQuery(pcQuery) as any[];

      // Get satisfaction data for each PC
      const pcData = await Promise.all(
        pcResults.map(async (pc) => {
          const satisfactionQuery = `
            SELECT 
              COUNT(CASE WHEN q16_a = '1' THEN 1 END) as fully_satisfied,
              COUNT(CASE WHEN q16_a = '2' THEN 1 END) as somewhat_satisfied,
              COUNT(CASE WHEN q16_a = '3' THEN 1 END) as neither,
              COUNT(CASE WHEN q16_a = '4' THEN 1 END) as somewhat_dissatisfied,
              COUNT(CASE WHEN q16_a = '5' THEN 1 END) as fully_dissatisfied,
              COUNT(*) as total
            FROM instance i
            LEFT JOIN interview intv ON i.server_id = intv.server_id
            WHERE intv.status IN (10, 40)
              AND intv.pc_code = ?
              AND q16_a IS NOT NULL AND q16_a != ''
          `;

          const satisfactionResult = await executeAnalyticsQuery(satisfactionQuery, [pc.pc_code]) as any[];
          const satisfaction = satisfactionResult[0];

          if (satisfaction && satisfaction.total > 0) {
            return {
              pc_code: pc.pc_code,
              pc_name: pc.pc_name,
              mp_name: pc.mp_name || '-',
              satisfaction_breakdown: {
                'Fully satisfied': Math.round((satisfaction.fully_satisfied / satisfaction.total) * 100),
                'Somewhat satisfied': Math.round((satisfaction.somewhat_satisfied / satisfaction.total) * 100),
                'Neither satisfied nor dissatisfied': Math.round((satisfaction.neither / satisfaction.total) * 100),
                'Somewhat dissatisfied': Math.round((satisfaction.somewhat_dissatisfied / satisfaction.total) * 100),
                'Fully Dissatisfied': Math.round((satisfaction.fully_dissatisfied / satisfaction.total) * 100)
              }
            };
          } else {
            return {
              pc_code: pc.pc_code,
              pc_name: pc.pc_name,
              mp_name: pc.mp_name || '-',
              satisfaction_breakdown: {
                'Fully Satisfied': 0,
                'Somewhat satisfied': 0,
                'Neither satisfied nor dissatisfied': 0,
                'Somewhat dissatisfied': 0,
                'Fully Dissatisfied': 0
              }
            };
          }
        })
      );

      return {
        title: 'Satisfaction with MP',
        pc_data: pcData
      };

    } catch (error) {
      logger.error('Error in getMPSatisfactionData:', error);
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
        question_id: 'q19',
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
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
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
