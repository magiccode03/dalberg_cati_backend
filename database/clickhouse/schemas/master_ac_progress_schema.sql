CREATE TABLE master_ac_progress_local (
    id UInt32,
    ac_code UInt32,
    interview_date String,
    ac_column String,
    total_sample UInt32,
    sample_achived UInt32,
    sample_achived_per String,
    diffrence_per String,
    population_sample String
) ENGINE = MergeTree() ORDER BY id;