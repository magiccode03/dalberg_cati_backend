-- CATI Assignment Summary Query using caller_master_data table
-- Shows: AC code, AC name, assigned count, remaining count (status=1)
-- Status: 1 = available/pending, 0 = assigned

SELECT 
  cmd.ac_code,
  sma.ac_name,
  -- Total assigned: Numbers with status = 0 (assigned)
  COUNT(CASE WHEN cmd.status = 0 THEN 1 END) as total_assigned,
  -- Remaining/Pending: Numbers with status = 1 (available for assignment)
  COUNT(CASE WHEN cmd.status = 1 THEN 1 END) as remaining_count,
  -- Total records for this AC
  COUNT(*) as total_records
FROM caller_master_data cmd
LEFT JOIN survey_master_ac sma ON cmd.ac_code = sma.ac_code
WHERE cmd.ac_code IS NOT NULL
GROUP BY cmd.ac_code, sma.ac_name
ORDER BY cmd.ac_code ASC;

