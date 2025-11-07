-- Migration: Update qc_q9 column to VARCHAR(1000) in cati_survey_calling_interview table
-- Date: 2025-10-16
-- Description: Increase qc_q9 column size to accommodate longer text values

USE wbtele_poll2024;

-- Update qc_q9 column to VARCHAR(1000)
ALTER TABLE cati_survey_calling_interview 
MODIFY COLUMN qc_q9 VARCHAR(1000);

-- Verify the column change
DESCRIBE cati_survey_calling_interview;

-- Show the updated column definition
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    CHARACTER_MAXIMUM_LENGTH,
    IS_NULLABLE,
    COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'wbtele_poll2024' 
  AND TABLE_NAME = 'cati_survey_calling_interview' 
  AND COLUMN_NAME = 'qc_q9';
