-- Create table for CATI survey QC logs
CREATE TABLE IF NOT EXISTS cati_survey_qc_log (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  survey_id INT NOT NULL COMMENT 'Reference to cati_survey_calling_interview.id',
  qc_teleform_user_id INT NOT NULL COMMENT 'QC user who saved the form',
  qc_data JSON NOT NULL COMMENT 'Complete QC form data as JSON',
  save_type INT NOT NULL COMMENT 'Type of save operation (1=onChange/onClick auto-save, 2=Submit button click)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Timestamp when QC form was saved',
  
  -- Indexes for better performance
  INDEX idx_survey_id (survey_id),
  INDEX idx_qc_teleform_user_id (qc_teleform_user_id),
  INDEX idx_save_type (save_type),
  INDEX idx_created_at (created_at)
  
  -- Foreign key constraint (optional, uncomment if needed)
  -- FOREIGN KEY (survey_id) REFERENCES cati_survey_calling_interview(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Log table for CATI survey QC form save operations';

