-- =============================================================================
-- Add Missing Question Columns to cati_survey_calling_interview Table
-- =============================================================================
-- This migration adds columns that were being sent by the frontend but
-- didn't exist in the database schema
-- Date: 2025-10-06
-- Safe migration: Only adds columns if they don't already exist
-- =============================================================================

USE wbtele_poll2024;

-- Temporarily disable warnings
SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0;

-- Add missing columns using procedure to check existence
DELIMITER $$

DROP PROCEDURE IF EXISTS AddColumnIfNotExists$$

CREATE PROCEDURE AddColumnIfNotExists(
    IN tableName VARCHAR(128),
    IN columnName VARCHAR(128),
    IN columnDefinition VARCHAR(255)
)
BEGIN
    DECLARE columnExists INT;
    
    SELECT COUNT(*) INTO columnExists 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = tableName 
      AND COLUMN_NAME = columnName;
    
    IF columnExists = 0 THEN
        SET @sql = CONCAT('ALTER TABLE ', tableName, ' ADD COLUMN ', columnName, ' ', columnDefinition);
        PREPARE stmt FROM @sql;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
        SELECT CONCAT('Added column: ', columnName) AS Status;
    ELSE
        SELECT CONCAT('Column already exists: ', columnName) AS Status;
    END IF;
END$$

DELIMITER ;

-- Add missing q7 series columns
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q7_55', "INT NULL COMMENT 'Q7 option 55'");

-- Add missing q8 series columns
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q8_2', "INT NULL COMMENT 'Q8 option 2'");

-- Add missing q9 series columns
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_1', "INT NULL COMMENT 'Q9 option 1'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_2', "INT NULL COMMENT 'Q9 option 2'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_3', "INT NULL COMMENT 'Q9 option 3'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_4', "INT NULL COMMENT 'Q9 option 4'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_5', "INT NULL COMMENT 'Q9 option 5'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_6', "INT NULL COMMENT 'Q9 option 6'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_7', "INT NULL COMMENT 'Q9 option 7'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_8', "INT NULL COMMENT 'Q9 option 8'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_9', "INT NULL COMMENT 'Q9 option 9'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_10', "INT NULL COMMENT 'Q9 option 10'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_11', "INT NULL COMMENT 'Q9 option 11'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_12', "INT NULL COMMENT 'Q9 option 12'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_13', "INT NULL COMMENT 'Q9 option 13'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_44', "INT NULL COMMENT 'Q9 option 44 (Other)'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_99', "INT NULL COMMENT 'Q9 option 99 (None/NA)'");

-- Add missing q10 series columns
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_1', "INT NULL COMMENT 'Q10 option 1'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_2', "INT NULL COMMENT 'Q10 option 2'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_3', "INT NULL COMMENT 'Q10 option 3'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_4', "INT NULL COMMENT 'Q10 option 4'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_5', "INT NULL COMMENT 'Q10 option 5'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_6', "INT NULL COMMENT 'Q10 option 6'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_7', "INT NULL COMMENT 'Q10 option 7'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_8', "INT NULL COMMENT 'Q10 option 8'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_9', "INT NULL COMMENT 'Q10 option 9'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_10', "INT NULL COMMENT 'Q10 option 10'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_11', "INT NULL COMMENT 'Q10 option 11'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_12', "INT NULL COMMENT 'Q10 option 12'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_13', "INT NULL COMMENT 'Q10 option 13'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_14', "INT NULL COMMENT 'Q10 option 14'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_44', "INT NULL COMMENT 'Q10 option 44 (Other)'");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_99', "INT NULL COMMENT 'Q10 option 99 (None/NA)'");

-- Clean up
DROP PROCEDURE IF EXISTS AddColumnIfNotExists;

-- Restore settings
SET SQL_NOTES=@OLD_SQL_NOTES;

-- =============================================================================
-- Verification Query
-- =============================================================================
-- Run this to verify the columns were added successfully:
-- 
-- SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_COMMENT
-- FROM INFORMATION_SCHEMA.COLUMNS
-- WHERE TABLE_SCHEMA = 'wbtele_poll2024' 
--   AND TABLE_NAME = 'cati_survey_calling_interview'
--   AND COLUMN_NAME IN ('q7_55', 'q8_2', 'q9_1', 'q9_2', 'q9_3', 'q10_1', 'q10_2', 'q10_3', 'q10_4')
-- ORDER BY COLUMN_NAME;
-- =============================================================================

-- Display success message
SELECT 'Migration completed successfully! Missing columns added to cati_survey_calling_interview table.' as Status;

