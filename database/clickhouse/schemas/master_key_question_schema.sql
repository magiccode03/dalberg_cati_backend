CREATE TABLE master_key_question_local (
    id UInt32,
    question_tag String,
    sub_question_tag String,
    question_text String,
    question_group String,
    type String,
    order UInt32,
    status UInt32,
    created_at UInt32,
    created_by UInt32,
    updated_at UInt32,
    updated_by UInt32
) ENGINE = MergeTree() ORDER BY id;