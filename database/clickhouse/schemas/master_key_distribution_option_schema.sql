CREATE TABLE master_key_distribution_option_local (
    id UInt32,
    distribution_id UInt32,
    distribution_column String,
    option_label String,
    option_query String,
    status UInt32,
    created_at UInt32,
    created_by UInt32,
    updated_at UInt32,
    updated_by UInt32
) ENGINE = MergeTree() ORDER BY id;