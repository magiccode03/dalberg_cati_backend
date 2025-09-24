CREATE TABLE master_ac_caste_form_local (
    id UInt32,
    ac_code UInt32,
    caste_code UInt32,
    caste_name String
) ENGINE = MergeTree() ORDER BY id;