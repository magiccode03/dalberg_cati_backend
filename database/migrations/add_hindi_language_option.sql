-- Migration: Add 'hindi' to language_used enum in cati_survey_calling_interview table
-- Date: 2025-10-08
-- Description: Adds 'hindi' as a valid option for language_used column

USE wbtele_poll2024;

-- Modify the language_used column to include 'hindi'
ALTER TABLE cati_survey_calling_interview 
MODIFY COLUMN language_used ENUM('english', 'bengali', 'hindi') DEFAULT 'english';

SELECT 'Migration completed: Added hindi language option' AS Status;

