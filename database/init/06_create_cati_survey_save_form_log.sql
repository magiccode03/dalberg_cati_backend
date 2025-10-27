-- Create table for CATI survey form save logs
CREATE TABLE IF NOT EXISTS cati_survey_save_form_log (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  survey_id INT NOT NULL COMMENT 'Reference to cati_survey_calling_interview.id',
  teleform_user_id INT NOT NULL COMMENT 'User who saved the form',
  form_data JSON NOT NULL COMMENT 'Complete form data as JSON',
  save_type INT NOT NULL COMMENT 'Type of save operation (1=Draft, 2=Complete, 3=Update)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Timestamp when form was saved',
  
  -- Indexes for better performance
  INDEX idx_survey_id (survey_id),
  INDEX idx_teleform_user_id (teleform_user_id),
  INDEX idx_save_type (save_type),
  INDEX idx_created_at (created_at),
  
  -- Foreign key constraint (optional, uncomment if needed)
  -- FOREIGN KEY (survey_id) REFERENCES cati_survey_calling_interview(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Log table for CATI survey form save operations';
