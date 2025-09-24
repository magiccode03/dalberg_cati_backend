---
description: Node.js API specification for demographic data endpoints
---

# Demographic Data API Specification


## Database Schema Analysis

### Key Tables
- **master_ac**: Assembly Constituency master data with demographic quotas
- **interview**: Survey response data with demographic information
- **master_ac_caste**: Caste-wise demographic data per AC

### Key Fields
- **master_ac**: ac_code, ac_name, male_min_sample, female_min_sample, age_*_min_sample, etc.
- **interview**: ac_code, gender, age, religion, social_category, caste, locality_type, status

## API Endpoints

### Base URL
```
GET /api/progress/demographic/{type}
```

### Endpoint Types
1. `/api/progress/demographic/genderwise`
2. `/api/progress/demographic/agewise`
3. `/api/progress/demographic/localitywise`
4. `/api/progress/demographic/religionwise`
5. `/api/progress/demographic/socialcategorywise`
6. `/api/progress/demographic/castewise`

# Correct Demographic API Implementation

## Database Schema Analysis

### master_ac table columns:
- `ac_code`, `ac_name` - Basic info
- `male_min_sample`, `female_min_sample` - Gender quotas
- `age_18_24_min_sample`, `age_25_34_min_sample`, `age_35_50_min_sample`, `age_50_above_min_sample` - Age quotas
- `urban_min_sample`, `rural_min_sample` - Locality quotas
- `hindu_min_sample`, `muslim_min_sample`, `christian_min_sample`, `religion_others_min_sample` - Religion quotas
- `sc_min_sample`, `st_min_sample`, `general_obc_min_sample` - Social category quotas
- `urban`, `rural` - Population percentages
- `hindu`, `muslim`, `christian`, `religion_others`, `religion_not_stated`, `sikh`, `buddhist`, `jain` - Religion percentages
- `sc`, `st`, `general_obc` - Social category percentages

### interview table columns:
- `ac_code`, `gender`, `age`, `locality_type`, `religion`, `social_category`, `caste`, `status`

## Correct SQL Queries

### 1. Gender Wise Query
```sql
SELECT 
  ma.ac_code,
  ma.ac_name,
  ma.male_min_sample,
  ma.female_min_sample,
  COUNT(CASE WHEN i.gender = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as male_covered,
  COUNT(CASE WHEN i.gender = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as female_covered,
  COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
FROM master_ac ma
LEFT JOIN interview i ON ma.ac_code = i.ac_code
WHERE ma.ac_code != 0
GROUP BY ma.ac_code, ma.ac_name, ma.male_min_sample, ma.female_min_sample
ORDER BY ma.ac_code
```

### 2. Age Wise Query
```sql
SELECT 
  ma.ac_code,
  ma.ac_name,
  ma.age_18_24_min_sample,
  ma.age_25_34_min_sample,
  ma.age_35_50_min_sample,
  ma.age_50_above_min_sample,
  COUNT(CASE WHEN i.age BETWEEN 18 AND 24 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_18_24_covered,
  COUNT(CASE WHEN i.age BETWEEN 25 AND 34 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_25_34_covered,
  COUNT(CASE WHEN i.age BETWEEN 35 AND 50 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_35_50_covered,
  COUNT(CASE WHEN i.age >= 51 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as age_50_above_covered,
  COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
FROM master_ac ma
LEFT JOIN interview i ON ma.ac_code = i.ac_code
WHERE ma.ac_code != 0
GROUP BY ma.ac_code, ma.ac_name, ma.age_18_24_min_sample, ma.age_25_34_min_sample, ma.age_35_50_min_sample, ma.age_50_above_min_sample
ORDER BY ma.ac_code
```

### 3. Locality Wise Query
```sql
SELECT 
  ma.ac_code,
  ma.ac_name,
  ma.urban,
  ma.rural,
  COUNT(CASE WHEN i.locality_type = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as urban_sample,
  COUNT(CASE WHEN i.locality_type = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as rural_sample,
  COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
FROM master_ac ma
LEFT JOIN interview i ON ma.ac_code = i.ac_code
WHERE ma.ac_code != 0
GROUP BY ma.ac_code, ma.ac_name, ma.urban, ma.rural
ORDER BY ma.ac_code
```

### 4. Religion Wise Query
```sql
SELECT 
  ma.ac_code,
  ma.ac_name,
  ma.hindu,
  ma.muslim,
  ma.christian,
  (ma.religion_others + ma.religion_not_stated + ma.sikh + ma.buddhist + ma.jain) as others,
  COUNT(CASE WHEN i.religion = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as hindu_sample,
  COUNT(CASE WHEN i.religion = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as muslim_sample,
  COUNT(CASE WHEN i.religion = 3 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as christian_sample,
  COUNT(CASE WHEN i.religion >= 4 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as others_sample,
  COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
FROM master_ac ma
LEFT JOIN interview i ON ma.ac_code = i.ac_code
WHERE ma.ac_code != 0
GROUP BY ma.ac_code, ma.ac_name, ma.hindu, ma.muslim, ma.christian, ma.religion_others, ma.religion_not_stated, ma.sikh, ma.buddhist, ma.jain
ORDER BY ma.ac_code
```

### 5. Social Category Wise Query
```sql
SELECT 
  ma.ac_code,
  ma.ac_name,
  ma.sc,
  ma.st,
  ma.general_obc,
  COUNT(CASE WHEN i.social_category BETWEEN 1 AND 1000 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sc_sample,
  COUNT(CASE WHEN i.social_category BETWEEN 1001 AND 1200 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as st_sample,
  COUNT(CASE WHEN i.social_category BETWEEN 2001 AND 2200 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as general_obc_sample,
  COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
FROM master_ac ma
LEFT JOIN interview i ON ma.ac_code = i.ac_code
WHERE ma.ac_code != 0
GROUP BY ma.ac_code, ma.ac_name, ma.sc, ma.st, ma.general_obc
ORDER BY ma.ac_code
```

### 6. Caste Wise Query
```sql
SELECT 
  ma.ac_code,
  ma.ac_name,
  mac.caste_name,
  mac.caste_code,
  mac.minsample,
  mac.rank,
  COUNT(CASE WHEN i.caste = mac.caste_code AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as caste_covered,
  COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
FROM master_ac ma
LEFT JOIN master_ac_caste mac ON ma.ac_code = mac.ac_code
LEFT JOIN interview i ON ma.ac_code = i.ac_code
WHERE ma.ac_code != 0
GROUP BY ma.ac_code, ma.ac_name, mac.caste_name, mac.caste_code, mac.minsample, mac.rank
ORDER BY ma.ac_code, mac.rank
```

## Correct JSON Response Structure

### 1. Gender Wise Response
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "total_male_quota": 1650,
      "total_female_quota": 1320,
      "total_male_covered": 1800,
      "total_female_covered": 1700,
      "total_male_balance": -150,
      "total_female_balance": -380
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "male": {
          "quota": 150,
          "covered": 231,
          "balance": -81
        },
        "female": {
          "quota": 120,
          "covered": 80,
          "balance": 40
        }
      }
    ]
  },
}
```

### 2. Age Wise Response
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "age_groups": {
        "18_24": { "quota": 400, "covered": 350, "balance": 50 },
        "25_34": { "quota": 600, "covered": 650, "balance": -50 },
        "35_50": { "quota": 800, "covered": 750, "balance": 50 },
        "50_above": { "quota": 500, "covered": 550, "balance": -50 }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "age_groups": {
          "18_24": { "quota": 50, "covered": 45, "balance": 5 },
          "25_34": { "quota": 80, "covered": 85, "balance": -5 },
          "35_50": { "quota": 100, "covered": 95, "balance": 5 },
          "50_above": { "quota": 70, "covered": 75, "balance": -5 }
        }
      }
    ]
  }
}
```

### 3. Locality Wise Response
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "locality_groups": {
        "urban": { "population": 45.2, "sample": 42.1, "difference": 3.1 },
        "rural": { "population": 54.8, "sample": 57.9, "difference": -3.1 }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "locality_groups": {
          "urban": { "population": 40.5, "sample": 38.2, "difference": 2.3 },
          "rural": { "population": 59.5, "sample": 61.8, "difference": -2.3 }
        }
      }
    ]
  }
}
```

### 4. Religion Wise Response
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "religion_groups": {
        "hindu": { "population": 82.5, "sample": 80.1, "difference": 2.4 },
        "muslim": { "population": 16.8, "sample": 18.2, "difference": -1.4 },
        "christian": { "population": 0.4, "sample": 0.5, "difference": -0.1 },
        "others": { "population": 0.3, "sample": 1.2, "difference": -0.9 }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "religion_groups": {
          "hindu": { "population": 85.2, "sample": 82.1, "difference": 3.1 },
          "muslim": { "population": 14.1, "sample": 16.8, "difference": -2.7 },
          "christian": { "population": 0.5, "sample": 0.6, "difference": -0.1 },
          "others": { "population": 0.2, "sample": 0.5, "difference": -0.3 }
        }
      }
    ]
  }
}
```

### 5. Social Category Wise Response
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "social_categories": {
        "sc": { "population": 16.2, "sample": 15.8, "difference": 0.4 },
        "st": { "population": 1.3, "sample": 1.5, "difference": -0.2 },
        "general_obc": { "population": 82.5, "sample": 82.7, "difference": -0.2 }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "social_categories": {
          "sc": { "population": 18.5, "sample": 17.2, "difference": 1.3 },
          "st": { "population": 0.8, "sample": 1.1, "difference": -0.3 },
          "general_obc": { "population": 80.7, "sample": 81.7, "difference": -1.0 }
        }
      }
    ]
  }
}
```

### 6. Caste Wise Response
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "total_castes": 45
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "castes": [
          {
            "caste_name": "Yadav",
            "caste_code": 101,
            "quota": 25,
            "covered": 28,
            "balance": -3,
            "rank": 1
          },
          {
            "caste_name": "Brahmin",
            "caste_code": 102,
            "quota": 15,
            "covered": 12,
            "balance": 3,
            "rank": 2
          }
        ]
      }
    ]
  }
}