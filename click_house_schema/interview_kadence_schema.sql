CREATE TABLE interview_kadence_local (
    id UInt32,
    server_id UInt32,
    status String,
    audio_qc String,
    audio_qc_web_server_id String,
    audio_qc_date String,
    audio_qc_status String,
    audio_qc_id UInt32,
    audio1_status String,
    audio_1_quality String,
    audio_qc_complete_date String,
    audio_qc_rejection_level String,
    created_at String,
    updated_at String,
    qc_id String
) ENGINE = MergeTree() ORDER BY id;