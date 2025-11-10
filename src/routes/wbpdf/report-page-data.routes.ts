import { Router, Request, Response } from 'express';
import { executeAnalyticsQuery, executeAnalyticsQueryNonPrepared } from '@/database/analytics';
import { logger } from '@/utils/logger';
import fs from 'fs/promises';
import path from 'path';

const router = Router();

// Party code to name mapping
const partyCodeToName: Record<string, string> = {
  '1': 'AITC',
  '2': 'BJP',
  '3': 'CPI(M)',
  '4': 'INC',
  '44': 'Others'
};

const partyOrder = ['AITC', 'BJP', 'CPI(M)', 'INC', 'Others'];

function calculatePercentage(count: number, total: number): string {
  if (!total || total === 0) return '0.00';
  return ((count / total) * 100).toFixed(2);
}

/**
 * Generate query for Raw Vote Share - Sum weight_voteshare by q8
 */
function generateRawVoteShareQuery(): string {
  return `
    SELECT inst.q8 as party_code, SUM(COALESCE(CAST(inst.weight_voteshare AS DECIMAL(10,2)), 0)) as total_count 
    FROM instance inst 
    WHERE inst.q8 IS NOT NULL AND inst.q8 IN (1, 2, 3, 4, 44) 
    GROUP BY inst.q8 
    ORDER BY CASE inst.q8 WHEN 1 THEN 1 WHEN 2 THEN 2 WHEN 4 THEN 3 WHEN 3 THEN 4 WHEN 44 THEN 5 ELSE 6 END
  `;
}

/**
 * Generate query for Without Gender - No gender filter but with Status (10 or 40)
 */
function generateWithoutGenderQuery(days: number | null): string {
  const dateFilter = days ? `AND inst.survey_date >= DATE_SUB(CURDATE(), INTERVAL ${days} DAY)` : '';
  
  return `
    SELECT inst.q8 as party_code, SUM(COALESCE(CAST(inst.weight_voteshare AS DECIMAL(10,2)), 0)) as total_count 
    FROM instance inst 
    INNER JOIN interview i ON inst.server_id = i.server_id 
    WHERE inst.q8 IS NOT NULL AND inst.q8 IN (1, 2, 3, 4, 44) 
    ${dateFilter}
    AND (inst.resp_gender = 0 OR inst.resp_gender IS NULL) 
    AND i.status IN (10, 40) 
    GROUP BY inst.q8 
    ORDER BY CASE inst.q8 WHEN 1 THEN 1 WHEN 2 THEN 2 WHEN 4 THEN 3 WHEN 3 THEN 4 WHEN 44 THEN 5 ELSE 6 END
  `;
}

/**
 * Generate query for With Gender - Gender (1 or 2) and Status (10 or 40) with interview join
 */
function generateWithGenderQuery(days: number | null): string {
  const dateFilter = days ? `AND inst.survey_date >= DATE_SUB(CURDATE(), INTERVAL ${days} DAY)` : '';
  
  return `
    SELECT inst.q8 as party_code, SUM(COALESCE(CAST(inst.weight_voteshare AS DECIMAL(10,2)), 0)) as total_count 
    FROM instance inst 
    INNER JOIN interview i ON inst.server_id = i.server_id 
    WHERE inst.q8 IS NOT NULL AND inst.q8 IN (1, 2, 3, 4, 44) 
    ${dateFilter}
    AND inst.resp_gender IN (1, 2) 
    AND i.status IN (10, 40) 
    GROUP BY inst.q8 
    ORDER BY CASE inst.q8 WHEN 1 THEN 1 WHEN 2 THEN 2 WHEN 4 THEN 3 WHEN 3 THEN 4 WHEN 44 THEN 5 ELSE 6 END
  `;
}

/**
 * Generate queries based on page configuration
 */
function generateQueriesForPage(pageNumber: number): Record<string, string> {
  const queries: Record<string, string> = {
    rawVoteShare: generateRawVoteShareQuery(),
    normalizedOverallWithoutGender: generateWithoutGenderQuery(null),
    normalizedOverallWithGender: generateWithGenderQuery(null)
  };

  if (pageNumber === 4) {
    // Page 4: 3DMA, 7DMA, Overall
    queries.normalized3DMAWithoutGender = generateWithoutGenderQuery(3);
    queries.normalized3DMAWithGender = generateWithGenderQuery(3);
    queries.normalized7DMAWithoutGender = generateWithoutGenderQuery(7);
    queries.normalized7DMAWithGender = generateWithGenderQuery(7);
  } else if (pageNumber === 5) {
    // Page 5: 15DMA, 30DMA, Overall
    queries.normalized15DMAWithoutGender = generateWithoutGenderQuery(15);
    queries.normalized15DMAWithGender = generateWithGenderQuery(15);
    queries.normalized30DMAWithoutGender = generateWithoutGenderQuery(30);
    queries.normalized30DMAWithGender = generateWithGenderQuery(30);
  } else if (pageNumber === 6) {
    // Page 6: 45DMA, 90DMA, Overall
    queries.normalized45DMAWithoutGender = generateWithoutGenderQuery(45);
    queries.normalized45DMAWithGender = generateWithGenderQuery(45);
    queries.normalized90DMAWithoutGender = generateWithoutGenderQuery(90);
    queries.normalized90DMAWithGender = generateWithGenderQuery(90);
  }

  return queries;
}

/**
 * Process data for page 12 (Profile-wise: Gender and Location)
 */
function processDataForPage12(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 12 data...');
  
  // Helper function to get samples count
  const getSamples = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Helper function to get party data
  const getPartyData = (key: string): Record<string, number> => {
    const data = rawData[key];
    const partyMap: Record<string, number> = {};
    
    if (data && data.length > 0) {
      for (const row of data) {
        const partyCode = String(row.party_code);
        const partyName = partyCodeToName[partyCode];
        if (partyName) {
          partyMap[partyCode] = parseFloat(String(row.total_count)) || 0;
        }
      }
    }
    
    return partyMap;
  };
  
  // Helper function to calculate percentage
  const calcPercentage = (count: number, total: number): string => {
    if (!total || total === 0) return '0.00';
    return ((count / total) * 100).toFixed(2);
  };
  
  // Gender - Male 7DMA
  const genderMale7dmaSamples = getSamples('gender_male_7dma_samples');
  const genderMale7dmaParty = getPartyData('gender_male_7dma_party');
  const genderMale7dmaTotal = Object.values(genderMale7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.gender_male_7dma = {
    samples: genderMale7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = genderMale7dmaParty[partyCode] || 0;
    result.gender_male_7dma.parties[partyName] = calcPercentage(count, genderMale7dmaTotal);
  }
  
  // Gender - Female 7DMA
  const genderFemale7dmaSamples = getSamples('gender_female_7dma_samples');
  const genderFemale7dmaParty = getPartyData('gender_female_7dma_party');
  const genderFemale7dmaTotal = Object.values(genderFemale7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.gender_female_7dma = {
    samples: genderFemale7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = genderFemale7dmaParty[partyCode] || 0;
    result.gender_female_7dma.parties[partyName] = calcPercentage(count, genderFemale7dmaTotal);
  }
  
  // Gender - Male 15DMA
  const genderMale15dmaSamples = getSamples('gender_male_15dma_samples');
  const genderMale15dmaParty = getPartyData('gender_male_15dma_party');
  const genderMale15dmaTotal = Object.values(genderMale15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.gender_male_15dma = {
    samples: genderMale15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = genderMale15dmaParty[partyCode] || 0;
    result.gender_male_15dma.parties[partyName] = calcPercentage(count, genderMale15dmaTotal);
  }
  
  // Gender - Female 15DMA
  const genderFemale15dmaSamples = getSamples('gender_female_15dma_samples');
  const genderFemale15dmaParty = getPartyData('gender_female_15dma_party');
  const genderFemale15dmaTotal = Object.values(genderFemale15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.gender_female_15dma = {
    samples: genderFemale15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = genderFemale15dmaParty[partyCode] || 0;
    result.gender_female_15dma.parties[partyName] = calcPercentage(count, genderFemale15dmaTotal);
  }
  
  // Location - Rural 7DMA
  const locationRural7dmaSamples = getSamples('location_rural_7dma_samples');
  const locationRural7dmaParty = getPartyData('location_rural_7dma_party');
  const locationRural7dmaTotal = Object.values(locationRural7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.location_rural_7dma = {
    samples: locationRural7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = locationRural7dmaParty[partyCode] || 0;
    result.location_rural_7dma.parties[partyName] = calcPercentage(count, locationRural7dmaTotal);
  }
  
  // Location - Urban 7DMA
  const locationUrban7dmaSamples = getSamples('location_urban_7dma_samples');
  const locationUrban7dmaParty = getPartyData('location_urban_7dma_party');
  const locationUrban7dmaTotal = Object.values(locationUrban7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.location_urban_7dma = {
    samples: locationUrban7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = locationUrban7dmaParty[partyCode] || 0;
    result.location_urban_7dma.parties[partyName] = calcPercentage(count, locationUrban7dmaTotal);
  }
  
  // Location - Rural 15DMA
  const locationRural15dmaSamples = getSamples('location_rural_15dma_samples');
  const locationRural15dmaParty = getPartyData('location_rural_15dma_party');
  const locationRural15dmaTotal = Object.values(locationRural15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.location_rural_15dma = {
    samples: locationRural15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = locationRural15dmaParty[partyCode] || 0;
    result.location_rural_15dma.parties[partyName] = calcPercentage(count, locationRural15dmaTotal);
  }
  
  // Location - Urban 15DMA
  const locationUrban15dmaSamples = getSamples('location_urban_15dma_samples');
  const locationUrban15dmaParty = getPartyData('location_urban_15dma_party');
  const locationUrban15dmaTotal = Object.values(locationUrban15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.location_urban_15dma = {
    samples: locationUrban15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = locationUrban15dmaParty[partyCode] || 0;
    result.location_urban_15dma.parties[partyName] = calcPercentage(count, locationUrban15dmaTotal);
  }
  
  // Gender - Male 30DMA
  const genderMale30dmaSamples = getSamples('gender_male_30dma_samples');
  const genderMale30dmaParty = getPartyData('gender_male_30dma_party');
  const genderMale30dmaTotal = Object.values(genderMale30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.gender_male_30dma = {
    samples: genderMale30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = genderMale30dmaParty[partyCode] || 0;
    result.gender_male_30dma.parties[partyName] = calcPercentage(count, genderMale30dmaTotal);
  }
  
  // Gender - Female 30DMA
  const genderFemale30dmaSamples = getSamples('gender_female_30dma_samples');
  const genderFemale30dmaParty = getPartyData('gender_female_30dma_party');
  const genderFemale30dmaTotal = Object.values(genderFemale30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.gender_female_30dma = {
    samples: genderFemale30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = genderFemale30dmaParty[partyCode] || 0;
    result.gender_female_30dma.parties[partyName] = calcPercentage(count, genderFemale30dmaTotal);
  }
  
  // Gender - Male Overall
  const genderMaleOverallSamples = getSamples('gender_male_overall_samples');
  const genderMaleOverallParty = getPartyData('gender_male_overall_party');
  const genderMaleOverallTotal = Object.values(genderMaleOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.gender_male_overall = {
    samples: genderMaleOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = genderMaleOverallParty[partyCode] || 0;
    result.gender_male_overall.parties[partyName] = calcPercentage(count, genderMaleOverallTotal);
  }
  
  // Gender - Female Overall
  const genderFemaleOverallSamples = getSamples('gender_female_overall_samples');
  const genderFemaleOverallParty = getPartyData('gender_female_overall_party');
  const genderFemaleOverallTotal = Object.values(genderFemaleOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.gender_female_overall = {
    samples: genderFemaleOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = genderFemaleOverallParty[partyCode] || 0;
    result.gender_female_overall.parties[partyName] = calcPercentage(count, genderFemaleOverallTotal);
  }
  
  // Location - Rural 30DMA
  const locationRural30dmaSamples = getSamples('location_rural_30dma_samples');
  const locationRural30dmaParty = getPartyData('location_rural_30dma_party');
  const locationRural30dmaTotal = Object.values(locationRural30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.location_rural_30dma = {
    samples: locationRural30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = locationRural30dmaParty[partyCode] || 0;
    result.location_rural_30dma.parties[partyName] = calcPercentage(count, locationRural30dmaTotal);
  }
  
  // Location - Urban 30DMA
  const locationUrban30dmaSamples = getSamples('location_urban_30dma_samples');
  const locationUrban30dmaParty = getPartyData('location_urban_30dma_party');
  const locationUrban30dmaTotal = Object.values(locationUrban30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.location_urban_30dma = {
    samples: locationUrban30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = locationUrban30dmaParty[partyCode] || 0;
    result.location_urban_30dma.parties[partyName] = calcPercentage(count, locationUrban30dmaTotal);
  }
  
  // Location - Rural Overall
  const locationRuralOverallSamples = getSamples('location_rural_overall_samples');
  const locationRuralOverallParty = getPartyData('location_rural_overall_party');
  const locationRuralOverallTotal = Object.values(locationRuralOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.location_rural_overall = {
    samples: locationRuralOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = locationRuralOverallParty[partyCode] || 0;
    result.location_rural_overall.parties[partyName] = calcPercentage(count, locationRuralOverallTotal);
  }
  
  // Location - Urban Overall
  const locationUrbanOverallSamples = getSamples('location_urban_overall_samples');
  const locationUrbanOverallParty = getPartyData('location_urban_overall_party');
  const locationUrbanOverallTotal = Object.values(locationUrbanOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.location_urban_overall = {
    samples: locationUrbanOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = locationUrbanOverallParty[partyCode] || 0;
    result.location_urban_overall.parties[partyName] = calcPercentage(count, locationUrbanOverallTotal);
  }
  
  logger.info('Page 12 data processed successfully');
  return result;
}

/**
 * Process data for page 13 (Profile-wise: Religion)
 */
function processDataForPage13(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 13 data...');
  
  // Helper function to get samples count
  const getSamples = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Helper function to get party data
  const getPartyData = (key: string): Record<string, number> => {
    const data = rawData[key];
    const partyMap: Record<string, number> = {};
    
    if (data && data.length > 0) {
      for (const row of data) {
        const partyCode = String(row.party_code);
        const partyName = partyCodeToName[partyCode];
        if (partyName) {
          partyMap[partyCode] = parseFloat(String(row.total_count)) || 0;
        }
      }
    }
    
    return partyMap;
  };
  
  // Helper function to calculate percentage
  const calcPercentage = (count: number, total: number): string => {
    if (!total || total === 0) return '0.00';
    return ((count / total) * 100).toFixed(2);
  };
  
  // Religion - Hindu 7DMA
  const religionHindu7dmaSamples = getSamples('religion_hindu_7dma_samples');
  const religionHindu7dmaParty = getPartyData('religion_hindu_7dma_party');
  const religionHindu7dmaTotal = Object.values(religionHindu7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_hindu_7dma = {
    samples: religionHindu7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionHindu7dmaParty[partyCode] || 0;
    result.religion_hindu_7dma.parties[partyName] = calcPercentage(count, religionHindu7dmaTotal);
  }
  
  // Religion - Muslim 7DMA
  const religionMuslim7dmaSamples = getSamples('religion_muslim_7dma_samples');
  const religionMuslim7dmaParty = getPartyData('religion_muslim_7dma_party');
  const religionMuslim7dmaTotal = Object.values(religionMuslim7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_muslim_7dma = {
    samples: religionMuslim7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionMuslim7dmaParty[partyCode] || 0;
    result.religion_muslim_7dma.parties[partyName] = calcPercentage(count, religionMuslim7dmaTotal);
  }
  
  // Religion - Other 7DMA
  const religionOther7dmaSamples = getSamples('religion_other_7dma_samples');
  const religionOther7dmaParty = getPartyData('religion_other_7dma_party');
  const religionOther7dmaTotal = Object.values(religionOther7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_other_7dma = {
    samples: religionOther7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionOther7dmaParty[partyCode] || 0;
    result.religion_other_7dma.parties[partyName] = calcPercentage(count, religionOther7dmaTotal);
  }
  
  // Religion - Hindu 15DMA
  const religionHindu15dmaSamples = getSamples('religion_hindu_15dma_samples');
  const religionHindu15dmaParty = getPartyData('religion_hindu_15dma_party');
  const religionHindu15dmaTotal = Object.values(religionHindu15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_hindu_15dma = {
    samples: religionHindu15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionHindu15dmaParty[partyCode] || 0;
    result.religion_hindu_15dma.parties[partyName] = calcPercentage(count, religionHindu15dmaTotal);
  }
  
  // Religion - Muslim 15DMA
  const religionMuslim15dmaSamples = getSamples('religion_muslim_15dma_samples');
  const religionMuslim15dmaParty = getPartyData('religion_muslim_15dma_party');
  const religionMuslim15dmaTotal = Object.values(religionMuslim15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_muslim_15dma = {
    samples: religionMuslim15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionMuslim15dmaParty[partyCode] || 0;
    result.religion_muslim_15dma.parties[partyName] = calcPercentage(count, religionMuslim15dmaTotal);
  }
  
  // Religion - Other 15DMA
  const religionOther15dmaSamples = getSamples('religion_other_15dma_samples');
  const religionOther15dmaParty = getPartyData('religion_other_15dma_party');
  const religionOther15dmaTotal = Object.values(religionOther15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_other_15dma = {
    samples: religionOther15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionOther15dmaParty[partyCode] || 0;
    result.religion_other_15dma.parties[partyName] = calcPercentage(count, religionOther15dmaTotal);
  }
  
  // Religion - Hindu 30DMA
  const religionHindu30dmaSamples = getSamples('religion_hindu_30dma_samples');
  const religionHindu30dmaParty = getPartyData('religion_hindu_30dma_party');
  const religionHindu30dmaTotal = Object.values(religionHindu30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_hindu_30dma = {
    samples: religionHindu30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionHindu30dmaParty[partyCode] || 0;
    result.religion_hindu_30dma.parties[partyName] = calcPercentage(count, religionHindu30dmaTotal);
  }
  
  // Religion - Muslim 30DMA
  const religionMuslim30dmaSamples = getSamples('religion_muslim_30dma_samples');
  const religionMuslim30dmaParty = getPartyData('religion_muslim_30dma_party');
  const religionMuslim30dmaTotal = Object.values(religionMuslim30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_muslim_30dma = {
    samples: religionMuslim30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionMuslim30dmaParty[partyCode] || 0;
    result.religion_muslim_30dma.parties[partyName] = calcPercentage(count, religionMuslim30dmaTotal);
  }
  
  // Religion - Other 30DMA
  const religionOther30dmaSamples = getSamples('religion_other_30dma_samples');
  const religionOther30dmaParty = getPartyData('religion_other_30dma_party');
  const religionOther30dmaTotal = Object.values(religionOther30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_other_30dma = {
    samples: religionOther30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionOther30dmaParty[partyCode] || 0;
    result.religion_other_30dma.parties[partyName] = calcPercentage(count, religionOther30dmaTotal);
  }
  
  // Religion - Hindu Overall
  const religionHinduOverallSamples = getSamples('religion_hindu_overall_samples');
  const religionHinduOverallParty = getPartyData('religion_hindu_overall_party');
  const religionHinduOverallTotal = Object.values(religionHinduOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_hindu_overall = {
    samples: religionHinduOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionHinduOverallParty[partyCode] || 0;
    result.religion_hindu_overall.parties[partyName] = calcPercentage(count, religionHinduOverallTotal);
  }
  
  // Religion - Muslim Overall
  const religionMuslimOverallSamples = getSamples('religion_muslim_overall_samples');
  const religionMuslimOverallParty = getPartyData('religion_muslim_overall_party');
  const religionMuslimOverallTotal = Object.values(religionMuslimOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_muslim_overall = {
    samples: religionMuslimOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionMuslimOverallParty[partyCode] || 0;
    result.religion_muslim_overall.parties[partyName] = calcPercentage(count, religionMuslimOverallTotal);
  }
  
  // Religion - Other Overall
  const religionOtherOverallSamples = getSamples('religion_other_overall_samples');
  const religionOtherOverallParty = getPartyData('religion_other_overall_party');
  const religionOtherOverallTotal = Object.values(religionOtherOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.religion_other_overall = {
    samples: religionOtherOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = religionOtherOverallParty[partyCode] || 0;
    result.religion_other_overall.parties[partyName] = calcPercentage(count, religionOtherOverallTotal);
  }
  
  logger.info('Page 13 data processed successfully');
  return result;
}

/**
 * Process data for page 14 (Profile-wise: Social Category)
 */
function processDataForPage14(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 14 data...');
  
  // Helper function to get samples count
  const getSamples = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Helper function to get party data
  const getPartyData = (key: string): Record<string, number> => {
    const data = rawData[key];
    const partyMap: Record<string, number> = {};
    
    if (data && data.length > 0) {
      for (const row of data) {
        const partyCode = String(row.party_code);
        const partyName = partyCodeToName[partyCode];
        if (partyName) {
          partyMap[partyCode] = parseFloat(String(row.total_count)) || 0;
        }
      }
    }
    
    return partyMap;
  };
  
  // Helper function to calculate percentage
  const calcPercentage = (count: number, total: number): string => {
    if (!total || total === 0) return '0.00';
    return ((count / total) * 100).toFixed(2);
  };
  
  // Social Category - General 7DMA
  const general7dmaSamples = getSamples('social_cat_general_7dma_samples');
  const general7dmaParty = getPartyData('social_cat_general_7dma_party');
  const general7dmaTotal = Object.values(general7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_general_7dma = {
    samples: general7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = general7dmaParty[partyCode] || 0;
    result.social_cat_general_7dma.parties[partyName] = calcPercentage(count, general7dmaTotal);
  }
  
  // Social Category - OBC 7DMA
  const obc7dmaSamples = getSamples('social_cat_obc_7dma_samples');
  const obc7dmaParty = getPartyData('social_cat_obc_7dma_party');
  const obc7dmaTotal = Object.values(obc7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_obc_7dma = {
    samples: obc7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = obc7dmaParty[partyCode] || 0;
    result.social_cat_obc_7dma.parties[partyName] = calcPercentage(count, obc7dmaTotal);
  }
  
  // Social Category - ST 7DMA
  const st7dmaSamples = getSamples('social_cat_st_7dma_samples');
  const st7dmaParty = getPartyData('social_cat_st_7dma_party');
  const st7dmaTotal = Object.values(st7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_st_7dma = {
    samples: st7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = st7dmaParty[partyCode] || 0;
    result.social_cat_st_7dma.parties[partyName] = calcPercentage(count, st7dmaTotal);
  }
  
  // Social Category - SC 7DMA
  const sc7dmaSamples = getSamples('social_cat_sc_7dma_samples');
  const sc7dmaParty = getPartyData('social_cat_sc_7dma_party');
  const sc7dmaTotal = Object.values(sc7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_sc_7dma = {
    samples: sc7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = sc7dmaParty[partyCode] || 0;
    result.social_cat_sc_7dma.parties[partyName] = calcPercentage(count, sc7dmaTotal);
  }
  
  // Social Category - General 15DMA
  const general15dmaSamples = getSamples('social_cat_general_15dma_samples');
  const general15dmaParty = getPartyData('social_cat_general_15dma_party');
  const general15dmaTotal = Object.values(general15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_general_15dma = {
    samples: general15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = general15dmaParty[partyCode] || 0;
    result.social_cat_general_15dma.parties[partyName] = calcPercentage(count, general15dmaTotal);
  }
  
  // Social Category - OBC 15DMA
  const obc15dmaSamples = getSamples('social_cat_obc_15dma_samples');
  const obc15dmaParty = getPartyData('social_cat_obc_15dma_party');
  const obc15dmaTotal = Object.values(obc15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_obc_15dma = {
    samples: obc15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = obc15dmaParty[partyCode] || 0;
    result.social_cat_obc_15dma.parties[partyName] = calcPercentage(count, obc15dmaTotal);
  }
  
  // Social Category - ST 15DMA
  const st15dmaSamples = getSamples('social_cat_st_15dma_samples');
  const st15dmaParty = getPartyData('social_cat_st_15dma_party');
  const st15dmaTotal = Object.values(st15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_st_15dma = {
    samples: st15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = st15dmaParty[partyCode] || 0;
    result.social_cat_st_15dma.parties[partyName] = calcPercentage(count, st15dmaTotal);
  }
  
  // Social Category - SC 15DMA
  const sc15dmaSamples = getSamples('social_cat_sc_15dma_samples');
  const sc15dmaParty = getPartyData('social_cat_sc_15dma_party');
  const sc15dmaTotal = Object.values(sc15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_sc_15dma = {
    samples: sc15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = sc15dmaParty[partyCode] || 0;
    result.social_cat_sc_15dma.parties[partyName] = calcPercentage(count, sc15dmaTotal);
  }
  
  // Social Category - General 30DMA
  const general30dmaSamples = getSamples('social_cat_general_30dma_samples');
  const general30dmaParty = getPartyData('social_cat_general_30dma_party');
  const general30dmaTotal = Object.values(general30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_general_30dma = {
    samples: general30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = general30dmaParty[partyCode] || 0;
    result.social_cat_general_30dma.parties[partyName] = calcPercentage(count, general30dmaTotal);
  }
  
  // Social Category - OBC 30DMA
  const obc30dmaSamples = getSamples('social_cat_obc_30dma_samples');
  const obc30dmaParty = getPartyData('social_cat_obc_30dma_party');
  const obc30dmaTotal = Object.values(obc30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_obc_30dma = {
    samples: obc30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = obc30dmaParty[partyCode] || 0;
    result.social_cat_obc_30dma.parties[partyName] = calcPercentage(count, obc30dmaTotal);
  }
  
  // Social Category - ST 30DMA
  const st30dmaSamples = getSamples('social_cat_st_30dma_samples');
  const st30dmaParty = getPartyData('social_cat_st_30dma_party');
  const st30dmaTotal = Object.values(st30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_st_30dma = {
    samples: st30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = st30dmaParty[partyCode] || 0;
    result.social_cat_st_30dma.parties[partyName] = calcPercentage(count, st30dmaTotal);
  }
  
  // Social Category - SC 30DMA
  const sc30dmaSamples = getSamples('social_cat_sc_30dma_samples');
  const sc30dmaParty = getPartyData('social_cat_sc_30dma_party');
  const sc30dmaTotal = Object.values(sc30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_sc_30dma = {
    samples: sc30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = sc30dmaParty[partyCode] || 0;
    result.social_cat_sc_30dma.parties[partyName] = calcPercentage(count, sc30dmaTotal);
  }
  
  // Social Category - General Overall
  const generalOverallSamples = getSamples('social_cat_general_overall_samples');
  const generalOverallParty = getPartyData('social_cat_general_overall_party');
  const generalOverallTotal = Object.values(generalOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_general_overall = {
    samples: generalOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = generalOverallParty[partyCode] || 0;
    result.social_cat_general_overall.parties[partyName] = calcPercentage(count, generalOverallTotal);
  }
  
  // Social Category - OBC Overall
  const obcOverallSamples = getSamples('social_cat_obc_overall_samples');
  const obcOverallParty = getPartyData('social_cat_obc_overall_party');
  const obcOverallTotal = Object.values(obcOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_obc_overall = {
    samples: obcOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = obcOverallParty[partyCode] || 0;
    result.social_cat_obc_overall.parties[partyName] = calcPercentage(count, obcOverallTotal);
  }
  
  // Social Category - ST Overall
  const stOverallSamples = getSamples('social_cat_st_overall_samples');
  const stOverallParty = getPartyData('social_cat_st_overall_party');
  const stOverallTotal = Object.values(stOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_st_overall = {
    samples: stOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = stOverallParty[partyCode] || 0;
    result.social_cat_st_overall.parties[partyName] = calcPercentage(count, stOverallTotal);
  }
  
  // Social Category - SC Overall
  const scOverallSamples = getSamples('social_cat_sc_overall_samples');
  const scOverallParty = getPartyData('social_cat_sc_overall_party');
  const scOverallTotal = Object.values(scOverallParty).reduce((sum, val) => sum + val, 0);
  
  result.social_cat_sc_overall = {
    samples: scOverallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = scOverallParty[partyCode] || 0;
    result.social_cat_sc_overall.parties[partyName] = calcPercentage(count, scOverallTotal);
  }
  
  logger.info('Page 14 data processed successfully');
  return result;
}

/**
 * Process data for page 15 (Profile-wise: Age)
 */
function processDataForPage15(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 15 data...');
  
  // Helper function to get samples count
  const getSamples = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Helper function to get party data
  const getPartyData = (key: string): Record<string, number> => {
    const data = rawData[key];
    const partyMap: Record<string, number> = {};
    
    if (data && data.length > 0) {
      for (const row of data) {
        const partyCode = String(row.party_code);
        const partyName = partyCodeToName[partyCode];
        if (partyName) {
          partyMap[partyCode] = parseFloat(String(row.total_count)) || 0;
        }
      }
    }
    
    return partyMap;
  };
  
  // Helper function to calculate percentage
  const calcPercentage = (count: number, total: number): string => {
    if (!total || total === 0) return '0.00';
    return ((count / total) * 100).toFixed(2);
  };
  
  // Age - 18-25 7DMA
  const age18_25_7dmaSamples = getSamples('age_18_25_7dma_samples');
  const age18_25_7dmaParty = getPartyData('age_18_25_7dma_party');
  const age18_25_7dmaTotal = Object.values(age18_25_7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_18_25_7dma = {
    samples: age18_25_7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age18_25_7dmaParty[partyCode] || 0;
    result.age_18_25_7dma.parties[partyName] = calcPercentage(count, age18_25_7dmaTotal);
  }
  
  // Age - 26-35 7DMA
  const age26_35_7dmaSamples = getSamples('age_26_35_7dma_samples');
  const age26_35_7dmaParty = getPartyData('age_26_35_7dma_party');
  const age26_35_7dmaTotal = Object.values(age26_35_7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_26_35_7dma = {
    samples: age26_35_7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age26_35_7dmaParty[partyCode] || 0;
    result.age_26_35_7dma.parties[partyName] = calcPercentage(count, age26_35_7dmaTotal);
  }
  
  // Age - 36-50 7DMA
  const age36_50_7dmaSamples = getSamples('age_36_50_7dma_samples');
  const age36_50_7dmaParty = getPartyData('age_36_50_7dma_party');
  const age36_50_7dmaTotal = Object.values(age36_50_7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_36_50_7dma = {
    samples: age36_50_7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age36_50_7dmaParty[partyCode] || 0;
    result.age_36_50_7dma.parties[partyName] = calcPercentage(count, age36_50_7dmaTotal);
  }
  
  // Age - Above 50 7DMA
  const ageAbove50_7dmaSamples = getSamples('age_above_50_7dma_samples');
  const ageAbove50_7dmaParty = getPartyData('age_above_50_7dma_party');
  const ageAbove50_7dmaTotal = Object.values(ageAbove50_7dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_above_50_7dma = {
    samples: ageAbove50_7dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = ageAbove50_7dmaParty[partyCode] || 0;
    result.age_above_50_7dma.parties[partyName] = calcPercentage(count, ageAbove50_7dmaTotal);
  }
  
  // Age - 18-25 15DMA
  const age18_25_15dmaSamples = getSamples('age_18_25_15dma_samples');
  const age18_25_15dmaParty = getPartyData('age_18_25_15dma_party');
  const age18_25_15dmaTotal = Object.values(age18_25_15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_18_25_15dma = {
    samples: age18_25_15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age18_25_15dmaParty[partyCode] || 0;
    result.age_18_25_15dma.parties[partyName] = calcPercentage(count, age18_25_15dmaTotal);
  }
  
  // Age - 26-35 15DMA
  const age26_35_15dmaSamples = getSamples('age_26_35_15dma_samples');
  const age26_35_15dmaParty = getPartyData('age_26_35_15dma_party');
  const age26_35_15dmaTotal = Object.values(age26_35_15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_26_35_15dma = {
    samples: age26_35_15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age26_35_15dmaParty[partyCode] || 0;
    result.age_26_35_15dma.parties[partyName] = calcPercentage(count, age26_35_15dmaTotal);
  }
  
  // Age - 36-50 15DMA
  const age36_50_15dmaSamples = getSamples('age_36_50_15dma_samples');
  const age36_50_15dmaParty = getPartyData('age_36_50_15dma_party');
  const age36_50_15dmaTotal = Object.values(age36_50_15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_36_50_15dma = {
    samples: age36_50_15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age36_50_15dmaParty[partyCode] || 0;
    result.age_36_50_15dma.parties[partyName] = calcPercentage(count, age36_50_15dmaTotal);
  }
  
  // Age - Above 50 15DMA
  const ageAbove50_15dmaSamples = getSamples('age_above_50_15dma_samples');
  const ageAbove50_15dmaParty = getPartyData('age_above_50_15dma_party');
  const ageAbove50_15dmaTotal = Object.values(ageAbove50_15dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_above_50_15dma = {
    samples: ageAbove50_15dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = ageAbove50_15dmaParty[partyCode] || 0;
    result.age_above_50_15dma.parties[partyName] = calcPercentage(count, ageAbove50_15dmaTotal);
  }
  
  // Age - 18-25 30DMA
  const age18_25_30dmaSamples = getSamples('age_18_25_30dma_samples');
  const age18_25_30dmaParty = getPartyData('age_18_25_30dma_party');
  const age18_25_30dmaTotal = Object.values(age18_25_30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_18_25_30dma = {
    samples: age18_25_30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age18_25_30dmaParty[partyCode] || 0;
    result.age_18_25_30dma.parties[partyName] = calcPercentage(count, age18_25_30dmaTotal);
  }
  
  // Age - 26-35 30DMA
  const age26_35_30dmaSamples = getSamples('age_26_35_30dma_samples');
  const age26_35_30dmaParty = getPartyData('age_26_35_30dma_party');
  const age26_35_30dmaTotal = Object.values(age26_35_30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_26_35_30dma = {
    samples: age26_35_30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age26_35_30dmaParty[partyCode] || 0;
    result.age_26_35_30dma.parties[partyName] = calcPercentage(count, age26_35_30dmaTotal);
  }
  
  // Age - 36-50 30DMA
  const age36_50_30dmaSamples = getSamples('age_36_50_30dma_samples');
  const age36_50_30dmaParty = getPartyData('age_36_50_30dma_party');
  const age36_50_30dmaTotal = Object.values(age36_50_30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_36_50_30dma = {
    samples: age36_50_30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age36_50_30dmaParty[partyCode] || 0;
    result.age_36_50_30dma.parties[partyName] = calcPercentage(count, age36_50_30dmaTotal);
  }
  
  // Age - Above 50 30DMA
  const ageAbove50_30dmaSamples = getSamples('age_above_50_30dma_samples');
  const ageAbove50_30dmaParty = getPartyData('age_above_50_30dma_party');
  const ageAbove50_30dmaTotal = Object.values(ageAbove50_30dmaParty).reduce((sum, val) => sum + val, 0);
  
  result.age_above_50_30dma = {
    samples: ageAbove50_30dmaSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = ageAbove50_30dmaParty[partyCode] || 0;
    result.age_above_50_30dma.parties[partyName] = calcPercentage(count, ageAbove50_30dmaTotal);
  }
  
  // Age - 18-25 Overall
  const age18_25_overallSamples = getSamples('age_18_25_overall_samples');
  const age18_25_overallParty = getPartyData('age_18_25_overall_party');
  const age18_25_overallTotal = Object.values(age18_25_overallParty).reduce((sum, val) => sum + val, 0);
  
  result.age_18_25_overall = {
    samples: age18_25_overallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age18_25_overallParty[partyCode] || 0;
    result.age_18_25_overall.parties[partyName] = calcPercentage(count, age18_25_overallTotal);
  }
  
  // Age - 26-35 Overall
  const age26_35_overallSamples = getSamples('age_26_35_overall_samples');
  const age26_35_overallParty = getPartyData('age_26_35_overall_party');
  const age26_35_overallTotal = Object.values(age26_35_overallParty).reduce((sum, val) => sum + val, 0);
  
  result.age_26_35_overall = {
    samples: age26_35_overallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age26_35_overallParty[partyCode] || 0;
    result.age_26_35_overall.parties[partyName] = calcPercentage(count, age26_35_overallTotal);
  }
  
  // Age - 36-50 Overall
  const age36_50_overallSamples = getSamples('age_36_50_overall_samples');
  const age36_50_overallParty = getPartyData('age_36_50_overall_party');
  const age36_50_overallTotal = Object.values(age36_50_overallParty).reduce((sum, val) => sum + val, 0);
  
  result.age_36_50_overall = {
    samples: age36_50_overallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = age36_50_overallParty[partyCode] || 0;
    result.age_36_50_overall.parties[partyName] = calcPercentage(count, age36_50_overallTotal);
  }
  
  // Age - Above 50 Overall
  const ageAbove50_overallSamples = getSamples('age_above_50_overall_samples');
  const ageAbove50_overallParty = getPartyData('age_above_50_overall_party');
  const ageAbove50_overallTotal = Object.values(ageAbove50_overallParty).reduce((sum, val) => sum + val, 0);
  
  result.age_above_50_overall = {
    samples: ageAbove50_overallSamples,
    parties: {}
  };
  
  for (const [partyCode, partyName] of Object.entries(partyCodeToName)) {
    const count = ageAbove50_overallParty[partyCode] || 0;
    result.age_above_50_overall.parties[partyName] = calcPercentage(count, ageAbove50_overallTotal);
  }
  
  logger.info('Page 15 data processed successfully');
  return result;
}

/**
 * Process data for page 32 (Caste-wise: 30DMA) and page 33 (Caste-wise: Overall)
 */
function processDataForPage32(rawData: Record<string, any[]>): Record<string, any> {
  return processDataForCastePage(rawData, 32);
}

function processDataForPage33(rawData: Record<string, any[]>): Record<string, any> {
  return processDataForCastePage(rawData, 33);
}

function processDataForCastePage(rawData: Record<string, any[]>, pageNumber: number): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info(`Processing page ${pageNumber} data (Caste-wise)...`);
  
  // Caste and Social Category mappings
  const casteMapping: Record<string, string> = {
    '1': 'Aguri', '2': 'Kansabanik', '3': 'sadgop', '4': 'shunri', '5': 'Yadav',
    '6': 'Santal', '7': 'Pod', '8': 'Tanti', '9': 'Namaseej', '10': 'Brahmins',
    '11': 'Kayasthas', '12': 'Baidyas', '13': 'Rajputs', '14': 'Kshatriyas', '15': 'Barui',
    '16': 'Gandha Banik', '17': 'Kulin Kayasthas', '18': 'Mahishya', '19': 'Namasudra', '20': 'Rajbanshi',
    '21': 'Poundra', '22': 'Dom', '23': 'Bagdi', '24': 'Chamar', '25': 'Muchi',
    '26': 'Kori', '27': 'Haldar', '28': 'Santhal', '29': 'Munda', '30': 'Oraon',
    '31': 'Bhumij', '32': 'Ho', '33': 'Lodha', '34': 'Bhil', '35': 'Birhor',
    '36': 'Mallah', '37': 'Teli/Teli Sahu', '38': 'Napit', '39': 'Karmakar', '40': 'Rajak',
    '41': 'Dhoba', '42': 'Hela', '43': 'Kahar', '44': 'Others (Specify)', '45': 'Kurmi',
    '46': 'Pasi', '47': 'Keot', '48': 'Shaikh', '49': 'Ansari', '88': 'Refused to respond'
  };
  
  const socialCategoryMapping: Record<string, string> = {
    '1': 'General/OC',
    '2': 'Schedule Castes',
    '3': 'Schedule Tribes',
    '4': 'Other Backward Caste',
    '5': 'No response'
  };
  
  const casteSamples = rawData['caste_wise_samples'] || [];
  const casteAITC = rawData['caste_wise_aitc'] || [];
  const casteBJP = rawData['caste_wise_bjp'] || [];
  const casteCPIM = rawData['caste_wise_cpim'] || [];
  const casteINC = rawData['caste_wise_inc'] || [];
  const casteOthers = rawData['caste_wise_others'] || [];
  
  logger.info(`Page 32 raw data counts: samples=${casteSamples.length}, AITC=${casteAITC.length}, BJP=${casteBJP.length}, CPIM=${casteCPIM.length}, INC=${casteINC.length}, Others=${casteOthers.length}`);
  
  if (casteSamples.length > 0) {
    logger.info(`Sample data first row:`, JSON.stringify(casteSamples[0]));
  }
  
  if (casteSamples.length === 0) {
    logger.warn(`No caste sample data found for page ${pageNumber}`);
    logger.warn('Available raw data keys:', Object.keys(rawData).join(', '));
    result.castes = [];
    return result;
  }
  
  // Group data by caste_code and resp_social_cat
  const casteGroups: Record<string, any> = {};
  
  // Helper function to get count for a specific key
  const getCount = (data: any[], casteCode: string, socialCat: string): number => {
    const row = data.find(r => 
      String(r.caste_code || '').trim() === casteCode.trim() && 
      String(r.resp_social_cat || '').trim() === socialCat.trim()
    );
    if (row) {
      const count = parseFloat(String(row.total_count || 0));
      return isNaN(count) ? 0 : count;
    }
    return 0;
  };
  
  // Process all unique caste_code + resp_social_cat combinations
  const allKeys = new Set<string>();
  
  // Collect all keys from samples
  for (const row of casteSamples) {
    const casteCode = String(row.caste_code || '').trim();
    const socialCat = String(row.resp_social_cat || '').trim();
    if (casteCode && socialCat) {
      allKeys.add(`${casteCode}_${socialCat}`);
    } else {
      logger.warn(`Skipping row with missing data: caste_code=${casteCode}, resp_social_cat=${socialCat}`);
    }
  }
  
  logger.info(`Found ${allKeys.size} unique caste + social category combinations`);
  
  // Process each unique combination
  for (const key of allKeys) {
    const [casteCode, socialCat] = key.split('_');
    
    const samples = getCount(casteSamples, casteCode, socialCat);
    const aitc = getCount(casteAITC, casteCode, socialCat);
    const bjp = getCount(casteBJP, casteCode, socialCat);
    const cpim = getCount(casteCPIM, casteCode, socialCat);
    const inc = getCount(casteINC, casteCode, socialCat);
    const others = getCount(casteOthers, casteCode, socialCat);
    
    casteGroups[key] = {
      caste_code: casteCode,
      caste_name: casteMapping[casteCode] || 'Unknown',
      social_category: socialCategoryMapping[socialCat] || 'Unknown',
      social_category_code: socialCat,
      samples: samples,
      parties: {
        'AITC': aitc,
        'BJP': bjp,
        'CPI(M)': cpim,
        'INC': inc,
        'Others': others
      }
    };
  }
  
  // Convert to array and calculate percentages
  const casteList = Object.values(casteGroups).map((caste: any) => {
    const totalPartyVotes: number = (Object.values(caste.parties) as number[]).reduce((sum: number, val: number) => sum + val, 0);
    const partiesWithPercentages: Record<string, string> = {};
    
    // Calculate percentages for each party
    for (const [partyName, votes] of Object.entries(caste.parties)) {
      const votesNum = votes as number;
      if (totalPartyVotes > 0) {
        partiesWithPercentages[partyName] = ((votesNum / totalPartyVotes) * 100).toFixed(2);
      } else {
        partiesWithPercentages[partyName] = '0.00';
      }
    }
    
    // Ensure all parties are present with correct order
    const orderedParties: Record<string, string> = {};
    for (const partyName of ['AITC', 'BJP', 'CPI(M)', 'INC', 'Others']) {
      orderedParties[partyName] = partiesWithPercentages[partyName] || '0.00';
    }
    
    return {
      caste_code: caste.caste_code,
      caste_name: caste.caste_name,
      social_category: caste.social_category,
      social_category_code: caste.social_category_code,
      samples: caste.samples,
      parties: orderedParties
    };
  });
  
  // Sort by samples descending, then by caste_code
  casteList.sort((a: any, b: any) => {
    if (b.samples !== a.samples) {
      return b.samples - a.samples;
    }
    return parseInt(a.caste_code) - parseInt(b.caste_code);
  });
  
  result.castes = casteList;
  logger.info(`Page ${pageNumber} data processed successfully. Found ${casteList.length} caste groups.`);
  
  if (casteList.length > 0) {
    logger.info(`First caste entry:`, JSON.stringify(casteList[0]));
  } else {
    logger.warn('No caste entries created. Check if queries are returning data correctly.');
    logger.warn('Sample data structure:', JSON.stringify(casteSamples.slice(0, 2)));
  }
  
  return result;
}

/**
 * Process data for page 35 (CM Vote Share)
 */
function processDataForPage35(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 35 data...');
  
  // CM mapping
  const cmMapping: Record<string, string> = {
    '1': 'Mamata Banerjee(AITC)',
    '2': 'Dilip Ghosh (BJP)',
    '3': 'Suvendu Adhikari (BJP)',
    '4': 'Sukanta Majumudar (BJP)',
    '5': 'Abhishek Banerjee (AITC)',
    '6': 'Samik Bhattacharya (BJP)',
    '7': 'Subhankar Sarkar (INC)',
    '8': 'Biman Bose( Left Front)',
    '9': 'Srideep (Sridip) Bhattacharya (Left Front)',
    '10': 'Anyone from TMC',
    '11': 'Anyone from INC',
    '12': 'Anyone from BJP',
    '44': 'Others (specify)'
  };
  
  // CM order
  const cmOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 44];
  
  // Helper function to get count
  const getCount = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Calculate total vote share for percentage calculation
  // We need total across all CMs for each period
  let total7dma = 0;
  let total30dma = 0;
  let totalOverall = 0;
  
  for (const cmCode of cmOrder) {
    total7dma += getCount(`cm_${cmCode}_7dma`);
    total30dma += getCount(`cm_${cmCode}_30dma`);
    totalOverall += getCount(`cm_${cmCode}_overall`);
  }
  
  logger.info(`Page 35 totals: 7DMA=${total7dma}, 30DMA=${total30dma}, Overall=${totalOverall}`);
  
  // Process each CM
  const cmList: any[] = [];
  
  for (const cmCode of cmOrder) {
    const cm7dma = getCount(`cm_${cmCode}_7dma`);
    const cm30dma = getCount(`cm_${cmCode}_30dma`);
    const cmOverall = getCount(`cm_${cmCode}_overall`);
    
    // Calculate percentages
    const pct7dma = total7dma > 0 ? ((cm7dma / total7dma) * 100).toFixed(2) : '0.00';
    const pct30dma = total30dma > 0 ? ((cm30dma / total30dma) * 100).toFixed(2) : '0.00';
    const pctOverall = totalOverall > 0 ? ((cmOverall / totalOverall) * 100).toFixed(2) : '0.00';
    
    cmList.push({
      cm_code: cmCode,
      cm_name: cmMapping[String(cmCode)] || 'Unknown',
      vote_share_7dma: pct7dma,
      vote_share_30dma: pct30dma,
      vote_share_overall: pctOverall
    });
  }
  
  result.cms = cmList;
  logger.info(`Page 35 data processed successfully. Found ${cmList.length} CM entries.`);
  
  if (cmList.length > 0) {
    logger.info(`First CM entry:`, JSON.stringify(cmList[0]));
  }
  
  return result;
}

/**
 * Process data for page 38 (CM Vote Share: Apart from Mamata Banerjee)
 */
function processDataForPage38(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 38 data (excluding Mamata Banerjee - CM code 1)...');
  
  // CM mapping (excluding code 1 - Mamata Banerjee)
  const cmMapping: Record<string, string> = {
    '2': 'Dilip Ghosh (BJP)',
    '3': 'Suvendu Adhikari (BJP)',
    '4': 'Sukanta Majumudar (BJP)',
    '5': 'Abhishek Banerjee (AITC)',
    '6': 'Samik Bhattacharya (BJP)',
    '7': 'Subhankar Sarkar (INC)',
    '8': 'Biman Bose( Left Front)',
    '9': 'Srideep (Sridip) Bhattacharya (Left Front)',
    '10': 'Anyone from TMC',
    '11': 'Anyone from INC',
    '12': 'Anyone from BJP',
    '44': 'Others (specify)'
  };
  
  // CM order (excluding code 1)
  const cmOrder = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 44];
  
  // Helper function to get count
  const getCount = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Calculate total vote share for percentage calculation (excluding CM code 1)
  let total7dma = 0;
  let total30dma = 0;
  let totalOverall = 0;
  
  for (const cmCode of cmOrder) {
    total7dma += getCount(`cm_${cmCode}_7dma`);
    total30dma += getCount(`cm_${cmCode}_30dma`);
    totalOverall += getCount(`cm_${cmCode}_overall`);
  }
  
  logger.info(`Page 38 totals (excluding CM 1): 7DMA=${total7dma}, 30DMA=${total30dma}, Overall=${totalOverall}`);
  
  // Process each CM (excluding code 1)
  const cmList: any[] = [];
  
  for (const cmCode of cmOrder) {
    const cm7dma = getCount(`cm_${cmCode}_7dma`);
    const cm30dma = getCount(`cm_${cmCode}_30dma`);
    const cmOverall = getCount(`cm_${cmCode}_overall`);
    
    // Calculate percentages
    const pct7dma = total7dma > 0 ? ((cm7dma / total7dma) * 100).toFixed(2) : '0.00';
    const pct30dma = total30dma > 0 ? ((cm30dma / total30dma) * 100).toFixed(2) : '0.00';
    const pctOverall = totalOverall > 0 ? ((cmOverall / totalOverall) * 100).toFixed(2) : '0.00';
    
    cmList.push({
      cm_code: cmCode,
      cm_name: cmMapping[String(cmCode)] || 'Unknown',
      vote_share_7dma: pct7dma,
      vote_share_30dma: pct30dma,
      vote_share_overall: pctOverall
    });
  }
  
  result.cms = cmList;
  logger.info(`Page 38 data processed successfully. Found ${cmList.length} CM entries (excluding Mamata Banerjee).`);
  
  if (cmList.length > 0) {
    logger.info(`First CM entry:`, JSON.stringify(cmList[0]));
  }
  
  return result;
}

/**
 * Process data for page 40 (State Government Rating)
 */
function processDataForPage40(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 40 data (State Government Rating)...');
  
  // Rating mapping (excluding code 3 - Neutral/Don't know/Can't say)
  const ratingMapping: Record<string, string> = {
    '1': 'Totally satisfied',
    '2': 'Partially satisfied',
    '4': 'Partially unsatisfied',
    '5': 'Totally unsatisfied'
  };
  
  // Rating order (excluding code 3)
  const ratingOrder = [1, 2, 4, 5];
  
  // Helper function to get count
  const getCount = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Calculate total vote share for percentage calculation (excluding rating code 3)
  let total7dma = 0;
  let total30dma = 0;
  let totalOverall = 0;
  
  for (const ratingCode of ratingOrder) {
    total7dma += getCount(`rating_${ratingCode}_7dma`);
    total30dma += getCount(`rating_${ratingCode}_30dma`);
    totalOverall += getCount(`rating_${ratingCode}_overall`);
  }
  
  logger.info(`Page 40 totals (excluding rating 3): 7DMA=${total7dma}, 30DMA=${total30dma}, Overall=${totalOverall}`);
  
  // Process each rating (excluding code 3)
  const ratingList: any[] = [];
  
  for (const ratingCode of ratingOrder) {
    const rating7dma = getCount(`rating_${ratingCode}_7dma`);
    const rating30dma = getCount(`rating_${ratingCode}_30dma`);
    const ratingOverall = getCount(`rating_${ratingCode}_overall`);
    
    // Calculate percentages
    const pct7dma = total7dma > 0 ? ((rating7dma / total7dma) * 100).toFixed(2) : '0.00';
    const pct30dma = total30dma > 0 ? ((rating30dma / total30dma) * 100).toFixed(2) : '0.00';
    const pctOverall = totalOverall > 0 ? ((ratingOverall / totalOverall) * 100).toFixed(2) : '0.00';
    
    ratingList.push({
      rating_code: ratingCode,
      rating_name: ratingMapping[String(ratingCode)] || 'Unknown',
      vote_share_7dma: pct7dma,
      vote_share_30dma: pct30dma,
      vote_share_overall: pctOverall
    });
  }
  
  result.ratings = ratingList;
  logger.info(`Page 40 data processed successfully. Found ${ratingList.length} rating entries (excluding Neutral/Don't know).`);
  
  if (ratingList.length > 0) {
    logger.info(`First rating entry:`, JSON.stringify(ratingList[0]));
  }
  
  return result;
}

/**
 * Process data for page 42 (Central Government Rating)
 */
function processDataForPage42(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 42 data (Central Government Rating)...');
  
  // Rating mapping (excluding code 3 - Neutral/Don't know/Can't say)
  const ratingMapping: Record<string, string> = {
    '1': 'Totally satisfied',
    '2': 'Partially satisfied',
    '4': 'Partially unsatisfied',
    '5': 'Totally unsatisfied'
  };
  
  // Rating order (excluding code 3)
  const ratingOrder = [1, 2, 4, 5];
  
  // Helper function to get count
  const getCount = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Calculate total vote share for percentage calculation (excluding rating code 3)
  let total7dma = 0;
  let total15dma = 0;
  let totalOverall = 0;
  
  for (const ratingCode of ratingOrder) {
    total7dma += getCount(`rating_${ratingCode}_7dma`);
    total15dma += getCount(`rating_${ratingCode}_15dma`);
    totalOverall += getCount(`rating_${ratingCode}_overall`);
  }
  
  logger.info(`Page 42 totals (excluding rating 3): 7DMA=${total7dma}, 15DMA=${total15dma}, Overall=${totalOverall}`);
  
  // Process each rating (excluding code 3)
  const ratingList: any[] = [];
  
  for (const ratingCode of ratingOrder) {
    const rating7dma = getCount(`rating_${ratingCode}_7dma`);
    const rating15dma = getCount(`rating_${ratingCode}_15dma`);
    const ratingOverall = getCount(`rating_${ratingCode}_overall`);
    
    // Log raw values for debugging
    logger.info(`Page 42 Rating ${ratingCode}: 7DMA=${rating7dma}, 15DMA=${rating15dma}, Overall=${ratingOverall}`);
    
    // Calculate percentages
    const pct7dma = total7dma > 0 ? ((rating7dma / total7dma) * 100).toFixed(2) : '0.00';
    const pct15dma = total15dma > 0 ? ((rating15dma / total15dma) * 100).toFixed(2) : '0.00';
    const pctOverall = totalOverall > 0 ? ((ratingOverall / totalOverall) * 100).toFixed(2) : '0.00';
    
    // Log calculated percentages for debugging
    logger.info(`Page 42 Rating ${ratingCode} percentages: 7DMA=${pct7dma}, 15DMA=${pct15dma}, Overall=${pctOverall}`);
    
    ratingList.push({
      rating_code: ratingCode,
      rating_name: ratingMapping[String(ratingCode)] || 'Unknown',
      vote_share_7dma: pct7dma,
      vote_share_15dma: pct15dma,
      vote_share_overall: pctOverall
    });
  }
  
  result.ratings = ratingList;
  logger.info(`Page 42 data processed successfully. Found ${ratingList.length} rating entries (excluding Neutral/Don't know).`);
  
  if (ratingList.length > 0) {
    logger.info(`First rating entry:`, JSON.stringify(ratingList[0]));
  }
  
  return result;
}

/**
 * Process data for page 44 (Key Issues)
 */
function processDataForPage44(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 44 data (Key Issues)...');
  
  // Issue mapping
  const issueMapping: Record<string, string> = {
    '2': 'Price rise / inflation',
    '3': 'Unemployment / lack of jobs',
    '4': 'Electricity/power problems',
    '5': 'Healthcare not good',
    '6': 'Education system issues',
    '7': 'Voter list issues / fear of losing citizenship',
    '8': 'Safety for migrant workers',
    '9': 'Teacher protests & job insecurity',
    '10': 'Floods and natural disasters',
    '11': 'Communal tensions / law-and-order concerns',
    '12': 'Safety of women (crime / security)',
    '13': 'Infrastructure (roads, connectivity)',
    '44': 'Others(Specify)'
  };
  
  // Issue order
  const issueOrder = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 44];
  
  // Helper function to get count
  const getCount = (key: string): number => {
    const data = rawData[key];
    if (data && data.length > 0) {
      return parseFloat(String(data[0].total_count)) || 0;
    }
    return 0;
  };
  
  // Calculate total vote share for percentage calculation
  let total30dma = 0;
  let totalOverall = 0;
  
  for (const issueCode of issueOrder) {
    total30dma += getCount(`issue_${issueCode}_30dma`);
    totalOverall += getCount(`issue_${issueCode}_overall`);
  }
  
  logger.info(`Page 44 totals: 30DMA=${total30dma}, Overall=${totalOverall}`);
  
  // Process each issue
  const issueList: any[] = [];
  
  for (const issueCode of issueOrder) {
    const issue30dma = getCount(`issue_${issueCode}_30dma`);
    const issueOverall = getCount(`issue_${issueCode}_overall`);
    
    // Calculate percentages
    const pct30dma = total30dma > 0 ? ((issue30dma / total30dma) * 100).toFixed(2) : '0.00';
    const pctOverall = totalOverall > 0 ? ((issueOverall / totalOverall) * 100).toFixed(2) : '0.00';
    
    issueList.push({
      issue_code: issueCode,
      issue_name: issueMapping[String(issueCode)] || 'Unknown',
      vote_share_30dma: pct30dma,
      vote_share_overall: pctOverall
    });
  }
  
  // Keep the order as per issueOrder (2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 44)
  // No sorting needed - already in correct order
  
  result.issues = issueList;
  logger.info(`Page 44 data processed successfully. Found ${issueList.length} issue entries.`);
  
  if (issueList.length > 0) {
    logger.info(`First issue entry:`, JSON.stringify(issueList[0]));
  }
  
  return result;
}

/**
 * Process data for page 51 (District-wise Vote Share: 15DMA)
 */
function processDataForPage51(rawData: Record<string, any[]>): Record<string, any> {
  const result: Record<string, any> = {};
  
  logger.info('Processing page 51 data (District-wise Vote Share: 15DMA)...');
  
  const partyMapping: Record<string, string> = {
    '1': 'AITC',
    '2': 'BJP',
    '3': 'CPI(M)',
    '4': 'INC',
    '44': 'Others'
  };
  
  // Get all districts first (this ensures we get all 24 districts even if they have no data)
  const allDistrictsList = rawData['all_districts'] || [];
  const districtSamples = rawData['district_wise_samples'] || [];
  const districtAITC = rawData['district_wise_aitc'] || [];
  const districtBJP = rawData['district_wise_bjp'] || [];
  const districtCPIM = rawData['district_wise_cpim'] || [];
  const districtINC = rawData['district_wise_inc'] || [];
  const districtOthers = rawData['district_wise_others'] || [];
  
  logger.info(`Page 51 raw data counts: all_districts=${allDistrictsList.length}, samples=${districtSamples.length}, AITC=${districtAITC.length}, BJP=${districtBJP.length}, CPIM=${districtCPIM.length}, INC=${districtINC.length}, Others=${districtOthers.length}`);
  
  if (allDistrictsList.length === 0) {
    logger.warn('No districts found in database for page 51');
    result.districts = [];
    return result;
  }
  
  // Helper function to get count for a specific district
  const getCount = (data: any[], districtCode: string): number => {
    const row = data.find(r => String(r.district_code || '').trim() === String(districtCode).trim());
    if (row) {
      const count = parseFloat(String(row.total_count || 0));
      return isNaN(count) ? 0 : count;
    }
    return 0;
  };
  
  // Get district name for a specific district code
  const getDistrictName = (data: any[], districtCode: string): string => {
    const row = data.find(r => String(r.district_code || '').trim() === String(districtCode).trim());
    return row ? (row.district_name || '') : '';
  }
  
  // Use all_districts as the master list (this ensures all 24 districts are included)
  logger.info(`Found ${allDistrictsList.length} districts in database (all districts)`);
  
  // Log all district codes and names found
  const districtCodesWithNames = allDistrictsList.map((row: any) => ({
    code: String(row.district_code || '').trim(),
    name: String(row.district_name || '').trim()
  }));
  logger.info(`All districts found in database:`, JSON.stringify(districtCodesWithNames));
  
  // Process each district from all_districts list (this ensures all districts are included)
  const districtList: any[] = [];
  
  for (const districtRow of allDistrictsList) {
    const districtCode = String(districtRow.district_code || '').trim();
    const districtName = String(districtRow.district_name || '').trim();
    
    if (!districtCode) continue;
    
    // Get data for this district (will be 0 if no data exists)
    const samples = getCount(districtSamples, districtCode);
    const aitc = getCount(districtAITC, districtCode);
    const bjp = getCount(districtBJP, districtCode);
    const cpim = getCount(districtCPIM, districtCode);
    const inc = getCount(districtINC, districtCode);
    const others = getCount(districtOthers, districtCode);
    
    logger.info(`Processing district: code=${districtCode}, name="${districtName}", samples=${samples}, AITC=${aitc}, BJP=${bjp}, CPIM=${cpim}, INC=${inc}, Others=${others}`);
    
    // Calculate percentages for each party
    const totalPartyVotes = aitc + bjp + cpim + inc + others;
    
    const parties: Record<string, number> = {
      'AITC': aitc,
      'BJP': bjp,
      'CPI(M)': cpim,
      'INC': inc,
      'Others': others
    };
    
    const partiesPercent: Record<string, string> = {};
    for (const [partyName, votes] of Object.entries(parties)) {
      if (totalPartyVotes > 0) {
        partiesPercent[partyName] = ((votes / totalPartyVotes) * 100).toFixed(2);
      } else {
        partiesPercent[partyName] = '0.00';
      }
    }
    
    // Find winner (party with highest vote share)
    let winner = '';
    let winnerVotes = 0;
    for (const [partyName, votes] of Object.entries(parties)) {
      if (votes > winnerVotes) {
        winnerVotes = votes;
        winner = partyName;
      }
    }
    
    // Calculate AITC Margin
    let aitcMargin = '';
    if (winner === 'AITC') {
      // If AITC is winner, margin is difference between AITC and second highest
      const sortedParties = Object.entries(parties)
        .filter(([name]) => name !== 'AITC')
        .sort((a, b) => b[1] - a[1]);
      if (sortedParties.length > 0) {
        const secondHighest = sortedParties[0][1];
        const margin = aitc - secondHighest;
        if (totalPartyVotes > 0) {
          aitcMargin = ((margin / totalPartyVotes) * 100).toFixed(2);
        } else {
          aitcMargin = '0.00';
        }
      } else {
        aitcMargin = '0.00';
      }
    } else if (winner && winner !== 'AITC') {
      // If another party is winner, margin is negative (AITC is behind)
      const margin = aitc - winnerVotes;
      if (totalPartyVotes > 0) {
        const marginPct = ((margin / totalPartyVotes) * 100).toFixed(2);
        aitcMargin = marginPct.startsWith('-') ? marginPct : `-${marginPct}`;
      } else {
        aitcMargin = '0.00';
      }
    } else {
      aitcMargin = '0.00';
    }
    
    districtList.push({
      district_code: districtCode,
      district_name: districtName,
      samples: samples,
      parties: partiesPercent,
      winner: winner || '',
      aitc_margin: aitcMargin
    });
  }
  
  // Districts are already sorted by district_code from the query, but ensure sorting just in case
  districtList.sort((a: any, b: any) => {
    const codeA = String(a.district_code || '').trim();
    const codeB = String(b.district_code || '').trim();
    // Try numeric comparison first
    const numA = parseInt(codeA);
    const numB = parseInt(codeB);
    if (!isNaN(numA) && !isNaN(numB)) {
      return numA - numB;
    }
    // Fallback to string comparison
    return codeA.localeCompare(codeB);
  });
  
  logger.info(`Page 51: Processed ${districtList.length} districts (should be 24)`);
  
  result.districts = districtList;
  logger.info(`Page 51 data processed successfully. Found ${districtList.length} districts.`);
  
  if (districtList.length > 0) {
    logger.info(`First district entry:`, JSON.stringify(districtList[0]));
  }
  
  return result;
}

/**
 * Process data for pages 102-111 (AC-wise Vote Share: 90DMA)
 * Each page shows 30 ACs (page 102: ACs 1-30, page 103: ACs 31-60, etc.)
 * Uses hardcoded list of 294 AC names
 */
async function processDataForPage102(rawData: Record<string, any[]>, pageNumber: number): Promise<Record<string, any>> {
  const result: Record<string, any> = {};
  
  logger.info(`Processing page ${pageNumber} data (AC-wise Vote Share: 90DMA)...`);
  
  // Calculate AC range for this page
  // Page 102: ACs 1-30 (index 0-29)
  // Page 103: ACs 31-60 (index 30-59)
  // Page 104: ACs 61-90 (index 60-89)
  // etc.
  const acsPerPage = 30;
  const startIndex = (pageNumber - 102) * acsPerPage;
  const endIndex = startIndex + acsPerPage;
  
  logger.info(`Page ${pageNumber}: Showing ACs ${startIndex + 1} to ${endIndex} (indices ${startIndex} to ${endIndex - 1})`);
  
  // Load hardcoded AC names list (294 ACs)
  const acListPath = path.join(process.cwd(), 'report_html_pages/ac_list_hardcoded.json');
  let hardcodedACNames: string[] = [];
  
  try {
    const acListContent = await fs.readFile(acListPath, 'utf-8');
    hardcodedACNames = JSON.parse(acListContent);
    logger.info(`Loaded ${hardcodedACNames.length} hardcoded AC names`);
  } catch (error) {
    logger.error(`Failed to load hardcoded AC names from ${acListPath}:`, error);
    result.acs = [];
    return result;
  }
  
  if (hardcodedACNames.length === 0) {
    logger.warn('No hardcoded AC names found');
    result.acs = [];
    return result;
  }
  
  const partyMapping: Record<string, string> = {
    '1': 'AITC',
    '2': 'BJP',
    '3': 'CPI(M)',
    '4': 'INC',
    '44': 'Others'
  };
  
  // Get data from database (grouped by ac_name)
  const acSamples = rawData['ac_wise_samples'] || [];
  const acAITC = rawData['ac_wise_aitc'] || [];
  const acBJP = rawData['ac_wise_bjp'] || [];
  const acCPIM = rawData['ac_wise_cpim'] || [];
  const acINC = rawData['ac_wise_inc'] || [];
  const acOthers = rawData['ac_wise_others'] || [];
  
  logger.info(`Page ${pageNumber} raw data counts: samples=${acSamples.length}, AITC=${acAITC.length}, BJP=${acBJP.length}, CPIM=${acCPIM.length}, INC=${acINC.length}, Others=${acOthers.length}`);
  
  // Helper function to normalize AC name for matching
  const normalizeACName = (name: string): string => {
    return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  };
  
  // Helper function to get count for a specific AC name
  const getCount = (data: any[], acName: string): number => {
    const normalizedName = normalizeACName(acName);
    const row = data.find(r => normalizeACName(r.ac_name || '') === normalizedName);
    if (row) {
      const count = parseFloat(String(row.total_count || 0));
      return isNaN(count) ? 0 : count;
    }
    return 0;
  };
  
  // Helper function to get district name for a specific AC name
  const getDistrictName = (acName: string): string => {
    const normalizedName = normalizeACName(acName);
    // Try to find in samples data first
    const row = acSamples.find(r => normalizeACName(r.ac_name || '') === normalizedName);
    if (row) {
      return String(row.district_name || '').trim();
    }
    // Try other data sources
    const allDataSources = [acAITC, acBJP, acCPIM, acINC, acOthers];
    for (const dataSource of allDataSources) {
      const foundRow = dataSource.find(r => normalizeACName(r.ac_name || '') === normalizedName);
      if (foundRow) {
        return String(foundRow.district_name || '').trim();
      }
    }
    return '';
  };
  
  // Process each AC from hardcoded list (294 ACs total)
  const allACList: any[] = [];
  
  for (let i = 0; i < hardcodedACNames.length; i++) {
    const acName = hardcodedACNames[i];
    if (!acName) continue;
    
    // Get district name from database
    const districtName = getDistrictName(acName);
    
    // Get data for this AC (will be 0 if no data exists)
    const samples = getCount(acSamples, acName);
    const aitc = getCount(acAITC, acName);
    const bjp = getCount(acBJP, acName);
    const cpim = getCount(acCPIM, acName);
    const inc = getCount(acINC, acName);
    const others = getCount(acOthers, acName);
    
    // Calculate percentages for each party
    const totalPartyVotes = aitc + bjp + cpim + inc + others;
    
    const parties: Record<string, number> = {
      'AITC': aitc,
      'BJP': bjp,
      'CPI(M)': cpim,
      'INC': inc,
      'Others': others
    };
    
    const partiesPercent: Record<string, string> = {};
    for (const [partyName, votes] of Object.entries(parties)) {
      if (totalPartyVotes > 0) {
        partiesPercent[partyName] = ((votes / totalPartyVotes) * 100).toFixed(2);
      } else {
        partiesPercent[partyName] = '0.00';
      }
    }
    
    // Find winner (party with highest vote share)
    let winner = '';
    let winnerVotes = 0;
    for (const [partyName, votes] of Object.entries(parties)) {
      if (votes > winnerVotes) {
        winnerVotes = votes;
        winner = partyName;
      }
    }
    
    // Calculate AITC Margin
    let aitcMargin = '';
    if (winner === 'AITC') {
      // If AITC is winner, margin is difference between AITC and second highest
      const sortedParties = Object.entries(parties)
        .filter(([name]) => name !== 'AITC')
        .sort((a, b) => b[1] - a[1]);
      if (sortedParties.length > 0) {
        const secondHighest = sortedParties[0][1];
        const margin = aitc - secondHighest;
        if (totalPartyVotes > 0) {
          aitcMargin = ((margin / totalPartyVotes) * 100).toFixed(2);
        } else {
          aitcMargin = '0.00';
        }
      } else {
        aitcMargin = '0.00';
      }
    } else if (winner && winner !== 'AITC') {
      // If another party is winner, margin is negative (AITC is behind)
      const margin = aitc - winnerVotes;
      if (totalPartyVotes > 0) {
        const marginPct = ((margin / totalPartyVotes) * 100).toFixed(2);
        aitcMargin = marginPct.startsWith('-') ? marginPct : `-${marginPct}`;
      } else {
        aitcMargin = '0.00';
      }
    } else {
      aitcMargin = '0.00';
    }
    
    allACList.push({
      ac_name: acName,
      district_name: districtName,
      samples: samples,
      parties: partiesPercent,
      winner: winner || '',
      aitc_margin: aitcMargin
    });
  }
  
  // ACs are already in order from hardcoded list (1-294), no need to sort
  // Extract only the ACs for this page (30 ACs per page)
  const acList = allACList.slice(startIndex, endIndex);
  
  logger.info(`Page ${pageNumber}: Processed ${acList.length} ACs (from ${allACList.length} total ACs, showing indices ${startIndex} to ${Math.min(endIndex - 1, allACList.length - 1)})`);
  
  result.acs = acList;
  logger.info(`Page ${pageNumber} data processed successfully. Found ${acList.length} ACs for this page.`);
  
  if (acList.length > 0) {
    logger.info(`First AC entry for page ${pageNumber}:`, JSON.stringify(acList[0]));
  }
  
  return result;
}

/**
 * Process data for pages 127-136 (MLA Rating: AC Level)
 * Uses hardcoded list of 294 AC names
 * Each page shows 30 ACs (page 127: ACs 1-30, page 128: ACs 31-60, etc.)
 */
async function processDataForPage127(rawData: Record<string, any[]>, pageNumber: number): Promise<Record<string, any>> {
  const result: Record<string, any> = {};
  
  logger.info(`Processing page ${pageNumber} data (MLA Rating: AC Level)...`);
  
  // Calculate AC range for this page
  const acsPerPage = 30;
  const startIndex = (pageNumber - 127) * acsPerPage;
  const endIndex = startIndex + acsPerPage;
  
  logger.info(`Page ${pageNumber}: Showing ACs ${startIndex + 1} to ${endIndex} (indices ${startIndex} to ${endIndex - 1})`);
  
  // Load hardcoded AC names list (294 ACs)
  const acListPath = path.join(process.cwd(), 'report_html_pages/ac_list_hardcoded.json');
  let hardcodedACNames: string[] = [];
  
  try {
    const acListContent = await fs.readFile(acListPath, 'utf-8');
    hardcodedACNames = JSON.parse(acListContent);
    logger.info(`Loaded ${hardcodedACNames.length} hardcoded AC names`);
  } catch (error) {
    logger.error(`Failed to load hardcoded AC names from ${acListPath}:`, error);
    result.acs = [];
    return result;
  }
  
  if (hardcodedACNames.length === 0) {
    logger.warn('No hardcoded AC names found');
    result.acs = [];
    return result;
  }
  
  // Load MLA-party mapping
  const mlaPartyMappingPath = path.join(process.cwd(), 'report_html_pages/mla_party_mapping.json');
  let mlaPartyMapping: Record<string, { mla_name: string; party: string }> = {};
  
  try {
    const mappingContent = await fs.readFile(mlaPartyMappingPath, 'utf-8');
    mlaPartyMapping = JSON.parse(mappingContent);
    logger.info(`Loaded ${Object.keys(mlaPartyMapping).length} MLA-party mappings`);
  } catch (error) {
    logger.warn(`Failed to load MLA-party mapping from ${mlaPartyMappingPath}:`, error);
    // Continue without mapping - will use database MLA names only
  }
  
  // Get data from database
  const acSamples = rawData['ac_wise_samples'] || [];
  const acMLA = rawData['ac_wise_mla'] || [];
  const acTotallySatisfied = rawData['ac_wise_totally_satisfied'] || [];
  const acPartiallySatisfied = rawData['ac_wise_partially_satisfied'] || [];
  const acNeutral = rawData['ac_wise_neutral'] || [];
  const acPartiallyUnsatisfied = rawData['ac_wise_partially_unsatisfied'] || [];
  const acTotallyUnsatisfied = rawData['ac_wise_totally_unsatisfied'] || [];
  
  logger.info(`Page ${pageNumber} raw data counts: samples=${acSamples.length}, mla=${acMLA.length}, totally_satisfied=${acTotallySatisfied.length}, partially_satisfied=${acPartiallySatisfied.length}, neutral=${acNeutral.length}, partially_unsatisfied=${acPartiallyUnsatisfied.length}, totally_unsatisfied=${acTotallyUnsatisfied.length}`);
  
  // Helper function to normalize AC name for matching
  const normalizeACName = (name: string): string => {
    return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  };
  
  // Helper function to get count for a specific AC name
  const getCount = (data: any[], acName: string): number => {
    const normalizedName = normalizeACName(acName);
    const row = data.find(r => normalizeACName(r.ac_name || '') === normalizedName);
    if (row) {
      const count = parseFloat(String(row.total_count || 0));
      return isNaN(count) ? 0 : count;
    }
    return 0;
  };
  
  // Helper function to get MLA name and party for a specific AC name
  const getMLANameAndParty = (acName: string): { mla_name: string; party: string } => {
    const normalizedName = normalizeACName(acName);
    
    // First try to get from database
    const dbRow = acMLA.find(r => normalizeACName(r.ac_name || '') === normalizedName);
    const dbMLAName = dbRow ? String(dbRow.mla_name || '').trim() : '';
    
    // Then try to get from mapping file (this has both MLA name and party)
    const mappingEntry = mlaPartyMapping[normalizedName];
    
    return {
      mla_name: mappingEntry?.mla_name || dbMLAName || '',
      party: mappingEntry?.party || ''
    };
  };
  
  // Process each AC from hardcoded list (294 ACs total)
  const allACList: any[] = [];
  
  for (let i = 0; i < hardcodedACNames.length; i++) {
    const acName = hardcodedACNames[i];
    if (!acName) continue;
    
    // Get MLA name and party (from mapping file or database)
    const { mla_name: mlaName, party } = getMLANameAndParty(acName);
    
    // Get data for this AC (will be 0 if no data exists)
    const samples = getCount(acSamples, acName);
    const totallySatisfied = getCount(acTotallySatisfied, acName);
    const partiallySatisfied = getCount(acPartiallySatisfied, acName);
    const neutral = getCount(acNeutral, acName);
    const partiallyUnsatisfied = getCount(acPartiallyUnsatisfied, acName);
    const totallyUnsatisfied = getCount(acTotallyUnsatisfied, acName);
    
    // Calculate percentages
    const totalRatings = totallySatisfied + partiallySatisfied + neutral + partiallyUnsatisfied + totallyUnsatisfied;
    
    const ratings: Record<string, string> = {};
    if (totalRatings > 0) {
      ratings['totally_satisfied'] = ((totallySatisfied / totalRatings) * 100).toFixed(2);
      ratings['partially_satisfied'] = ((partiallySatisfied / totalRatings) * 100).toFixed(2);
      ratings['neutral'] = ((neutral / totalRatings) * 100).toFixed(2);
      ratings['partially_unsatisfied'] = ((partiallyUnsatisfied / totalRatings) * 100).toFixed(2);
      ratings['totally_unsatisfied'] = ((totallyUnsatisfied / totalRatings) * 100).toFixed(2);
    } else {
      ratings['totally_satisfied'] = '0.00';
      ratings['partially_satisfied'] = '0.00';
      ratings['neutral'] = '0.00';
      ratings['partially_unsatisfied'] = '0.00';
      ratings['totally_unsatisfied'] = '0.00';
    }
    
    allACList.push({
      ac_name: acName,
      mla_name: mlaName,
      party: party,
      samples: samples,
      ratings: ratings
    });
  }
  
  // ACs are already in order from hardcoded list (1-294), no need to sort
  // Extract only the ACs for this page (30 ACs per page)
  const acList = allACList.slice(startIndex, endIndex);
  
  logger.info(`Page ${pageNumber}: Processed ${acList.length} ACs (from ${allACList.length} total ACs, showing indices ${startIndex} to ${Math.min(endIndex - 1, allACList.length - 1)})`);
  
  result.acs = acList;
  logger.info(`Page ${pageNumber} data processed successfully. Found ${acList.length} ACs for this page.`);
  
  if (acList.length > 0) {
    logger.info(`First AC entry for page ${pageNumber}:`, JSON.stringify(acList[0]));
  }
  
  return result;
}

/**
 * Process data for pages 140-149 (MLA Voting Preference: AC Level)
 * Uses hardcoded list of 294 AC names
 * Each page shows 30 ACs (page 140: ACs 1-30, page 141: ACs 31-60, etc.)
 * Yes = q16_b IN (1, 2) - Fully satisfied + Somewhat satisfied
 * No = q16_b IN (4, 5) - Somewhat dissatisfied + Fully dissatisfied
 */
async function processDataForPage140(rawData: Record<string, any[]>, pageNumber: number): Promise<Record<string, any>> {
  const result: Record<string, any> = {};
  
  logger.info(`Processing page ${pageNumber} data (MLA Voting Preference: AC Level)...`);
  
  // Calculate AC range for this page
  const acsPerPage = 30;
  const startIndex = (pageNumber - 140) * acsPerPage;
  const endIndex = startIndex + acsPerPage;
  
  logger.info(`Page ${pageNumber}: Showing ACs ${startIndex + 1} to ${endIndex} (indices ${startIndex} to ${endIndex - 1})`);
  
  // Load hardcoded AC names list (294 ACs)
  const acListPath = path.join(process.cwd(), 'report_html_pages/ac_list_hardcoded.json');
  let hardcodedACNames: string[] = [];
  
  try {
    const acListContent = await fs.readFile(acListPath, 'utf-8');
    hardcodedACNames = JSON.parse(acListContent);
    logger.info(`Loaded ${hardcodedACNames.length} hardcoded AC names`);
  } catch (error) {
    logger.error(`Failed to load hardcoded AC names from ${acListPath}:`, error);
    result.acs = [];
    return result;
  }
  
  if (hardcodedACNames.length === 0) {
    logger.warn('No hardcoded AC names found');
    result.acs = [];
    return result;
  }
  
  // Load MLA-party mapping
  const mlaPartyMappingPath = path.join(process.cwd(), 'report_html_pages/mla_party_mapping.json');
  let mlaPartyMapping: Record<string, { mla_name: string; party: string }> = {};
  
  try {
    const mappingContent = await fs.readFile(mlaPartyMappingPath, 'utf-8');
    mlaPartyMapping = JSON.parse(mappingContent);
    logger.info(`Loaded ${Object.keys(mlaPartyMapping).length} MLA-party mappings`);
  } catch (error) {
    logger.warn(`Failed to load MLA-party mapping from ${mlaPartyMappingPath}:`, error);
    // Continue without mapping - will use database MLA names only
  }
  
  // Get data from database
  const acSamples = rawData['ac_wise_samples'] || [];
  const acMLA = rawData['ac_wise_mla'] || [];
  const acYes = rawData['ac_wise_yes'] || [];
  const acNo = rawData['ac_wise_no'] || [];
  
  logger.info(`Page ${pageNumber} raw data counts: samples=${acSamples.length}, mla=${acMLA.length}, yes=${acYes.length}, no=${acNo.length}`);
  
  // Helper function to normalize AC name for matching
  const normalizeACName = (name: string): string => {
    return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  };
  
  // Helper function to get count for a specific AC name
  const getCount = (data: any[], acName: string): number => {
    const normalizedName = normalizeACName(acName);
    const row = data.find(r => normalizeACName(r.ac_name || '') === normalizedName);
    if (row) {
      const count = parseFloat(String(row.total_count || 0));
      return isNaN(count) ? 0 : count;
    }
    return 0;
  };
  
  // Helper function to get MLA name and party for a specific AC name
  const getMLANameAndParty = (acName: string): { mla_name: string; party: string } => {
    const normalizedName = normalizeACName(acName);
    
    // First try to get from database
    const dbRow = acMLA.find(r => normalizeACName(r.ac_name || '') === normalizedName);
    const dbMLAName = dbRow ? String(dbRow.mla_name || '').trim() : '';
    
    // Then try to get from mapping file (this has both MLA name and party)
    const mappingEntry = mlaPartyMapping[normalizedName];
    
    return {
      mla_name: mappingEntry?.mla_name || dbMLAName || '',
      party: mappingEntry?.party || ''
    };
  };
  
  // Process each AC from hardcoded list (294 ACs total)
  const allACList: any[] = [];
  
  for (let i = 0; i < hardcodedACNames.length; i++) {
    const acName = hardcodedACNames[i];
    if (!acName) continue;
    
    // Get MLA name and party (from mapping file or database)
    const { mla_name: mlaName, party } = getMLANameAndParty(acName);
    
    // Get data for this AC (will be 0 if no data exists)
    const samples = getCount(acSamples, acName);
    const yes = getCount(acYes, acName);
    const no = getCount(acNo, acName);
    
    allACList.push({
      ac_name: acName,
      mla_name: mlaName,
      party: party,
      samples: samples,
      yes: yes,
      no: no
    });
  }
  
  // ACs are already in order from hardcoded list (1-294), no need to sort
  // Extract only the ACs for this page (30 ACs per page)
  const acList = allACList.slice(startIndex, endIndex);
  
  logger.info(`Page ${pageNumber}: Processed ${acList.length} ACs (from ${allACList.length} total ACs, showing indices ${startIndex} to ${Math.min(endIndex - 1, allACList.length - 1)})`);
  
  result.acs = acList;
  logger.info(`Page ${pageNumber} data processed successfully. Found ${acList.length} ACs for this page.`);
  
  if (acList.length > 0) {
    logger.info(`First AC entry for page ${pageNumber}:`, JSON.stringify(acList[0]));
  }
  
  return result;
}

/**
 * Process data and calculate percentages based on page number
 */
function processDataForPage(rawData: Record<string, any[]>, pageNumber: number): Record<string, any> {
  const processedData: Record<string, any> = {};
  
  logger.info(`Processing data for page ${pageNumber}. Raw data keys: ${Object.keys(rawData).join(', ')}`);
  
  // Create maps for each metric
  for (const [metric, data] of Object.entries(rawData)) {
    const partyMap: Record<string, number> = {};
    let totalCount = 0;
    
    logger.debug(`Processing metric: ${metric}, rows: ${data.length}`);
    
    for (const row of data as any[]) {
      const partyCode = String(row.party_code);
      const partyName = partyCodeToName[partyCode];
      
      if (partyName) {
        // Convert total_count to number (handles string "122.00" -> 122.00)
        const count = parseFloat(String(row.total_count)) || 0;
        partyMap[partyCode] = count;
        totalCount += count;
        logger.debug(`  ${partyName} (code ${partyCode}): count=${count}, total_count=${totalCount}`);
      } else {
        logger.warn(`  Unknown party code: ${partyCode}`);
      }
    }
    
    processedData[metric] = { partyMap, totalCount };
    logger.info(`Metric ${metric}: totalCount=${totalCount}, parties=${Object.keys(partyMap).length}`);
  }
  
  // Calculate percentages for each party
  const finalData: Record<string, any> = {};
  
  for (const partyName of partyOrder) {
    const partyCode = Object.keys(partyCodeToName).find(key => partyCodeToName[key] === partyName);
    if (!partyCode) continue;
    
    // Initialize base fields
    finalData[partyName] = {
      name: partyName,
      raw_vote_share: '0.00',
      overall_without_gender: '0.00',
      overall_with_gender: '0.00',
      ae2021_vote_share: '0.00',
      ge2024_vote_share: '0.00'
    };
    
    // Initialize page-specific fields
    if (pageNumber === 4) {
      finalData[partyName]['3dma_without_gender'] = '0.00';
      finalData[partyName]['3dma_with_gender'] = '0.00';
      finalData[partyName]['7dma_without_gender'] = '0.00';
      finalData[partyName]['7dma_with_gender'] = '0.00';
    } else if (pageNumber === 5) {
      finalData[partyName]['15dma_without_gender'] = '0.00';
      finalData[partyName]['15dma_with_gender'] = '0.00';
      finalData[partyName]['30dma_without_gender'] = '0.00';
      finalData[partyName]['30dma_with_gender'] = '0.00';
    } else if (pageNumber === 6) {
      finalData[partyName]['45dma_without_gender'] = '0.00';
      finalData[partyName]['45dma_with_gender'] = '0.00';
      finalData[partyName]['90dma_without_gender'] = '0.00';
      finalData[partyName]['90dma_with_gender'] = '0.00';
    }
    
    // Raw Vote Share
    if (processedData.rawVoteShare?.partyMap[partyCode] && processedData.rawVoteShare.totalCount > 0) {
      const count = processedData.rawVoteShare.partyMap[partyCode];
      const total = processedData.rawVoteShare.totalCount;
      finalData[partyName].raw_vote_share = calculatePercentage(count, total);
      logger.debug(`  ${partyName} raw_vote_share: ${count}/${total} = ${finalData[partyName].raw_vote_share}%`);
    } else {
      logger.warn(`  ${partyName} raw_vote_share: No data found (partyCode: ${partyCode}, partyMap: ${JSON.stringify(processedData.rawVoteShare?.partyMap)}, totalCount: ${processedData.rawVoteShare?.totalCount})`);
    }
    
    // Overall Without Gender
    if (processedData.normalizedOverallWithoutGender?.partyMap[partyCode] && processedData.normalizedOverallWithoutGender.totalCount > 0) {
      const count = processedData.normalizedOverallWithoutGender.partyMap[partyCode];
      const total = processedData.normalizedOverallWithoutGender.totalCount;
      finalData[partyName].overall_without_gender = calculatePercentage(count, total);
    }
    
    // Overall With Gender
    if (processedData.normalizedOverallWithGender?.partyMap[partyCode] && processedData.normalizedOverallWithGender.totalCount > 0) {
      const count = processedData.normalizedOverallWithGender.partyMap[partyCode];
      const total = processedData.normalizedOverallWithGender.totalCount;
      finalData[partyName].overall_with_gender = calculatePercentage(count, total);
    }
    
    // Page-specific metrics
    if (pageNumber === 4) {
      // 3DMA Without Gender
      if (processedData.normalized3DMAWithoutGender?.partyMap[partyCode] && processedData.normalized3DMAWithoutGender.totalCount > 0) {
        const count = processedData.normalized3DMAWithoutGender.partyMap[partyCode];
        const total = processedData.normalized3DMAWithoutGender.totalCount;
        finalData[partyName]['3dma_without_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['3dma_without_gender'] = '0.00';
      }
      
      // 3DMA With Gender
      if (processedData.normalized3DMAWithGender?.partyMap[partyCode] && processedData.normalized3DMAWithGender.totalCount > 0) {
        const count = processedData.normalized3DMAWithGender.partyMap[partyCode];
        const total = processedData.normalized3DMAWithGender.totalCount;
        finalData[partyName]['3dma_with_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['3dma_with_gender'] = '0.00';
      }
      
      // 7DMA Without Gender
      if (processedData.normalized7DMAWithoutGender?.partyMap[partyCode] && processedData.normalized7DMAWithoutGender.totalCount > 0) {
        const count = processedData.normalized7DMAWithoutGender.partyMap[partyCode];
        const total = processedData.normalized7DMAWithoutGender.totalCount;
        finalData[partyName]['7dma_without_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['7dma_without_gender'] = '0.00';
      }
      
      // 7DMA With Gender
      if (processedData.normalized7DMAWithGender?.partyMap[partyCode] && processedData.normalized7DMAWithGender.totalCount > 0) {
        const count = processedData.normalized7DMAWithGender.partyMap[partyCode];
        const total = processedData.normalized7DMAWithGender.totalCount;
        finalData[partyName]['7dma_with_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['7dma_with_gender'] = '0.00';
      }
    } else if (pageNumber === 5) {
      // 15DMA Without Gender
      if (processedData.normalized15DMAWithoutGender?.partyMap[partyCode] && processedData.normalized15DMAWithoutGender.totalCount > 0) {
        const count = processedData.normalized15DMAWithoutGender.partyMap[partyCode];
        const total = processedData.normalized15DMAWithoutGender.totalCount;
        finalData[partyName]['15dma_without_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['15dma_without_gender'] = '0.00';
      }
      
      // 15DMA With Gender
      if (processedData.normalized15DMAWithGender?.partyMap[partyCode] && processedData.normalized15DMAWithGender.totalCount > 0) {
        const count = processedData.normalized15DMAWithGender.partyMap[partyCode];
        const total = processedData.normalized15DMAWithGender.totalCount;
        finalData[partyName]['15dma_with_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['15dma_with_gender'] = '0.00';
      }
      
      // 30DMA Without Gender
      if (processedData.normalized30DMAWithoutGender?.partyMap[partyCode] && processedData.normalized30DMAWithoutGender.totalCount > 0) {
        const count = processedData.normalized30DMAWithoutGender.partyMap[partyCode];
        const total = processedData.normalized30DMAWithoutGender.totalCount;
        finalData[partyName]['30dma_without_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['30dma_without_gender'] = '0.00';
      }
      
      // 30DMA With Gender
      if (processedData.normalized30DMAWithGender?.partyMap[partyCode] && processedData.normalized30DMAWithGender.totalCount > 0) {
        const count = processedData.normalized30DMAWithGender.partyMap[partyCode];
        const total = processedData.normalized30DMAWithGender.totalCount;
        finalData[partyName]['30dma_with_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['30dma_with_gender'] = '0.00';
      }
    } else if (pageNumber === 6) {
      // 45DMA Without Gender
      if (processedData.normalized45DMAWithoutGender?.partyMap[partyCode] && processedData.normalized45DMAWithoutGender.totalCount > 0) {
        const count = processedData.normalized45DMAWithoutGender.partyMap[partyCode];
        const total = processedData.normalized45DMAWithoutGender.totalCount;
        finalData[partyName]['45dma_without_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['45dma_without_gender'] = '0.00';
      }
      
      // 45DMA With Gender
      if (processedData.normalized45DMAWithGender?.partyMap[partyCode] && processedData.normalized45DMAWithGender.totalCount > 0) {
        const count = processedData.normalized45DMAWithGender.partyMap[partyCode];
        const total = processedData.normalized45DMAWithGender.totalCount;
        finalData[partyName]['45dma_with_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['45dma_with_gender'] = '0.00';
      }
      
      // 90DMA Without Gender
      if (processedData.normalized90DMAWithoutGender?.partyMap[partyCode] && processedData.normalized90DMAWithoutGender.totalCount > 0) {
        const count = processedData.normalized90DMAWithoutGender.partyMap[partyCode];
        const total = processedData.normalized90DMAWithoutGender.totalCount;
        finalData[partyName]['90dma_without_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['90dma_without_gender'] = '0.00';
      }
      
      // 90DMA With Gender
      if (processedData.normalized90DMAWithGender?.partyMap[partyCode] && processedData.normalized90DMAWithGender.totalCount > 0) {
        const count = processedData.normalized90DMAWithGender.partyMap[partyCode];
        const total = processedData.normalized90DMAWithGender.totalCount;
        finalData[partyName]['90dma_with_gender'] = calculatePercentage(count, total);
      } else {
        finalData[partyName]['90dma_with_gender'] = '0.00';
      }
    }
  }
  
  return finalData;
}

/**
 * Fetch page data from database - reads queries from JSON config
 */
async function fetchPageData(pageNumber: number): Promise<any> {
  try {
    // Read JSON config file - use process.cwd() which is more reliable
    const jsonPath = path.join(process.cwd(), 'report_html_pages', `page_${String(pageNumber).padStart(3, '0')}.json`);
    
    logger.info(`Reading JSON config for page ${pageNumber} from: ${jsonPath}`);
    
    let jsonContent: string;
    try {
      jsonContent = await fs.readFile(jsonPath, 'utf8');
      logger.info(`JSON file read successfully for page ${pageNumber}`);
    } catch (error: any) {
      logger.error(`JSON file not found for page ${pageNumber}:`, jsonPath);
      logger.error(`Error:`, error.message);
      logger.error(`Current working directory: ${process.cwd()}`);
      // Fallback to generated queries
      return fetchPageDataGenerated(pageNumber);
    }
    
    const config = JSON.parse(jsonContent);
    logger.info(`JSON config parsed for page ${pageNumber}`);
    
    // Get queries from JSON config
    let queries: Record<string, string> = {};
    
    if (config.metadata?.databaseQuery?.queries) {
      // Use queries from JSON
      const jsonQueries = config.metadata.databaseQuery.queries;
      logger.info(`Found ${Object.keys(jsonQueries).length} queries in JSON for page ${pageNumber}`);
      for (const [key, value] of Object.entries(jsonQueries)) {
        if (typeof value === 'string' && value.trim().length > 0 && !value.includes('Generated dynamically')) {
          queries[key] = value;
        }
      }
      logger.info(`Added ${Object.keys(queries).length} valid queries for page ${pageNumber}`);
    } else {
      logger.warn(`No queries found in config.metadata.databaseQuery.queries for page ${pageNumber}`);
    }
    
    // If no queries found in JSON, use generated queries as fallback (except for page 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53, 102-111, and 127-136)
    if (Object.keys(queries).length === 0) {
      if (pageNumber === 12 || pageNumber === 13 || pageNumber === 14 || pageNumber === 15 || pageNumber === 32 || pageNumber === 33 || pageNumber === 35 || pageNumber === 38 || pageNumber === 40 || pageNumber === 42 || pageNumber === 44 || pageNumber === 51 || pageNumber === 52 || pageNumber === 53 || (pageNumber >= 102 && pageNumber <= 111) || (pageNumber >= 127 && pageNumber <= 136) || (pageNumber >= 140 && pageNumber <= 149)) {
        logger.error(`No queries found in JSON for page ${pageNumber}. Page ${pageNumber} requires JSON configuration.`);
        return { error: `No queries found in JSON configuration for page ${pageNumber}` };
      }
      logger.warn(`No valid queries found in JSON for page ${pageNumber}, using generated queries`);
      queries = generateQueriesForPage(pageNumber);
    }
    
    const rawData: Record<string, any[]> = {};
    
    // Execute all queries
    logger.info(`Executing ${Object.keys(queries).length} queries for page ${pageNumber}`);
    
    for (const [key, query] of Object.entries(queries)) {
      try {
        logger.debug(`Executing query: ${key}`);
        logger.debug(`Query SQL: ${query.substring(0, 200)}...`);
        
        // Use non-prepared query for complex queries with CASE and INTERVAL
        const results = await executeAnalyticsQueryNonPrepared(query);
        rawData[key] = results;
        
        logger.info(`Query ${key} executed successfully: ${results.length} rows returned`);
        
        // Log first few results for debugging
        if (results.length > 0) {
          logger.debug(`Sample result from ${key}:`, JSON.stringify(results[0]));
        }
      } catch (error: any) {
        logger.error(`Error executing query ${key}:`, error);
        logger.error(`Query was: ${query.substring(0, 200)}...`);
        rawData[key] = [];
      }
    }
    
    logger.info(`All queries executed. Raw data keys: ${Object.keys(rawData).join(', ')}`);
    
    // Process data
    logger.info('Processing data and calculating percentages...');
    logger.info(`Raw data keys for page ${pageNumber}:`, Object.keys(rawData).join(', '));
    
    let finalData: any;
    if (pageNumber === 12) {
      logger.info('Calling processDataForPage12 for page 12');
      finalData = processDataForPage12(rawData);
      logger.info(`processDataForPage12 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 13) {
      logger.info('Calling processDataForPage13 for page 13');
      finalData = processDataForPage13(rawData);
      logger.info(`processDataForPage13 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 14) {
      logger.info('Calling processDataForPage14 for page 14');
      finalData = processDataForPage14(rawData);
      logger.info(`processDataForPage14 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 15) {
      logger.info('Calling processDataForPage15 for page 15');
      finalData = processDataForPage15(rawData);
      logger.info(`processDataForPage15 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 32) {
      logger.info('Calling processDataForPage32 for page 32');
      finalData = processDataForPage32(rawData);
      logger.info(`processDataForPage32 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 33) {
      logger.info('Calling processDataForPage33 for page 33');
      finalData = processDataForPage33(rawData);
      logger.info(`processDataForPage33 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 35) {
      logger.info('Calling processDataForPage35 for page 35');
      finalData = processDataForPage35(rawData);
      logger.info(`processDataForPage35 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 38) {
      logger.info('Calling processDataForPage38 for page 38');
      finalData = processDataForPage38(rawData);
      logger.info(`processDataForPage38 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 40) {
      logger.info('Calling processDataForPage40 for page 40');
      finalData = processDataForPage40(rawData);
      logger.info(`processDataForPage40 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 42) {
      logger.info('Calling processDataForPage42 for page 42');
      finalData = processDataForPage42(rawData);
      logger.info(`processDataForPage42 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 44) {
      logger.info('Calling processDataForPage44 for page 44');
      finalData = processDataForPage44(rawData);
      logger.info(`processDataForPage44 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber === 51 || pageNumber === 52 || pageNumber === 53) {
      logger.info(`Calling processDataForPage51 for page ${pageNumber}`);
      finalData = processDataForPage51(rawData);
      logger.info(`processDataForPage51 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber >= 102 && pageNumber <= 111) {
      logger.info(`Calling processDataForPage102 for page ${pageNumber}`);
      finalData = await processDataForPage102(rawData, pageNumber);
      logger.info(`processDataForPage102 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber >= 127 && pageNumber <= 136) {
      logger.info(`Calling processDataForPage127 for page ${pageNumber}`);
      finalData = await processDataForPage127(rawData, pageNumber);
      logger.info(`processDataForPage127 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else if (pageNumber >= 140 && pageNumber <= 149) {
      logger.info(`Calling processDataForPage140 for page ${pageNumber}`);
      finalData = await processDataForPage140(rawData, pageNumber);
      logger.info(`processDataForPage140 returned keys:`, Object.keys(finalData || {}).join(', '));
    } else {
      logger.info(`Calling processDataForPage for page ${pageNumber}`);
      finalData = processDataForPage(rawData, pageNumber);
    }
    
    logger.info(`Processed data for page ${pageNumber}`);
    
    // Log sample processed data
    if ((pageNumber === 12 || pageNumber === 13 || pageNumber === 14 || pageNumber === 15 || pageNumber === 32 || pageNumber === 33 || pageNumber === 35 || pageNumber === 38 || pageNumber === 40 || pageNumber === 42 || pageNumber === 44 || pageNumber === 51 || pageNumber === 52 || pageNumber === 53 || (pageNumber >= 102 && pageNumber <= 111) || (pageNumber >= 127 && pageNumber <= 136) || (pageNumber >= 140 && pageNumber <= 149)) && finalData) {
      logger.info(`Page ${pageNumber} data keys:`, Object.keys(finalData).join(', '));
      logger.debug(`Sample processed data for page ${pageNumber} (first key):`, Object.keys(finalData)[0]);
      if (Object.keys(finalData).length > 0) {
        const firstKey = Object.keys(finalData)[0];
        logger.debug(`Sample data structure:`, JSON.stringify(finalData[firstKey]).substring(0, 200));
      }
    } else if (Object.keys(finalData).length > 0) {
      const firstParty = Object.keys(finalData)[0];
      logger.debug(`Sample processed data (${firstParty}):`, JSON.stringify(finalData[firstParty]));
    }
    
    return {
      success: true,
      data: finalData,
      partyOrder
    };
    
  } catch (error: any) {
    logger.error(`Error fetching page ${pageNumber} data:`, error);
    return { error: error.message };
  }
}

/**
 * Fallback: Fetch page data using generated queries
 */
async function fetchPageDataGenerated(pageNumber: number): Promise<any> {
  try {
    // For page 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53, 102-111, 127-136, and 140-149, we don't have generated queries - they should use JSON
    // But if we reach here, it means JSON file was not found
    if (pageNumber === 12 || pageNumber === 13 || pageNumber === 14 || pageNumber === 15 || pageNumber === 32 || pageNumber === 33 || pageNumber === 35 || pageNumber === 38 || pageNumber === 40 || pageNumber === 42 || pageNumber === 44 || pageNumber === 51 || pageNumber === 52 || pageNumber === 53 || (pageNumber >= 102 && pageNumber <= 111) || (pageNumber >= 127 && pageNumber <= 136) || (pageNumber >= 140 && pageNumber <= 149)) {
      logger.error(`Page ${pageNumber} requires JSON configuration. Generated queries not available.`);
      logger.error('This means the JSON file was not found at the expected paths.');
      // Try to find the file manually
      const fsSync = require('fs');
      const pathSync = require('path');
      const fileName = `page_${String(pageNumber).padStart(3, '0')}.json`;
      const testPath1 = pathSync.join(process.cwd(), 'report_html_pages', fileName);
      const testPath2 = pathSync.join(__dirname, '../../report_html_pages', fileName);
      logger.error(`Checking path 1: ${testPath1} - exists: ${fsSync.existsSync(testPath1)}`);
      logger.error(`Checking path 2: ${testPath2} - exists: ${fsSync.existsSync(testPath2)}`);
      return { error: `Page ${pageNumber} requires JSON configuration file. File not found at expected paths.` };
    }
    
    const queries = generateQueriesForPage(pageNumber);
    const rawData: Record<string, any[]> = {};
    
    for (const [key, query] of Object.entries(queries)) {
      try {
        // Use non-prepared query for complex queries
        const results = await executeAnalyticsQueryNonPrepared(query);
        rawData[key] = results;
      } catch (error: any) {
        logger.error(`Error executing query ${key}:`, error);
        rawData[key] = [];
      }
    }
    
    const finalData = processDataForPage(rawData, pageNumber);
    
    return {
      success: true,
      data: finalData,
      partyOrder
    };
  } catch (error: any) {
    logger.error(`Error in generated query fallback:`, error);
    return { error: error.message };
  }
}

/**
 * GET /api/report/page/:pageNumber/data
 * Fetch dynamic data for a report page (supports pages 4, 5, 6, 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53, 102-111, 127-136)
 */
router.get('/page/:pageNumber/data', async (req: Request, res: Response) => {
  try {
    // Add CORS headers explicitly for file:// protocol support
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    
    const pageNumber = parseInt(req.params.pageNumber);
    
    if (isNaN(pageNumber) || (![4, 5, 6, 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53].includes(pageNumber) && !(pageNumber >= 102 && pageNumber <= 111) && !(pageNumber >= 127 && pageNumber <= 136) && !(pageNumber >= 140 && pageNumber <= 149))) {
      return res.status(400).json({ 
        error: 'Invalid page number. Supported pages: 4, 5, 6, 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53, 102-111, 127-136, 140-149' 
      });
    }
    
    const result = await fetchPageData(pageNumber);
    
    if (result.error) {
      return res.status(500).json(result);
    }
    
    res.json(result);
  } catch (error: any) {
    logger.error('Error in report page data route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

