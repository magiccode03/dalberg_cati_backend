CREATE TABLE master_key_question_group_local (
    id UInt32,
    question_id UInt32,
    question_tag String,
    subquestion_tag String,
    subquestion_text String,
    order UInt32,
    status UInt32,
    created_at UInt32,
    created_by UInt32,
    updated_at UInt32,
    updated_by UInt32
) ENGINE = MergeTree() ORDER BY id;