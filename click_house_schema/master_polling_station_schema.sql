CREATE TABLE master_polling_station_local (
    id UInt32,
    pc_code UInt32,
    ac_code UInt32,
    polling_station_no String,
    polling_station_name String,
    polling_station_name_l2 String,
    gps_lng String,
    gps_lat String,
    gps String,
    booth_no UInt32,
    valid_interview UInt32,
    valid_interview_limit UInt32,
    gps_qc_required UInt32,
    audio_qc_user_id UInt32
) ENGINE = MergeTree() ORDER BY id;