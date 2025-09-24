CREATE TABLE master_district_caste_local (
    id UInt32,
    district_code UInt32,
    caste_name String,
    absoulte_caste UInt32,
    caste String,
    rank UInt32,
    caste_code String,
    castecode String,
    minsample UInt32,
    achievement_count UInt32,
    achievement String,
    difference String
) ENGINE = MergeTree() ORDER BY id;