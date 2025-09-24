CREATE TABLE master_key_question_option_local (
    id UInt32,
    question_id UInt32,
    question_tag String,
    option_text String,
    option_value String,
    option_color String,
    status UInt32,
    created_at UInt32,
    created_by UInt32,
    updated_at UInt32,
    updated_by UInt32
) ENGINE = MergeTree() ORDER BY id;