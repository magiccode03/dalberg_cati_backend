-- Test script to verify the form logging functionality
-- Run this after creating the table and updating the API

-- 1. Test the comprehensive update API
-- PUT /api/cati/interviews/123/comprehensive
-- Body: {
--   "status": 2,
--   "consent": 1,
--   "resp_age": 35,
--   "resp_registered_voter": 1,
--   "resp_gender": 1,
--   "thanks_future": 1,
--   "q1_1": 1,
--   "q2": 1,
--   "qc_q9": "Test comprehensive update with form logging"
-- }

-- 2. Check if form data was logged
SELECT 
  id,
  survey_id,
  teleform_user_id,
  JSON_EXTRACT(form_data, '$.status') as status,
  JSON_EXTRACT(form_data, '$.consent') as consent,
  JSON_EXTRACT(form_data, '$.resp_age') as resp_age,
  JSON_EXTRACT(form_data, '$.qc_q9') as qc_q9,
  save_type,
  created_at
FROM cati_survey_save_form_log
WHERE survey_id = 123
ORDER BY created_at DESC
LIMIT 5;

-- 3. Check form logs by user
SELECT 
  id,
  survey_id,
  save_type,
  created_at,
  JSON_LENGTH(form_data) as form_data_size
FROM cati_survey_save_form_log
WHERE teleform_user_id = 1
ORDER BY created_at DESC
LIMIT 10;
