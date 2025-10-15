-- Add three new columns to cati_survey_calling_interview table
-- Database: wbtele_poll2024

USE wbtele_poll2024;

-- Add qc_rejection_level column
ALTER TABLE cati_survey_calling_interview
ADD COLUMN IF NOT EXISTS qc_rejection_level INT DEFAULT NULL COMMENT 'QC rejection level';

-- Add resp_caste_jati column
ALTER TABLE cati_survey_calling_interview
ADD COLUMN IF NOT EXISTS resp_caste_jati INT DEFAULT NULL COMMENT 'Respondent caste jati';

-- Add resp_caste_jati_oth column
ALTER TABLE cati_survey_calling_interview
ADD COLUMN IF NOT EXISTS resp_caste_jati_oth VARCHAR(255) DEFAULT NULL COMMENT 'Respondent caste jati other';

-- Add qc_q9 column
ALTER TABLE cati_survey_calling_interview
ADD COLUMN IF NOT EXISTS qc_q9 INT DEFAULT NULL COMMENT 'QC question 9';

-- Verify the columns were added
DESCRIBE cati_survey_calling_interview;

