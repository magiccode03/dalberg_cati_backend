-- Migration: Add additional question columns to cati_survey_calling_interview table
-- Date: 2025-10-08
-- Description: Adds q16_a, q16_b, q17, q17_oth, q19, q19_oth and other missing columns

USE wbtele_poll2024;

-- Create stored procedure for safe column addition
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

-- Add q16_a, q16_b
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q16_a', "INT NULL COMMENT 'Q16 part A' AFTER q15_other");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q16_b', "INT NULL COMMENT 'Q16 part B' AFTER q16_a");

-- Add q17 and q17_oth
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q17', "INT NULL COMMENT 'Q17' AFTER q16_b");
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q17_oth', "VARCHAR(255) NULL COMMENT 'Q17 other' AFTER q17");

-- Add q18 (if needed in future)
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q18', "INT NULL COMMENT 'Q18' AFTER q17_oth");

-- Add q19 and q19_oth (if q19_oth doesn't exist already)
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q19', "INT NULL COMMENT 'Q19' AFTER q18");
-- Note: q19_oth already exists in the table at the end

-- Add q5_oth if missing
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q5_oth', "VARCHAR(150) NULL COMMENT 'Q5 other' AFTER q5_ind");

-- Add q8_oth if missing (different from q8_other)
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q8_oth', "VARCHAR(150) NULL COMMENT 'Q8 other alternative' AFTER q8_ind");

-- Add q9_oth if missing (different from q9_other)
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q9_oth', "VARCHAR(150) NULL COMMENT 'Q9 other alternative' AFTER q9_ind");

-- Add q10_oth if missing (different from q10_other)
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q10_oth', "VARCHAR(150) NULL COMMENT 'Q10 other alternative' AFTER q10_other");

-- Add q11_oth if missing (different from q11_other)
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q11_oth', "VARCHAR(150) NULL COMMENT 'Q11 other alternative' AFTER q11_99");

-- Add q12_oth if missing (different from q12_other)
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q12_oth', "VARCHAR(150) NULL COMMENT 'Q12 other alternative' AFTER q12_99");

-- Add q13_oth if missing (different from q13_other)
CALL AddColumnIfNotExists('cati_survey_calling_interview', 'q13_oth', "VARCHAR(150) NULL COMMENT 'Q13 other alternative' AFTER q13_44");

-- Cleanup
DROP PROCEDURE IF EXISTS AddColumnIfNotExists;

SELECT 'Migration completed successfully!' AS Status;

