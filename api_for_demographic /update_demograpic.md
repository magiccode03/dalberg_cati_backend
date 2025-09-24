### 3. Locality Wise ❌ (Needs Correction)
**View File Logic:** `$ac->urban_min_sample - $urban_achived` and `$ac->rural_min_sample - $rural_achived`
- Uses `urban_min_sample`, `rural_min_sample` columns (NOT population percentages)
- Balance = `quota - covered`

### 4. Religion Wise ❌ (Needs Correction)
**View File Logic:** Uses `$ac->religionwisediffrenceper()` method
- Uses `hindu`, `muslim`, `christian` population percentage columns
- Uses `religionwisesampleper()` method for sample percentages
- Difference = `population - sample_percentage`

### 5. Social Category Wise ❌ (Needs Correction)
**View File Logic:** Uses `$ac->socialcategorywisediffrenceper()` method
- Shows population percentages vs sample percentages
- Uses `sc`, `st`, `general_obc` population columns
- Difference = `population - sample_percentage`

### 6. Caste Wise ✅ (Already Correct)
**View File Logic:** `$castemodel->minsample - $caste_achived`
- Uses `minsample` from `master_ac_caste` table
- Balance = `quota - covered`

## Corrected SQL Queries

### 3. Locality Wise Query (CORRECTED)
```sql
SELECT 
  ma.ac_code,
  ma.ac_name,
  ma.urban_min_sample,
  ma.rural_min_sample,
  COUNT(CASE WHEN i.locality_type = 1 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as urban_covered,
  COUNT(CASE WHEN i.locality_type = 2 AND i.status IN (10,30,40,50,60,70,80) THEN 1 END) as rural_covered,
  COUNT(CASE WHEN i.status IN (10,30,40,50,60,70,80) THEN 1 END) as sample_achieved
FROM master_ac ma
LEFT JOIN interview i ON ma.ac_code = i.ac_code
WHERE ma.ac_code != 0
GROUP BY ma.ac_code, ma.ac_name, ma.urban_min_sample, ma.rural_min_sample
ORDER BY ma.ac_code
```

### 4. Religion Wise Query (CORRECTED)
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

### 5. Social Category Wise Query (CORRECTED)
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

## Corrected JSON Response Structure

### 3. Locality Wise Response (CORRECTED)
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "total_urban_quota": 1350,
      "total_rural_quota": 1350,
      "total_urban_covered": 1400,
      "total_rural_covered": 1300,
      "total_urban_balance": -50,
      "total_rural_balance": 50
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "urban": {
          "quota": 135,
          "covered": 140,
          "balance": -5    // quota - covered = 135 - 140 = -5
        },
        "rural": {
          "quota": 135,
          "covered": 130,
          "balance": 5     // quota - covered = 135 - 130 = 5
        }
      }
    ]
  }
}
```

### 4. Religion Wise Response (CORRECTED)
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "religion_groups": {
        "hindu": {
          "population": 83.6,
          "sample_percentage": 78.0,
          "difference": 5.6    // population - sample_percentage = 83.6 - 78.0 = 5.6
        },
        "muslim": {
          "population": 10.4,
          "sample_percentage": 1.0,
          "difference": 9.4    // population - sample_percentage = 10.4 - 1.0 = 9.4
        },
        "christian": {
          "population": 5.7,
          "sample_percentage": 0.8,
          "difference": 4.9    // population - sample_percentage = 5.7 - 0.8 = 4.9
        },
        "others": {
          "population": 0.3,
          "sample_percentage": 0.2,
          "difference": 0.1    // population - sample_percentage = 0.3 - 0.2 = 0.1
        }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "hindu": {
          "population": 77.40,
          "sample_percentage": 83.6,
          "difference": -6.6   // population - sample_percentage = 77.40 - 83.6 = -6.6
        },
        "muslim": {
          "population": 22.00,
          "sample_percentage": 0,
          "difference": 22.00  // population - sample_percentage = 22.00 - 0 = 22.00
        },
        "christian": {
          "population": 0.20,
          "sample_percentage": 0,
          "difference": 0.20   // population - sample_percentage = 0.20 - 0 = 0.20
        },
        "others": {
          "population": 0.40,
          "sample_percentage": 0,
          "difference": 0.40   // population - sample_percentage = 0.40 - 0 = 0.40
        }
      }
    ]
  }
}
```

### 5. Social Category Wise Response (CORRECTED)
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_sample_achieved": 3500,
      "social_categories": {
        "sc": {
          "population": 16.2,
          "sample_percentage": 15.8,
          "difference": 0.4    // population - sample_percentage = 16.2 - 15.8 = 0.4
        },
        "st": {
          "population": 1.3,
          "sample_percentage": 1.5,
          "difference": -0.2   // population - sample_percentage = 1.3 - 1.5 = -0.2
        },
        "general_obc": {
          "population": 82.5,
          "sample_percentage": 82.7,
          "difference": -0.2   // population - sample_percentage = 82.5 - 82.7 = -0.2
        }
      }
    },
    "constituencies": [
      {
        "ac_code": 1,
        "ac_name": "Valmiki Nagar",
        "sample_achieved": 311,
        "social_categories": {
          "sc": {
            "population": 18.5,
            "sample_percentage": 17.2,
            "difference": 1.3    // population - sample_percentage = 18.5 - 17.2 = 1.3
          },
          "st": {
            "population": 0.8,
            "sample_percentage": 1.1,
            "difference": -0.3   // population - sample_percentage = 0.8 - 1.1 = -0.3
          },
          "general_obc": {
            "population": 80.7,
            "sample_percentage": 81.7,
            "difference": -1.0   // population - sample_percentage = 80.7 - 81.7 = -1.0
          }
        }
      }
    ]
  }
}