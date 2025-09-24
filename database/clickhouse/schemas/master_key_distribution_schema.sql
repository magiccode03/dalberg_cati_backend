CREATE TABLE master_key_distribution_local (
    id UInt32,
    distribution_column String,
    distribution_label String,
    order UInt32,
    status UInt32,
    created_at UInt32,
    created_by UInt32,
    updated_at UInt32,
    updated_by UInt32
) ENGINE = MergeTree() ORDER BY id;