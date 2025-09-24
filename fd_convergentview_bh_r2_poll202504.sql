-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Sep 22, 2025 at 08:43 AM
-- Server version: 8.0.43-0ubuntu0.24.04.1
-- PHP Version: 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `fd_convergentview_bh_r2_poll202504`
--

-- --------------------------------------------------------

--
-- Table structure for table `agency`
--

CREATE TABLE `agency` (
  `id` int NOT NULL,
  `agency_name` varchar(100) DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `qa_id` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `show_second_level_column` int DEFAULT '1',
  `data_send_for_reqc` int DEFAULT NULL,
  `qc_agency_id` int DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `broadcast_log`
--

CREATE TABLE `broadcast_log` (
  `id` int NOT NULL,
  `voice_broadcast_announcement_id` int DEFAULT NULL,
  `broadcast_title` varchar(255) DEFAULT NULL,
  `api_plan_id` int DEFAULT NULL,
  `api_announcement_id` int DEFAULT NULL,
  `api_caller_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `api_status` varchar(100) DEFAULT NULL,
  `api_code` varchar(10) DEFAULT NULL,
  `api_desc` varchar(255) DEFAULT NULL,
  `response_fetched` int NOT NULL DEFAULT '0',
  `response_result` text,
  `broadcast_date` date DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `broadcast_log_detail`
--

CREATE TABLE `broadcast_log_detail` (
  `id` int NOT NULL,
  `voice_broadcast_announcement_id` int DEFAULT NULL,
  `broadcast_log_id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `api_plan_id` int DEFAULT NULL,
  `api_announcement_id` int DEFAULT NULL,
  `api_contact_number` varchar(10) DEFAULT NULL,
  `api_unique_id` varchar(100) DEFAULT NULL,
  `api_system_api_uniqueid` varchar(100) DEFAULT NULL,
  `api_status` varchar(100) DEFAULT NULL,
  `api_desc` varchar(255) DEFAULT NULL,
  `call_status` varchar(50) DEFAULT NULL,
  `call_report` varchar(50) DEFAULT NULL,
  `call_duration` int DEFAULT NULL,
  `call_time_start` varchar(50) DEFAULT NULL,
  `call_time_connect` varchar(50) DEFAULT NULL,
  `call_time_end` varchar(50) DEFAULT NULL,
  `call_dtmf` varchar(10) DEFAULT NULL,
  `call_currentRetryCount` int DEFAULT NULL,
  `call_ivrExecuteFlow` varchar(10) DEFAULT NULL,
  `api_fetch_response` text,
  `log_date` date DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dummy`
--

CREATE TABLE `dummy` (
  `serial_no` varchar(255) DEFAULT NULL,
  `server_id` varchar(255) NOT NULL,
  `ac_code` varchar(255) DEFAULT NULL,
  `ac_name` varchar(255) DEFAULT NULL,
  `q8` varchar(255) DEFAULT NULL,
  `q8_oth` varchar(255) DEFAULT NULL,
  `q9` varchar(255) DEFAULT NULL,
  `q9_oth` varchar(255) DEFAULT NULL,
  `q10` varchar(255) DEFAULT NULL,
  `q10_oth` varchar(255) DEFAULT NULL,
  `resp_caste_jati` varchar(255) DEFAULT NULL,
  `resp_caste_jati_oth` varchar(255) DEFAULT NULL,
  `weight_demographic` varchar(255) DEFAULT NULL,
  `weight_voteshare` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `enumerator_progress`
--

CREATE TABLE `enumerator_progress` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `interview_date` date NOT NULL,
  `device_id` varchar(36) NOT NULL,
  `total_interview` int NOT NULL DEFAULT '0',
  `total_interview_without_phone` int NOT NULL DEFAULT '0',
  `valid_interview` int NOT NULL DEFAULT '0',
  `valid_interview_without_phone` int NOT NULL DEFAULT '0',
  `invalid_interview` int NOT NULL DEFAULT '0',
  `reject_interview` int NOT NULL DEFAULT '0',
  `reject_interview_system` int NOT NULL DEFAULT '0',
  `reject_interview_system_short` int NOT NULL DEFAULT '0',
  `reject_interview_system_duplicate` int NOT NULL DEFAULT '0',
  `underqc_interview` int NOT NULL DEFAULT '0',
  `gps_qc` int NOT NULL DEFAULT '0',
  `gps_qc_id` int DEFAULT NULL,
  `audio_qc` int NOT NULL DEFAULT '0',
  `audio_qc_id` int DEFAULT NULL,
  `tele_qc` int NOT NULL DEFAULT '0',
  `tele_qc_id` int DEFAULT NULL,
  `progress_phase` int NOT NULL DEFAULT '0',
  `interview_start_time` datetime DEFAULT NULL,
  `interview_end_time` datetime DEFAULT NULL,
  `gps_qc_date` date DEFAULT NULL,
  `audio_qc_date` date DEFAULT NULL,
  `tele_qc_date` date DEFAULT NULL,
  `priority` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `enumerator_user`
--

CREATE TABLE `enumerator_user` (
  `id` int NOT NULL,
  `user_id` int DEFAULT NULL COMMENT 'user_id/enumerator_id',
  `username` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'system username',
  `ac_code` int DEFAULT NULL COMMENT 'assigned ac to user',
  `agency_id` int DEFAULT '0',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `instance`
--

CREATE TABLE `instance` (
  `serial_no` int DEFAULT NULL,
  `DeviceId` varchar(30) DEFAULT NULL,
  `StartTime` varchar(30) DEFAULT NULL,
  `EndTime` varchar(30) DEFAULT NULL,
  `form_name` varchar(30) DEFAULT NULL,
  `gp_sec_a` varchar(30) DEFAULT NULL,
  `spd_sec_a_iden` varchar(30) DEFAULT NULL,
  `state_name` varchar(30) DEFAULT NULL,
  `pc_name` varchar(30) DEFAULT NULL,
  `pc_code` varchar(30) DEFAULT NULL,
  `ac_name` varchar(30) DEFAULT NULL,
  `ac_code` varchar(30) DEFAULT NULL,
  `zone_code` varchar(30) DEFAULT NULL,
  `zone_name` varchar(30) DEFAULT NULL,
  `district_code` varchar(30) DEFAULT NULL,
  `district_name` varchar(30) DEFAULT NULL,
  `mla_name` varchar(56) DEFAULT NULL,
  `mp_name` varchar(46) DEFAULT NULL,
  `bye_poll` varchar(30) DEFAULT NULL,
  `gps_boundary` varchar(30) DEFAULT NULL,
  `user_name` varchar(30) DEFAULT NULL,
  `survey_date` varchar(30) DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `form_id` int DEFAULT NULL,
  `form_version` bigint DEFAULT NULL,
  `server_id` int NOT NULL,
  `instance_status` int NOT NULL,
  `server_time` varchar(19) DEFAULT NULL,
  `app_id` int DEFAULT NULL,
  `app_version` int DEFAULT NULL,
  `app_sno` int DEFAULT NULL,
  `ps_name` varchar(10) DEFAULT NULL,
  `spd_ps_data` varchar(30) DEFAULT NULL,
  `rt_polling_station_no` varchar(30) DEFAULT NULL,
  `rt_polling_station_english` varchar(110) DEFAULT NULL,
  `rt_gps_coordinates` varchar(45) DEFAULT NULL,
  `rt_booster` varchar(30) DEFAULT NULL,
  `sample_type` varchar(30) DEFAULT NULL,
  `locality` int DEFAULT NULL,
  `resp_caste_jati` int DEFAULT NULL,
  `resp_caste_jati_oth` varchar(30) DEFAULT NULL,
  `resp_caste_jati_oth_original` varchar(100) DEFAULT NULL,
  `resp_caste_jati_original` int DEFAULT NULL,
  `spd_distance` varchar(30) DEFAULT NULL,
  `distance` varchar(30) DEFAULT NULL,
  `spd_int_name` varchar(30) DEFAULT NULL,
  `int_name` varchar(60) DEFAULT NULL,
  `int_id` int DEFAULT NULL,
  `spd_sup_name` varchar(30) DEFAULT NULL,
  `sup_name` varchar(30) DEFAULT NULL,
  `sup_id` int DEFAULT NULL,
  `consent` int DEFAULT NULL,
  `reg_voter` int DEFAULT NULL,
  `resp_age` int DEFAULT NULL,
  `resp_gender` int DEFAULT NULL,
  `resp_gender_original` int DEFAULT NULL,
  `end_gp_sec_a` varchar(30) DEFAULT NULL,
  `gp_vp` varchar(30) DEFAULT NULL,
  `q6` int DEFAULT NULL,
  `q6_original` int DEFAULT NULL,
  `q6_oth` varchar(46) DEFAULT NULL,
  `q6_oth_original` varchar(50) DEFAULT NULL,
  `q7_reason_code` int DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q7_3` int DEFAULT NULL,
  `q7_4` int DEFAULT NULL,
  `q7_5` int DEFAULT NULL,
  `q7_6` int DEFAULT NULL,
  `q7_7` int DEFAULT NULL,
  `q7_8` int DEFAULT NULL,
  `q7_44` int DEFAULT NULL,
  `q7_99` int DEFAULT NULL,
  `q7_oth` varchar(122) DEFAULT NULL,
  `q8` int DEFAULT NULL,
  `q8_oth` varchar(57) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q9_original` int DEFAULT NULL,
  `q9_oth` varchar(54) DEFAULT NULL,
  `q9_oth_original` varchar(50) DEFAULT NULL,
  `q9_a` varchar(30) DEFAULT NULL,
  `q9_a_oth` varchar(30) DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q10_original` int DEFAULT NULL,
  `q10_oth` varchar(30) DEFAULT NULL,
  `q10_oth_original` varchar(50) DEFAULT NULL,
  `gp_ar` varchar(30) DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q11_oth` varchar(64) DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `gp_ti` varchar(30) DEFAULT NULL,
  `q15_1` int DEFAULT NULL,
  `q15_2` int DEFAULT NULL,
  `q15_3` int DEFAULT NULL,
  `q15_4` int DEFAULT NULL,
  `q15_5` int DEFAULT NULL,
  `q15_6` int DEFAULT NULL,
  `q15_7` int DEFAULT NULL,
  `q15_8` int DEFAULT NULL,
  `q15_9` int DEFAULT NULL,
  `q15_10` int DEFAULT NULL,
  `q15_99` int DEFAULT NULL,
  `q15_oth` varchar(160) DEFAULT NULL,
  `q16_1` int DEFAULT NULL,
  `q16_2` int DEFAULT NULL,
  `q16_3` int DEFAULT NULL,
  `q16_4` int DEFAULT NULL,
  `q16_5` int DEFAULT NULL,
  `q16_6` int DEFAULT NULL,
  `q16_7` int DEFAULT NULL,
  `q16_8` int DEFAULT NULL,
  `q16_9` int DEFAULT NULL,
  `q16_10` int DEFAULT NULL,
  `q16_99` int DEFAULT NULL,
  `q16_oth` varchar(146) DEFAULT NULL,
  `gp_party_img` varchar(30) DEFAULT NULL,
  `spd_q17` varchar(30) DEFAULT NULL,
  `q17_1_1` int DEFAULT NULL,
  `q17_1_2` int DEFAULT NULL,
  `q17_1_3` int DEFAULT NULL,
  `q17_1_4` int DEFAULT NULL,
  `q17_1_5` int DEFAULT NULL,
  `q17_1_6` int DEFAULT NULL,
  `q17_1_68` int DEFAULT NULL,
  `q17_2_1` int DEFAULT NULL,
  `q17_2_2` int DEFAULT NULL,
  `q17_2_3` int DEFAULT NULL,
  `q17_2_4` int DEFAULT NULL,
  `q17_2_5` int DEFAULT NULL,
  `q17_2_6` int DEFAULT NULL,
  `q17_2_68` int DEFAULT NULL,
  `q17_3_1` int DEFAULT NULL,
  `q17_3_2` int DEFAULT NULL,
  `q17_3_3` int DEFAULT NULL,
  `q17_3_4` int DEFAULT NULL,
  `q17_3_5` int DEFAULT NULL,
  `q17_3_6` int DEFAULT NULL,
  `q17_3_68` int DEFAULT NULL,
  `q17_4_1` int DEFAULT NULL,
  `q17_4_2` int DEFAULT NULL,
  `q17_4_3` int DEFAULT NULL,
  `q17_4_4` int DEFAULT NULL,
  `q17_4_5` int DEFAULT NULL,
  `q17_4_6` int DEFAULT NULL,
  `q17_4_68` int DEFAULT NULL,
  `q17_5_1` int DEFAULT NULL,
  `q17_5_2` int DEFAULT NULL,
  `q17_5_3` int DEFAULT NULL,
  `q17_5_4` int DEFAULT NULL,
  `q17_5_5` int DEFAULT NULL,
  `q17_5_6` int DEFAULT NULL,
  `q17_5_68` int DEFAULT NULL,
  `q17_6_1` int DEFAULT NULL,
  `q17_6_2` int DEFAULT NULL,
  `q17_6_3` int DEFAULT NULL,
  `q17_6_4` int DEFAULT NULL,
  `q17_6_5` int DEFAULT NULL,
  `q17_6_6` int DEFAULT NULL,
  `q17_6_68` int DEFAULT NULL,
  `q17_7_1` int DEFAULT NULL,
  `q17_7_2` int DEFAULT NULL,
  `q17_7_3` int DEFAULT NULL,
  `q17_7_4` int DEFAULT NULL,
  `q17_7_5` int DEFAULT NULL,
  `q17_7_6` int DEFAULT NULL,
  `q17_7_68` int DEFAULT NULL,
  `gp_leadership` varchar(30) DEFAULT NULL,
  `spd_q18` varchar(30) DEFAULT NULL,
  `q18` varchar(30) DEFAULT NULL,
  `q18_a_1` int DEFAULT NULL,
  `q18_a_2` int DEFAULT NULL,
  `q18_a_3` int DEFAULT NULL,
  `q18_a_4` int DEFAULT NULL,
  `q18_a_5` int DEFAULT NULL,
  `q18_a_6` int DEFAULT NULL,
  `q18_a_7` int DEFAULT NULL,
  `q18_a_68` int DEFAULT NULL,
  `q18_b_1` int DEFAULT NULL,
  `q18_b_2` int DEFAULT NULL,
  `q18_b_3` int DEFAULT NULL,
  `q18_b_4` int DEFAULT NULL,
  `q18_b_5` int DEFAULT NULL,
  `q18_b_6` int DEFAULT NULL,
  `q18_b_7` int DEFAULT NULL,
  `q18_b_68` int DEFAULT NULL,
  `q18_c_1` int DEFAULT NULL,
  `q18_c_2` int DEFAULT NULL,
  `q18_c_3` int DEFAULT NULL,
  `q18_c_4` int DEFAULT NULL,
  `q18_c_5` int DEFAULT NULL,
  `q18_c_6` int DEFAULT NULL,
  `q18_c_7` int DEFAULT NULL,
  `q18_c_68` int DEFAULT NULL,
  `q18_d_1` int DEFAULT NULL,
  `q18_d_2` int DEFAULT NULL,
  `q18_d_3` int DEFAULT NULL,
  `q18_d_4` int DEFAULT NULL,
  `q18_d_5` int DEFAULT NULL,
  `q18_d_6` int DEFAULT NULL,
  `q18_d_7` int DEFAULT NULL,
  `q18_d_68` int DEFAULT NULL,
  `q18_e_1` int DEFAULT NULL,
  `q18_e_2` int DEFAULT NULL,
  `q18_e_3` int DEFAULT NULL,
  `q18_e_4` int DEFAULT NULL,
  `q18_e_5` int DEFAULT NULL,
  `q18_e_6` int DEFAULT NULL,
  `q18_e_7` int DEFAULT NULL,
  `q18_e_68` int DEFAULT NULL,
  `q19_1` int DEFAULT NULL,
  `q19_2` int DEFAULT NULL,
  `q19_3` int DEFAULT NULL,
  `q19_4` int DEFAULT NULL,
  `q19_5` int DEFAULT NULL,
  `q19_6` int DEFAULT NULL,
  `q19_7` int DEFAULT NULL,
  `q19_8` int DEFAULT NULL,
  `q19_9` int DEFAULT NULL,
  `q19_44` int DEFAULT NULL,
  `q20_1` int DEFAULT NULL,
  `q20_2` int DEFAULT NULL,
  `q20_3` int DEFAULT NULL,
  `q20_4` int DEFAULT NULL,
  `q20_5` int DEFAULT NULL,
  `q20_6` int DEFAULT NULL,
  `q20_7` int DEFAULT NULL,
  `q20_8` int DEFAULT NULL,
  `q20_9` int DEFAULT NULL,
  `q20_44` int DEFAULT NULL,
  `q20_a` varchar(30) DEFAULT NULL,
  `q20_b` varchar(30) DEFAULT NULL,
  `q21` int DEFAULT NULL,
  `q21_oth` varchar(56) DEFAULT NULL,
  `gp_basicdemo_sec` varchar(30) DEFAULT NULL,
  `op_sindoor` varchar(30) DEFAULT NULL,
  `op_sindoor_ceasefire` varchar(30) DEFAULT NULL,
  `resp_religion` int DEFAULT NULL,
  `resp_religion_oth` varchar(30) DEFAULT NULL,
  `resp_social_cat` int DEFAULT NULL,
  `resp_family_income` int DEFAULT NULL,
  `resp_name` varchar(80) DEFAULT NULL,
  `resp_mobile` int DEFAULT NULL,
  `resp_mobile_no` varchar(30) DEFAULT NULL,
  `meta` varchar(30) DEFAULT NULL,
  `open_count` varchar(10) DEFAULT NULL,
  `duration` varchar(10) DEFAULT NULL,
  `duration_mins` varchar(10) DEFAULT NULL,
  `gps` varchar(147) DEFAULT NULL,
  `lot_no` int DEFAULT NULL,
  `gps_lat` decimal(10,8) DEFAULT NULL,
  `gps_lng` decimal(10,8) DEFAULT NULL,
  `gps_accuracy` decimal(7,1) DEFAULT NULL,
  `audit` varchar(10) DEFAULT NULL,
  `audio1` varchar(600) DEFAULT NULL,
  `audio1_duration` varchar(255) DEFAULT NULL,
  `valid_for_client_db` int DEFAULT '0',
  `valid_for_report` int DEFAULT '0',
  `weight_demographic` decimal(15,7) DEFAULT '1.0000000',
  `weight_voteshare` decimal(15,7) DEFAULT '1.0000000'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `instance_audit`
--

CREATE TABLE `instance_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `serial_no` int DEFAULT NULL,
  `event` varchar(100) DEFAULT NULL,
  `node` varchar(100) DEFAULT NULL,
  `start` varchar(15) DEFAULT NULL,
  `end` varchar(15) DEFAULT NULL,
  `screen_time` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `instance_data`
--

CREATE TABLE `instance_data` (
  `serial_no` int DEFAULT NULL,
  `StartTime` varchar(30) DEFAULT NULL,
  `EndTime` varchar(30) DEFAULT NULL,
  `state_name` varchar(50) DEFAULT NULL,
  `pc_name` varchar(30) DEFAULT NULL,
  `pc_code` varchar(30) DEFAULT NULL,
  `ac_name` varchar(30) DEFAULT NULL,
  `ac_code` varchar(30) DEFAULT NULL,
  `zone_code` varchar(30) DEFAULT NULL,
  `zone_name` varchar(30) DEFAULT NULL,
  `district_code` varchar(30) DEFAULT NULL,
  `district_name` varchar(30) DEFAULT NULL,
  `server_id` int NOT NULL,
  `rt_gps_coordinates` varchar(45) DEFAULT NULL,
  `locality` varchar(50) DEFAULT NULL,
  `resp_caste_jati` varchar(50) DEFAULT NULL,
  `consent` varchar(50) DEFAULT NULL,
  `reg_voter` varchar(50) DEFAULT NULL,
  `resp_age` int DEFAULT NULL,
  `resp_gender` varchar(50) DEFAULT NULL,
  `end_gp_sec_a` varchar(30) DEFAULT NULL,
  `gp_vp` varchar(30) DEFAULT NULL,
  `q6` varchar(50) DEFAULT NULL,
  `q6_oth` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q7_reason_code` varchar(50) DEFAULT NULL,
  `q7_1` varchar(50) DEFAULT NULL,
  `q7_2` varchar(50) DEFAULT NULL,
  `q7_3` varchar(50) DEFAULT NULL,
  `q7_4` varchar(50) DEFAULT NULL,
  `q7_5` varchar(50) DEFAULT NULL,
  `q7_6` varchar(50) DEFAULT NULL,
  `q7_7` varchar(50) DEFAULT NULL,
  `q7_8` varchar(50) DEFAULT NULL,
  `q7_44` varchar(50) DEFAULT NULL,
  `q7_99` varchar(50) DEFAULT NULL,
  `q7_oth` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q8` varchar(50) DEFAULT NULL,
  `q8_oth` varchar(150) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q9` varchar(50) DEFAULT NULL,
  `q9_oth` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q9_a` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q9_a_oth` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q10` varchar(50) DEFAULT NULL,
  `q10_oth` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gp_ar` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q11` varchar(50) DEFAULT NULL,
  `q11_oth` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q12` varchar(50) DEFAULT NULL,
  `q13` varchar(50) DEFAULT NULL,
  `q14` varchar(50) DEFAULT NULL,
  `gp_ti` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q15_1` varchar(50) DEFAULT NULL,
  `q15_2` varchar(50) DEFAULT NULL,
  `q15_3` varchar(50) DEFAULT NULL,
  `q15_4` varchar(50) DEFAULT NULL,
  `q15_5` varchar(50) DEFAULT NULL,
  `q15_6` varchar(50) DEFAULT NULL,
  `q15_7` varchar(50) DEFAULT NULL,
  `q15_8` varchar(50) DEFAULT NULL,
  `q15_9` varchar(50) DEFAULT NULL,
  `q15_10` varchar(50) DEFAULT NULL,
  `q15_99` varchar(50) DEFAULT NULL,
  `q15_oth` varchar(150) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q16_1` varchar(50) DEFAULT NULL,
  `q16_2` varchar(50) DEFAULT NULL,
  `q16_3` varchar(50) DEFAULT NULL,
  `q16_4` varchar(50) DEFAULT NULL,
  `q16_5` varchar(50) DEFAULT NULL,
  `q16_6` varchar(50) DEFAULT NULL,
  `q16_7` varchar(50) DEFAULT NULL,
  `q16_8` varchar(50) DEFAULT NULL,
  `q16_9` varchar(50) DEFAULT NULL,
  `q16_10` varchar(50) DEFAULT NULL,
  `q16_99` varchar(50) DEFAULT NULL,
  `q16_oth` varchar(150) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gp_party_img` varchar(30) DEFAULT NULL,
  `spd_q17` varchar(30) DEFAULT NULL,
  `q17_1_1` varchar(50) DEFAULT NULL,
  `q17_1_2` varchar(50) DEFAULT NULL,
  `q17_1_3` varchar(50) DEFAULT NULL,
  `q17_1_4` varchar(50) DEFAULT NULL,
  `q17_1_5` varchar(50) DEFAULT NULL,
  `q17_1_6` varchar(50) DEFAULT NULL,
  `q17_2_1` varchar(50) DEFAULT NULL,
  `q17_2_2` varchar(50) DEFAULT NULL,
  `q17_2_3` varchar(50) DEFAULT NULL,
  `q17_2_4` varchar(50) DEFAULT NULL,
  `q17_2_5` varchar(50) DEFAULT NULL,
  `q17_2_6` varchar(50) DEFAULT NULL,
  `q17_3_1` varchar(50) DEFAULT NULL,
  `q17_3_2` varchar(50) DEFAULT NULL,
  `q17_3_3` varchar(50) DEFAULT NULL,
  `q17_3_4` varchar(50) DEFAULT NULL,
  `q17_3_5` varchar(50) DEFAULT NULL,
  `q17_3_6` varchar(50) DEFAULT NULL,
  `q17_4_1` varchar(50) DEFAULT NULL,
  `q17_4_2` varchar(50) DEFAULT NULL,
  `q17_4_3` varchar(50) DEFAULT NULL,
  `q17_4_4` varchar(50) DEFAULT NULL,
  `q17_4_5` varchar(50) DEFAULT NULL,
  `q17_4_6` varchar(50) DEFAULT NULL,
  `q17_5_1` varchar(50) DEFAULT NULL,
  `q17_5_2` varchar(50) DEFAULT NULL,
  `q17_5_3` varchar(50) DEFAULT NULL,
  `q17_5_4` varchar(50) DEFAULT NULL,
  `q17_5_5` varchar(50) DEFAULT NULL,
  `q17_5_6` varchar(50) DEFAULT NULL,
  `q17_6_1` varchar(50) DEFAULT NULL,
  `q17_6_2` varchar(50) DEFAULT NULL,
  `q17_6_3` varchar(50) DEFAULT NULL,
  `q17_6_4` varchar(50) DEFAULT NULL,
  `q17_6_5` varchar(50) DEFAULT NULL,
  `q17_6_6` varchar(50) DEFAULT NULL,
  `q17_7_1` varchar(50) DEFAULT NULL,
  `q17_7_2` varchar(50) DEFAULT NULL,
  `q17_7_3` varchar(50) DEFAULT NULL,
  `q17_7_4` varchar(50) DEFAULT NULL,
  `q17_7_5` varchar(50) DEFAULT NULL,
  `q17_7_6` varchar(50) DEFAULT NULL,
  `gp_leadership` varchar(30) DEFAULT NULL,
  `spd_q18` varchar(30) DEFAULT NULL,
  `q18` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q18_a_1` varchar(50) DEFAULT NULL,
  `q18_a_2` varchar(50) DEFAULT NULL,
  `q18_a_3` varchar(50) DEFAULT NULL,
  `q18_a_4` varchar(50) DEFAULT NULL,
  `q18_a_5` varchar(50) DEFAULT NULL,
  `q18_a_6` varchar(50) DEFAULT NULL,
  `q18_a_7` varchar(50) DEFAULT NULL,
  `q18_b_1` varchar(50) DEFAULT NULL,
  `q18_b_2` varchar(50) DEFAULT NULL,
  `q18_b_3` varchar(50) DEFAULT NULL,
  `q18_b_4` varchar(50) DEFAULT NULL,
  `q18_b_5` varchar(50) DEFAULT NULL,
  `q18_b_6` varchar(50) DEFAULT NULL,
  `q18_b_7` varchar(50) DEFAULT NULL,
  `q18_c_1` varchar(50) DEFAULT NULL,
  `q18_c_2` varchar(50) DEFAULT NULL,
  `q18_c_3` varchar(50) DEFAULT NULL,
  `q18_c_4` varchar(50) DEFAULT NULL,
  `q18_c_5` varchar(50) DEFAULT NULL,
  `q18_c_6` varchar(50) DEFAULT NULL,
  `q18_c_7` varchar(50) DEFAULT NULL,
  `q18_d_1` varchar(50) DEFAULT NULL,
  `q18_d_2` varchar(50) DEFAULT NULL,
  `q18_d_3` varchar(50) DEFAULT NULL,
  `q18_d_4` varchar(50) DEFAULT NULL,
  `q18_d_5` varchar(50) DEFAULT NULL,
  `q18_d_6` varchar(50) DEFAULT NULL,
  `q18_d_7` varchar(50) DEFAULT NULL,
  `q18_e_1` varchar(50) DEFAULT NULL,
  `q18_e_2` varchar(50) DEFAULT NULL,
  `q18_e_3` varchar(50) DEFAULT NULL,
  `q18_e_4` varchar(50) DEFAULT NULL,
  `q18_e_5` varchar(50) DEFAULT NULL,
  `q18_e_6` varchar(50) DEFAULT NULL,
  `q18_e_7` varchar(50) DEFAULT NULL,
  `q19_1` varchar(50) DEFAULT NULL,
  `q19_2` varchar(50) DEFAULT NULL,
  `q19_3` varchar(50) DEFAULT NULL,
  `q19_4` varchar(50) DEFAULT NULL,
  `q19_5` varchar(50) DEFAULT NULL,
  `q19_6` varchar(50) DEFAULT NULL,
  `q19_7` varchar(50) DEFAULT NULL,
  `q19_8` varchar(50) DEFAULT NULL,
  `q19_9` varchar(50) DEFAULT NULL,
  `q19_44` varchar(50) DEFAULT NULL,
  `q20_1` varchar(50) DEFAULT NULL,
  `q20_2` varchar(50) DEFAULT NULL,
  `q20_3` varchar(50) DEFAULT NULL,
  `q20_4` varchar(50) DEFAULT NULL,
  `q20_5` varchar(50) DEFAULT NULL,
  `q20_6` varchar(50) DEFAULT NULL,
  `q20_7` varchar(50) DEFAULT NULL,
  `q20_8` varchar(50) DEFAULT NULL,
  `q20_9` varchar(50) DEFAULT NULL,
  `q20_44` varchar(50) DEFAULT NULL,
  `q20_a` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q20_b` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `q21` varchar(50) DEFAULT NULL,
  `q21_oth` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gp_basicdemo_sec` varchar(30) DEFAULT NULL,
  `resp_religion` varchar(50) DEFAULT NULL,
  `resp_religion_oth` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `resp_social_cat` varchar(50) DEFAULT NULL,
  `resp_family_income` varchar(50) DEFAULT NULL,
  `gps` varchar(147) DEFAULT NULL,
  `audio1` varchar(600) DEFAULT NULL,
  `audio1_duration` varchar(255) DEFAULT NULL,
  `audio2` varchar(600) DEFAULT NULL,
  `audio2_duration` varchar(255) DEFAULT NULL,
  `audio3` varchar(600) DEFAULT NULL,
  `audio3_duration` varchar(255) DEFAULT NULL,
  `status` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `interview`
--

CREATE TABLE `interview` (
  `server_id` int NOT NULL,
  `submission_token` varchar(30) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `server_time` datetime DEFAULT NULL,
  `server_date` date DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `app_instance_id` int DEFAULT NULL,
  `sample_type` int DEFAULT NULL,
  `form_id` int DEFAULT NULL,
  `agency_id` int NOT NULL DEFAULT '1',
  `interviewer_id` varchar(4) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `supervisor_id` varchar(4) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `interview_date` date DEFAULT NULL,
  `device_id` varchar(36) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `collect_device_id` varchar(100) DEFAULT NULL,
  `total_duration` int DEFAULT NULL,
  `screen_duration` int DEFAULT NULL,
  `audio` tinyint DEFAULT NULL,
  `audio_duration` int DEFAULT '0',
  `start_time` datetime DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  `district_code` int DEFAULT NULL,
  `region_code` int DEFAULT NULL,
  `pc_code` int DEFAULT NULL,
  `ac_code` int DEFAULT NULL,
  `ps_code` varchar(10) DEFAULT NULL,
  `polling_station_no` int DEFAULT NULL,
  `locality_type` int DEFAULT NULL,
  `agree` tinyint(1) DEFAULT NULL,
  `age` int DEFAULT NULL,
  `age_group` int DEFAULT '0',
  `register_constituency` int DEFAULT NULL,
  `gender` int DEFAULT NULL,
  `religion` int DEFAULT NULL,
  `social_category` int DEFAULT NULL,
  `caste` int DEFAULT NULL,
  `education` int DEFAULT NULL,
  `occupation` int DEFAULT NULL,
  `respondent_name` varchar(512) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `share_mobile_no` int DEFAULT NULL,
  `mobile_no` varchar(10) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `contact_future` int DEFAULT NULL,
  `gps_lat` decimal(10,8) DEFAULT NULL,
  `gps_lng` double(11,8) DEFAULT NULL,
  `gps` varchar(60) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `gps_accuracy` decimal(7,1) DEFAULT NULL,
  `photo_ps` tinyint DEFAULT NULL,
  `photo_selfie` tinyint DEFAULT NULL,
  `timegap` int DEFAULT NULL,
  `distance` decimal(10,2) DEFAULT NULL,
  `status` tinyint DEFAULT NULL,
  `status_client` int DEFAULT NULL,
  `status_reason_reject` tinyint DEFAULT NULL,
  `show_to_client` tinyint NOT NULL DEFAULT '0',
  `over_achievement` tinyint NOT NULL DEFAULT '0',
  `weight` decimal(10,4) NOT NULL DEFAULT '1.0000',
  `nonweight` decimal(10,2) DEFAULT '1.00',
  `gps_qc` int DEFAULT '0',
  `gps_qc_status` int NOT NULL DEFAULT '0',
  `gps_qc_date` date DEFAULT NULL,
  `gps_qc_id` varchar(3) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `voice_broadcast_announcement_id` int DEFAULT NULL,
  `broadcast_log_id` int DEFAULT NULL,
  `broadcast_log_detail_id` int DEFAULT NULL,
  `broadcast_response_fetch` tinyint(1) DEFAULT '0',
  `broadcast_api_unique_id` varchar(100) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `broadcast_call_report` varchar(50) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `broadcast_call_dtmf` varchar(10) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `broadcast_status` int DEFAULT '0',
  `broadcast_date` date DEFAULT NULL,
  `qc` tinyint DEFAULT NULL,
  `qc_id` int DEFAULT NULL,
  `qc_agency_id` int NOT NULL DEFAULT '1',
  `tele_qc` tinyint NOT NULL DEFAULT '0',
  `tele_qc_id` int DEFAULT NULL,
  `tele_qc_date` date DEFAULT NULL,
  `tele_qc_status` int DEFAULT '0',
  `tele_qc_call_status` tinyint DEFAULT NULL,
  `tele_qc_complete_date` date DEFAULT NULL,
  `tele_qc_fail_status` int DEFAULT NULL,
  `web_form_id` int DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `audio_qc` int NOT NULL DEFAULT '0',
  `audio_qc_web_server_id` int DEFAULT NULL,
  `audio_qc_date` date DEFAULT NULL,
  `audio_qc_status` int DEFAULT '0',
  `audio_qc_id` int DEFAULT NULL,
  `audio1_status` int NOT NULL DEFAULT '0',
  `audio_1_quality` int DEFAULT NULL,
  `audio_qc_complete_date` date DEFAULT NULL,
  `audio_qc_rejection_level` int DEFAULT NULL,
  `qc_rechek` tinyint(1) DEFAULT NULL,
  `qc_rechek_assign_date` date DEFAULT NULL,
  `qc_recheck_qc_id` int DEFAULT NULL,
  `qc_recheck_date` date DEFAULT NULL,
  `qc_recheck_tele` tinyint(1) DEFAULT NULL,
  `qc_recheck_tele_qc_id` int DEFAULT NULL,
  `qc_recheck_tele_complete_date` date DEFAULT NULL,
  `qc_recheck_status_tele` int DEFAULT NULL,
  `qc_recheck_tele_value` int DEFAULT NULL,
  `qc_recheck_audio` tinyint(1) DEFAULT NULL,
  `audio_re_qc_web_server_id` int DEFAULT NULL,
  `qc_recheck_audio_qc_id` int DEFAULT NULL,
  `qc_recheck_audio_complete_date` date DEFAULT NULL,
  `qc_recheck_status_audio` int DEFAULT NULL,
  `qc_recheck_audio_value` int DEFAULT NULL,
  `qc_recheck_audio_quality` int DEFAULT NULL,
  `qc_recheck_audio_remark` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `re_audio_qc_rejection_level` int DEFAULT NULL,
  `qc_scenario` int DEFAULT '0',
  `qc_scenario_color` varchar(6) DEFAULT 'blue',
  `outcome_color` varchar(6) DEFAULT 'blue',
  `status_change` int DEFAULT NULL,
  `manual_qc_asssign_date` date DEFAULT NULL,
  `manual_qc` int NOT NULL DEFAULT '0',
  `created_at` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `client_review` int DEFAULT '0',
  `client_review_remark` varchar(255) DEFAULT NULL,
  `client_review_remark_ae` varchar(255) DEFAULT NULL,
  `client_review_remark_ge` varchar(255) DEFAULT NULL,
  `client_review_remark_profiling` varchar(255) DEFAULT NULL,
  `client_review_qc_id` int DEFAULT NULL,
  `client_review_assign_date` date DEFAULT NULL,
  `client_review_web_server_id` int DEFAULT NULL,
  `client_review_complete_date` date DEFAULT NULL,
  `client_review_form_ramark_ae` int DEFAULT NULL,
  `client_review_form_ramark_ge` int DEFAULT NULL,
  `client_review_form_ramark_profiling` int DEFAULT NULL,
  `client_review_form_ramark` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `interview_history`
--

CREATE TABLE `interview_history` (
  `id` int NOT NULL,
  `interview_event` int DEFAULT '1',
  `server_id` int NOT NULL,
  `server_time` datetime DEFAULT NULL,
  `server_date` date DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `app_instance_id` int DEFAULT NULL,
  `form_id` int DEFAULT NULL,
  `agency_id` int NOT NULL DEFAULT '1',
  `interviewer_id` varchar(6) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `supervisor_id` varchar(6) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `interview_date` date DEFAULT NULL,
  `device_id` varchar(36) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `collect_device_id` varchar(100) DEFAULT NULL,
  `total_duration` int DEFAULT NULL,
  `screen_duration` int DEFAULT NULL,
  `audio` tinyint DEFAULT NULL,
  `audio_duration` int DEFAULT '0',
  `start_time` datetime DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  `district_code` int DEFAULT NULL,
  `region_code` int DEFAULT NULL,
  `pc_code` int DEFAULT NULL,
  `ac_code` int DEFAULT NULL,
  `ps_code` varchar(10) DEFAULT NULL,
  `polling_station_no` int DEFAULT NULL,
  `locality_type` int DEFAULT NULL,
  `agree` tinyint(1) DEFAULT NULL,
  `age` int DEFAULT NULL,
  `age_group` int DEFAULT '0',
  `register_constituency` int DEFAULT NULL,
  `gender` int DEFAULT NULL,
  `religion` int DEFAULT NULL,
  `social_category` int DEFAULT NULL,
  `caste` int DEFAULT NULL,
  `education` int DEFAULT NULL,
  `occupation` int DEFAULT NULL,
  `respondent_name` varchar(512) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `share_mobile_no` int DEFAULT NULL,
  `mobile_no` varchar(10) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `contact_future` int DEFAULT NULL,
  `gps_lat` decimal(10,8) DEFAULT NULL,
  `gps_lng` double(11,8) DEFAULT NULL,
  `gps` varchar(60) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `gps_accuracy` decimal(7,1) DEFAULT NULL,
  `photo_ps` tinyint DEFAULT NULL,
  `photo_selfie` tinyint DEFAULT NULL,
  `status` tinyint DEFAULT NULL,
  `status_client` tinyint DEFAULT '0',
  `show_to_client` tinyint NOT NULL DEFAULT '0',
  `client_audio_qc_id` int DEFAULT NULL,
  `client_audio_qc_date` date DEFAULT NULL,
  `status_reason_reject` tinyint DEFAULT NULL,
  `status_reason_onhold` tinyint DEFAULT NULL,
  `over_achievement` tinyint NOT NULL DEFAULT '0',
  `over_achievement_category` int DEFAULT NULL,
  `timegap` int DEFAULT NULL,
  `distance` decimal(10,2) DEFAULT NULL,
  `weight` decimal(10,4) NOT NULL DEFAULT '1.0000',
  `nonweight` decimal(10,2) DEFAULT '1.00',
  `qc` tinyint DEFAULT NULL,
  `qc_id` int DEFAULT NULL,
  `qc_agency_id` int NOT NULL DEFAULT '1',
  `tele_qc` tinyint NOT NULL DEFAULT '0',
  `tele_qc_date` date DEFAULT NULL,
  `tele_qc_call_status` tinyint DEFAULT NULL,
  `tele_qc_status` int DEFAULT '0',
  `tele_qc_id` int DEFAULT NULL,
  `web_form_id` int DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `tele_qc_complete_date` date DEFAULT NULL,
  `audio_qc` int NOT NULL DEFAULT '0',
  `audio_qc_date` date DEFAULT NULL,
  `audio_qc_status` int DEFAULT '0',
  `audio_qc_id` int DEFAULT NULL,
  `audio1_status` int NOT NULL DEFAULT '0',
  `audio2_status` int NOT NULL DEFAULT '0',
  `audio3_status` int NOT NULL DEFAULT '0',
  `audio_qc_complete_date` date DEFAULT NULL,
  `manual_qc` int NOT NULL DEFAULT '0',
  `status_change` int DEFAULT NULL,
  `manual_qc_asssign_date` date DEFAULT NULL,
  `gps_qc` int DEFAULT '0',
  `gps_qc_date` date DEFAULT NULL,
  `gps_qc_id` varchar(3) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `interview_kadence`
--

CREATE TABLE `interview_kadence` (
  `id` int NOT NULL,
  `server_id` int NOT NULL,
  `status` varchar(255) NOT NULL,
  `audio_qc` varchar(255) NOT NULL,
  `audio_qc_web_server_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `audio_qc_date` date NOT NULL,
  `audio_qc_status` varchar(255) NOT NULL,
  `audio_qc_id` int DEFAULT NULL,
  `audio1_status` varchar(255) NOT NULL,
  `audio_1_quality` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `audio_qc_complete_date` date DEFAULT NULL,
  `audio_qc_rejection_level` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `created_at` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `updated_at` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `qc_id` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_ac`
--

CREATE TABLE `master_ac` (
  `pc_name` varchar(60) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `pc_code` int NOT NULL,
  `ac_name` varchar(120) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `ac_code` int NOT NULL,
  `ac_nameid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `district_code` int DEFAULT NULL,
  `district_name` varchar(60) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `zone_code` int DEFAULT NULL,
  `zone_name` varchar(60) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `by_poll` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `current_cm_election_year` int DEFAULT NULL,
  `current_cm` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `current_cm_party` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `current_mp` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `current_mp_party` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `current_mla` varchar(120) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `current_mla_party` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `total_electorate` int DEFAULT NULL,
  `electorate_s` int NOT NULL DEFAULT '0',
  `rural` decimal(5,2) DEFAULT NULL,
  `urban` decimal(5,2) DEFAULT NULL,
  `sc` decimal(5,2) DEFAULT NULL,
  `st` decimal(5,2) DEFAULT NULL,
  `general` decimal(5,2) NOT NULL DEFAULT '0.00',
  `general_obc` decimal(5,2) DEFAULT NULL,
  `hindu` decimal(5,2) DEFAULT NULL,
  `muslim` decimal(5,2) DEFAULT NULL,
  `christian` decimal(5,2) DEFAULT NULL,
  `sikh` decimal(5,2) DEFAULT NULL,
  `buddhist` decimal(5,2) DEFAULT NULL,
  `jain` decimal(5,2) DEFAULT NULL,
  `religion_others` decimal(5,2) DEFAULT NULL,
  `religion_not_stated` decimal(5,2) DEFAULT NULL,
  `male` decimal(5,2) DEFAULT NULL,
  `female` decimal(5,2) DEFAULT NULL,
  `age_18_24` decimal(5,2) DEFAULT NULL,
  `age_25_34` decimal(5,2) DEFAULT NULL,
  `age_35_50` decimal(5,2) DEFAULT NULL,
  `age_50_above` decimal(5,2) DEFAULT NULL,
  `ac_closed` int DEFAULT NULL,
  `agency_id` int DEFAULT NULL,
  `age_18_24_min_sample` int DEFAULT NULL,
  `age_25_34_min_sample` int DEFAULT NULL,
  `age_35_50_min_sample` int DEFAULT NULL,
  `age_50_above_min_sample` int DEFAULT NULL,
  `male_min_sample` int DEFAULT NULL,
  `female_min_sample` int DEFAULT NULL,
  `urban_min_sample` int DEFAULT NULL,
  `rural_min_sample` int DEFAULT NULL,
  `hindu_min_sample` int DEFAULT NULL,
  `muslim_min_sample` int DEFAULT NULL,
  `christian_min_sample` int DEFAULT NULL,
  `religion_others_min_sample` int DEFAULT NULL,
  `sc_min_sample` int DEFAULT NULL,
  `st_min_sample` int DEFAULT NULL,
  `general_obc_min_sample` int DEFAULT NULL,
  `target_gender` tinyint(1) DEFAULT '0',
  `target_religion` tinyint(1) DEFAULT '0',
  `target_locality` tinyint(1) DEFAULT '0',
  `target_social_cat` tinyint(1) DEFAULT '0',
  `target_age` tinyint(1) DEFAULT '0',
  `ac_target` int DEFAULT '0',
  `valid_underqc_achived` int DEFAULT NULL,
  `interviews_attempted` int DEFAULT NULL,
  `sample_target` int DEFAULT NULL,
  `progress_status` int DEFAULT '0',
  `progress_completion_per` decimal(10,1) DEFAULT NULL,
  `male_achievement_count` int DEFAULT NULL,
  `male_achievement` decimal(10,1) DEFAULT NULL,
  `male_difference` decimal(10,1) DEFAULT NULL,
  `female_achievement_count` int DEFAULT NULL,
  `female_achievement` decimal(10,1) DEFAULT NULL,
  `female_difference` decimal(10,1) DEFAULT NULL,
  `age_18_24_achievement_count` int DEFAULT NULL,
  `age_18_24_achievement` decimal(10,1) DEFAULT NULL,
  `age_18_24_difference` decimal(10,1) DEFAULT NULL,
  `age_25_34_achievement_count` int DEFAULT NULL,
  `age_25_34_achievement` decimal(10,1) DEFAULT NULL,
  `age_25_34_difference` decimal(10,1) DEFAULT NULL,
  `age_35_50_achievement_count` int DEFAULT NULL,
  `age_35_50_achievement` decimal(10,1) DEFAULT NULL,
  `age_35_50_difference` decimal(10,1) DEFAULT NULL,
  `age_50_above_achievement_count` int DEFAULT NULL,
  `age_50_above_achievement` decimal(10,1) DEFAULT NULL,
  `age_50_above_difference` decimal(10,1) DEFAULT NULL,
  `rural_achievement_count` int DEFAULT NULL,
  `rural_achievement` decimal(10,1) DEFAULT NULL,
  `rural_difference` decimal(10,1) DEFAULT NULL,
  `urban_achievement_count` int DEFAULT NULL,
  `urban_achievement` decimal(10,1) DEFAULT NULL,
  `urban_difference` decimal(10,1) DEFAULT NULL,
  `hindu_achievement_count` int DEFAULT NULL,
  `hindu_achievement` decimal(10,1) DEFAULT NULL,
  `hindu_difference` decimal(10,1) DEFAULT NULL,
  `muslim_achievement_count` int DEFAULT NULL,
  `muslim_achievement` decimal(10,1) DEFAULT NULL,
  `muslim_difference` decimal(10,1) DEFAULT NULL,
  `religion_others_achievement_count` int DEFAULT NULL,
  `religion_others_achievement` decimal(10,1) DEFAULT NULL,
  `religion_others_difference` decimal(10,1) DEFAULT NULL,
  `general_obc_achievement_count` int DEFAULT NULL,
  `general_obc_achievement` decimal(10,1) DEFAULT NULL,
  `general_obc_difference` decimal(10,1) DEFAULT NULL,
  `sc_achievement_count` int DEFAULT NULL,
  `sc_achievement` decimal(10,1) DEFAULT NULL,
  `sc_difference` decimal(10,1) DEFAULT NULL,
  `st_achievement_count` int DEFAULT NULL,
  `st_achievement` decimal(10,1) DEFAULT NULL,
  `st_difference` decimal(10,1) DEFAULT NULL,
  `bjp_ae_2020` decimal(10,2) DEFAULT NULL,
  `jdu_ae_2020` decimal(10,2) DEFAULT NULL,
  `vsip_ae_2020` decimal(10,2) DEFAULT NULL,
  `hams_ae_2020` decimal(10,2) DEFAULT NULL,
  `inc_ae_2020` decimal(10,2) DEFAULT NULL,
  `rjd_ae_2020` decimal(10,2) DEFAULT NULL,
  `cpi_plus_ae_2020` decimal(10,2) DEFAULT NULL,
  `ljp_rv_ae_2020` decimal(10,2) DEFAULT NULL,
  `jsp_ae_2020` decimal(10,2) DEFAULT NULL,
  `others_ae_2020` decimal(10,2) DEFAULT NULL,
  `nwr_ae_2020` decimal(10,2) DEFAULT NULL,
  `winner_ae_2020` varchar(10) DEFAULT NULL,
  `bjp_margin_ae_2020` decimal(10,2) DEFAULT NULL,
  `nda_ae_2020` decimal(10,2) DEFAULT NULL,
  `mgb_ae_2020` decimal(10,2) DEFAULT NULL,
  `others_alliance_ae_2020` decimal(10,2) DEFAULT NULL,
  `nwr_alliance_ae_2020` decimal(10,2) DEFAULT NULL,
  `winner_alliance_ae_2020` varchar(10) DEFAULT NULL,
  `bjp_margin_alliance_ae_2020` decimal(10,2) DEFAULT NULL,
  `bjp_pe_2024` decimal(10,2) DEFAULT NULL,
  `jdu_pe_2024` decimal(10,2) DEFAULT NULL,
  `vsip_pe_2024` decimal(10,2) DEFAULT NULL,
  `hams_pe_2024` decimal(10,2) DEFAULT NULL,
  `inc_pe_2024` decimal(10,2) DEFAULT NULL,
  `rjd_pe_2024` decimal(10,2) DEFAULT NULL,
  `cpi_plus_pe_2024` decimal(10,2) DEFAULT NULL,
  `ljp_rv_pe_2024` decimal(10,2) DEFAULT NULL,
  `jsp_pe_2024` decimal(10,2) DEFAULT NULL,
  `others_pe_2024` decimal(10,2) DEFAULT NULL,
  `nwr_pe_2024` decimal(10,2) DEFAULT NULL,
  `winner_pe_2024` varchar(10) DEFAULT NULL,
  `bjp_margin_pe_2024` decimal(10,2) DEFAULT NULL,
  `nda_pe_2024` decimal(10,2) DEFAULT NULL,
  `mgb_pe_2024` decimal(10,2) DEFAULT NULL,
  `others_alliance_pe_2024` decimal(10,2) DEFAULT NULL,
  `nwr_alliance_pe_2024` decimal(10,2) DEFAULT NULL,
  `winner_alliance_pe_2024` varchar(10) DEFAULT NULL,
  `bjp_margin_alliance_pe_2024` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_ac_caste`
--

CREATE TABLE `master_ac_caste` (
  `id` int NOT NULL,
  `ac_code` int DEFAULT NULL,
  `caste_name` varchar(255) DEFAULT NULL,
  `absoulte_caste` int DEFAULT NULL,
  `caste` decimal(10,1) DEFAULT NULL,
  `rank` int DEFAULT NULL,
  `caste_code` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `castecode` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `minsample` int DEFAULT NULL,
  `achievement_count` int DEFAULT NULL,
  `achievement` decimal(10,1) DEFAULT NULL,
  `difference` decimal(10,1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_ac_caste_form`
--

CREATE TABLE `master_ac_caste_form` (
  `id` int NOT NULL,
  `ac_code` int DEFAULT NULL,
  `caste_code` int DEFAULT NULL,
  `caste_name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_ac_progress`
--

CREATE TABLE `master_ac_progress` (
  `id` int NOT NULL,
  `ac_code` int NOT NULL,
  `interview_date` date NOT NULL,
  `ac_column` varchar(30) NOT NULL,
  `total_sample` int DEFAULT NULL,
  `sample_achived` int DEFAULT NULL,
  `sample_achived_per` decimal(10,2) DEFAULT NULL,
  `diffrence_per` decimal(10,2) DEFAULT NULL,
  `population_sample` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_district`
--

CREATE TABLE `master_district` (
  `district_code` int NOT NULL,
  `district` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `rural` decimal(4,2) DEFAULT NULL,
  `urban` decimal(5,2) DEFAULT NULL,
  `sc` decimal(4,2) DEFAULT NULL,
  `st` decimal(4,2) DEFAULT NULL,
  `general` decimal(4,2) DEFAULT NULL,
  `hindu` decimal(4,2) DEFAULT NULL,
  `muslim` decimal(4,2) DEFAULT NULL,
  `christian` decimal(5,2) DEFAULT NULL,
  `sikh` decimal(5,2) DEFAULT NULL,
  `buddhist` decimal(5,2) DEFAULT NULL,
  `religion_others` decimal(5,2) DEFAULT NULL,
  `male` decimal(4,2) DEFAULT NULL,
  `female` decimal(4,2) DEFAULT NULL,
  `age_18_24` decimal(5,2) DEFAULT NULL,
  `age_25_34` decimal(5,2) DEFAULT NULL,
  `age_35_50` decimal(5,2) DEFAULT NULL,
  `age_50_above` decimal(5,2) DEFAULT NULL,
  `age_18_24_min_sample` int DEFAULT NULL,
  `age_25_34_min_sample` int DEFAULT NULL,
  `age_35_50_min_sample` int DEFAULT NULL,
  `age_50_above_min_sample` int DEFAULT NULL,
  `male_min_sample` int DEFAULT NULL,
  `female_min_sample` int DEFAULT NULL,
  `urban_min_sample` int DEFAULT NULL,
  `rural_min_sample` int DEFAULT NULL,
  `hindu_min_sample` int DEFAULT NULL,
  `muslim_min_sample` int DEFAULT NULL,
  `christian_min_sample` int DEFAULT NULL,
  `religion_others_min_sample` int DEFAULT NULL,
  `sc_min_sample` int DEFAULT NULL,
  `st_min_sample` int DEFAULT NULL,
  `general_min_sample` int DEFAULT NULL,
  `valid_underqc_achived` int DEFAULT NULL,
  `interviews_attempted` int DEFAULT NULL,
  `sample_target` int DEFAULT NULL,
  `progress_status` int DEFAULT '0',
  `progress_completion_per` decimal(10,1) DEFAULT NULL,
  `male_achievement_count` int DEFAULT NULL,
  `male_achievement` decimal(10,1) DEFAULT NULL,
  `male_difference` decimal(10,1) DEFAULT NULL,
  `female_achievement_count` int DEFAULT NULL,
  `female_achievement` decimal(10,1) DEFAULT NULL,
  `female_difference` decimal(10,1) DEFAULT NULL,
  `age_18_24_achievement_count` int DEFAULT NULL,
  `age_18_24_achievement` decimal(10,1) DEFAULT NULL,
  `age_18_24_difference` decimal(10,1) DEFAULT NULL,
  `age_25_34_achievement_count` int DEFAULT NULL,
  `age_25_34_achievement` decimal(10,1) DEFAULT NULL,
  `age_25_34_difference` decimal(10,1) DEFAULT NULL,
  `age_35_50_achievement_count` int DEFAULT NULL,
  `age_35_50_achievement` decimal(10,1) DEFAULT NULL,
  `age_35_50_difference` decimal(10,1) DEFAULT NULL,
  `age_50_above_achievement_count` int DEFAULT NULL,
  `age_50_above_achievement` decimal(10,1) DEFAULT NULL,
  `age_50_above_difference` decimal(10,1) DEFAULT NULL,
  `rural_achievement_count` int DEFAULT NULL,
  `rural_achievement` decimal(10,1) DEFAULT NULL,
  `rural_difference` decimal(10,1) DEFAULT NULL,
  `urban_achievement_count` int DEFAULT NULL,
  `urban_achievement` decimal(10,1) DEFAULT NULL,
  `urban_difference` decimal(10,1) DEFAULT NULL,
  `hindu_achievement_count` int DEFAULT NULL,
  `hindu_achievement` decimal(10,1) DEFAULT NULL,
  `hindu_difference` decimal(10,1) DEFAULT NULL,
  `muslim_achievement_count` int DEFAULT NULL,
  `muslim_achievement` decimal(10,1) DEFAULT NULL,
  `muslim_difference` decimal(10,1) DEFAULT NULL,
  `religion_others_achievement_count` int DEFAULT NULL,
  `religion_others_achievement` decimal(10,1) DEFAULT NULL,
  `religion_others_difference` decimal(10,1) DEFAULT NULL,
  `general_obc_achievement_count` int DEFAULT NULL,
  `general_obc_achievement` decimal(10,1) DEFAULT NULL,
  `general_obc_difference` decimal(10,1) DEFAULT NULL,
  `sc_achievement_count` int DEFAULT NULL,
  `sc_achievement` decimal(10,1) DEFAULT NULL,
  `sc_difference` decimal(10,1) DEFAULT NULL,
  `st_achievement_count` int DEFAULT NULL,
  `st_achievement` decimal(10,1) DEFAULT NULL,
  `st_difference` decimal(10,1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_district_caste`
--

CREATE TABLE `master_district_caste` (
  `id` int NOT NULL,
  `district_code` int DEFAULT NULL,
  `caste_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `absoulte_caste` int DEFAULT NULL,
  `caste` decimal(10,1) DEFAULT NULL,
  `rank` int DEFAULT NULL,
  `caste_code` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `castecode` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `minsample` int DEFAULT NULL,
  `achievement_count` int DEFAULT NULL,
  `achievement` decimal(10,1) DEFAULT NULL,
  `difference` decimal(10,1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_key_distribution`
--

CREATE TABLE `master_key_distribution` (
  `id` int NOT NULL,
  `distribution_column` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `distribution_label` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `order` int DEFAULT '0',
  `status` int NOT NULL DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_key_distribution_option`
--

CREATE TABLE `master_key_distribution_option` (
  `id` int NOT NULL,
  `distribution_id` int DEFAULT NULL,
  `distribution_column` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `option_label` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `option_query` varchar(500) DEFAULT NULL,
  `status` int DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_key_question`
--

CREATE TABLE `master_key_question` (
  `id` int NOT NULL,
  `question_tag` varchar(50) DEFAULT NULL,
  `sub_question_tag` varchar(50) DEFAULT NULL,
  `question_text` varchar(500) DEFAULT NULL,
  `question_group` varchar(255) DEFAULT NULL,
  `type` varchar(20) DEFAULT NULL,
  `order` int DEFAULT '0',
  `status` int NOT NULL DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_key_question_group`
--

CREATE TABLE `master_key_question_group` (
  `id` int NOT NULL,
  `question_id` int DEFAULT NULL,
  `question_tag` varchar(50) DEFAULT NULL,
  `subquestion_tag` varchar(50) DEFAULT NULL,
  `subquestion_text` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `order` int DEFAULT '0',
  `status` int NOT NULL DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_key_question_option`
--

CREATE TABLE `master_key_question_option` (
  `id` int NOT NULL,
  `question_id` int DEFAULT NULL,
  `question_tag` varchar(50) DEFAULT NULL,
  `option_text` varchar(255) DEFAULT NULL,
  `option_value` varchar(255) DEFAULT NULL,
  `option_color` varchar(50) DEFAULT NULL,
  `status` int DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_pc`
--

CREATE TABLE `master_pc` (
  `pc_code` int NOT NULL,
  `pc_name` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `district` varchar(60) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `current_mp` varchar(120) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `electorate_s` int DEFAULT NULL,
  `target_gender` tinyint(1) DEFAULT '0',
  `target_religion` tinyint(1) DEFAULT '0',
  `target_locality` tinyint(1) DEFAULT '0',
  `target_social_cat` tinyint(1) DEFAULT '0',
  `target_age` tinyint(1) DEFAULT '0',
  `rural` decimal(5,2) DEFAULT NULL,
  `urban` decimal(5,2) DEFAULT NULL,
  `sc` decimal(5,2) DEFAULT NULL,
  `st` decimal(5,2) DEFAULT NULL,
  `general` decimal(5,2) DEFAULT NULL,
  `hindu` decimal(5,2) DEFAULT NULL,
  `muslim` decimal(5,2) DEFAULT NULL,
  `christian` decimal(5,2) DEFAULT NULL,
  `sikh` decimal(5,2) DEFAULT NULL,
  `buddhist` decimal(5,2) DEFAULT NULL,
  `religion_others` decimal(5,2) DEFAULT NULL,
  `male` decimal(5,2) DEFAULT NULL,
  `female` decimal(5,2) DEFAULT NULL,
  `age_18_24` decimal(5,2) DEFAULT NULL,
  `age_25_34` decimal(5,2) DEFAULT NULL,
  `age_35_50` decimal(5,2) DEFAULT NULL,
  `age_50_above` decimal(5,2) DEFAULT NULL,
  `male_min_sample` int DEFAULT NULL,
  `female_min_sample` int DEFAULT NULL,
  `age_18_24_min_sample` int DEFAULT NULL,
  `age_25_34_min_sample` int DEFAULT NULL,
  `age_35_50_min_sample` int DEFAULT NULL,
  `age_50_above_min_sample` int DEFAULT NULL,
  `urban_min_sample` int DEFAULT NULL,
  `rural_min_sample` int DEFAULT NULL,
  `hindu_min_sample` int DEFAULT NULL,
  `muslim_min_sample` int DEFAULT NULL,
  `christian_min_sample` int DEFAULT NULL,
  `religion_others_min_sample` int DEFAULT NULL,
  `sc_min_sample` int DEFAULT NULL,
  `st_min_sample` int DEFAULT NULL,
  `general_min_sample` int DEFAULT NULL,
  `valid_underqc_achived` int DEFAULT NULL,
  `interviews_attempted` int DEFAULT NULL,
  `sample_target` int DEFAULT NULL,
  `progress_status` int DEFAULT '0',
  `progress_completion_per` decimal(10,1) DEFAULT NULL,
  `male_achievement_count` int DEFAULT NULL,
  `male_achievement` decimal(10,1) DEFAULT NULL,
  `male_difference` decimal(10,1) DEFAULT NULL,
  `female_achievement_count` int DEFAULT NULL,
  `female_achievement` decimal(10,1) DEFAULT NULL,
  `female_difference` decimal(10,1) DEFAULT NULL,
  `age_18_24_achievement_count` int DEFAULT NULL,
  `age_18_24_achievement` decimal(10,1) DEFAULT NULL,
  `age_18_24_difference` decimal(10,1) DEFAULT NULL,
  `age_25_34_achievement_count` int DEFAULT NULL,
  `age_25_34_achievement` decimal(10,1) DEFAULT NULL,
  `age_25_34_difference` decimal(10,1) DEFAULT NULL,
  `age_35_50_achievement_count` int DEFAULT NULL,
  `age_35_50_achievement` decimal(10,1) DEFAULT NULL,
  `age_35_50_difference` decimal(10,1) DEFAULT NULL,
  `age_50_above_achievement_count` int DEFAULT NULL,
  `age_50_above_achievement` decimal(10,1) DEFAULT NULL,
  `age_50_above_difference` decimal(10,1) DEFAULT NULL,
  `rural_achievement_count` int DEFAULT NULL,
  `rural_achievement` decimal(10,1) DEFAULT NULL,
  `rural_difference` decimal(10,1) DEFAULT NULL,
  `urban_achievement_count` int DEFAULT NULL,
  `urban_achievement` decimal(10,1) DEFAULT NULL,
  `urban_difference` decimal(10,1) DEFAULT NULL,
  `hindu_achievement_count` int DEFAULT NULL,
  `hindu_achievement` decimal(10,1) DEFAULT NULL,
  `hindu_difference` decimal(10,1) DEFAULT NULL,
  `muslim_achievement_count` int DEFAULT NULL,
  `muslim_achievement` decimal(10,1) DEFAULT NULL,
  `muslim_difference` decimal(10,1) DEFAULT NULL,
  `religion_others_achievement_count` int DEFAULT NULL,
  `religion_others_achievement` decimal(10,1) DEFAULT NULL,
  `religion_others_difference` decimal(10,1) DEFAULT NULL,
  `general_obc_achievement_count` int DEFAULT NULL,
  `general_obc_achievement` decimal(10,1) DEFAULT NULL,
  `general_obc_difference` decimal(10,1) DEFAULT NULL,
  `sc_achievement_count` int DEFAULT NULL,
  `sc_achievement` decimal(10,1) DEFAULT NULL,
  `sc_difference` decimal(10,1) DEFAULT NULL,
  `st_achievement_count` int DEFAULT NULL,
  `st_achievement` decimal(10,1) DEFAULT NULL,
  `st_difference` decimal(10,1) DEFAULT NULL,
  `bjp_ae_2020` decimal(10,2) DEFAULT NULL,
  `jdu_ae_2020` decimal(10,2) DEFAULT NULL,
  `vsip_ae_2020` decimal(10,2) DEFAULT NULL,
  `hams_ae_2020` decimal(10,2) DEFAULT NULL,
  `inc_ae_2020` decimal(10,2) DEFAULT NULL,
  `rjd_ae_2020` decimal(10,2) DEFAULT NULL,
  `cpi_plus_ae_2020` decimal(10,2) DEFAULT NULL,
  `ljp_rv_ae_2020` decimal(10,2) DEFAULT NULL,
  `jsp_ae_2020` decimal(10,2) DEFAULT NULL,
  `others_ae_2020` decimal(10,2) DEFAULT NULL,
  `nwr_ae_2020` decimal(10,2) DEFAULT NULL,
  `winner_ae_2020` varchar(10) DEFAULT NULL,
  `bjp_margin_ae_2020` decimal(10,2) DEFAULT NULL,
  `nda_ae_2020` decimal(10,2) DEFAULT NULL,
  `mgb_ae_2020` decimal(10,2) DEFAULT NULL,
  `others_alliance_ae_2020` decimal(10,2) DEFAULT NULL,
  `nwr_alliance_ae_2020` decimal(10,2) DEFAULT NULL,
  `winner_alliance_ae_2020` varchar(10) DEFAULT NULL,
  `bjp_margin_alliance_ae_2020` decimal(10,2) DEFAULT NULL,
  `bjp_pe_2024` decimal(10,2) DEFAULT NULL,
  `jdu_pe_2024` decimal(10,2) DEFAULT NULL,
  `vsip_pe_2024` decimal(10,2) DEFAULT NULL,
  `hams_pe_2024` decimal(10,2) DEFAULT NULL,
  `inc_pe_2024` decimal(10,2) DEFAULT NULL,
  `rjd_pe_2024` decimal(10,2) DEFAULT NULL,
  `cpi_plus_pe_2024` decimal(10,2) DEFAULT NULL,
  `ljp_rv_pe_2024` decimal(10,2) DEFAULT NULL,
  `jsp_pe_2024` decimal(10,2) DEFAULT NULL,
  `others_pe_2024` decimal(10,2) DEFAULT NULL,
  `nwr_pe_2024` decimal(10,2) DEFAULT NULL,
  `winner_pe_2024` varchar(10) DEFAULT NULL,
  `bjp_margin_pe_2024` decimal(10,2) DEFAULT NULL,
  `nda_pe_2024` decimal(10,2) DEFAULT NULL,
  `mgb_pe_2024` decimal(10,2) DEFAULT NULL,
  `others_alliance_pe_2024` decimal(10,2) DEFAULT NULL,
  `nwr_alliance_pe_2024` decimal(10,2) DEFAULT NULL,
  `winner_alliance_pe_2024` varchar(10) DEFAULT NULL,
  `bjp_margin_alliance_pe_2024` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_pc_caste`
--

CREATE TABLE `master_pc_caste` (
  `id` int NOT NULL,
  `pc_code` int DEFAULT NULL,
  `caste_name` varchar(255) DEFAULT NULL,
  `absoulte_caste` int DEFAULT NULL,
  `caste` decimal(10,1) DEFAULT NULL,
  `rank` int DEFAULT NULL,
  `caste_code` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `castecode` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `minsample` int DEFAULT NULL,
  `achievement_count` int DEFAULT NULL,
  `achievement` decimal(10,1) DEFAULT NULL,
  `difference` decimal(10,1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_polling_station`
--

CREATE TABLE `master_polling_station` (
  `id` int NOT NULL,
  `pc_code` int DEFAULT NULL,
  `ac_code` int DEFAULT NULL,
  `polling_station_no` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `polling_station_name` varchar(512) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `polling_station_name_l2` varchar(512) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gps_lng` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gps_lat` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gps` varchar(65) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `booth_no` int DEFAULT NULL,
  `valid_interview` int DEFAULT '0',
  `valid_interview_limit` int DEFAULT NULL,
  `gps_qc_required` int DEFAULT '1',
  `audio_qc_user_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_polling_station_dynamic`
--

CREATE TABLE `master_polling_station_dynamic` (
  `id` int NOT NULL,
  `pc_code` int DEFAULT NULL,
  `ac_lot` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `week_no` int DEFAULT NULL,
  `lot_no` int DEFAULT NULL,
  `ac_code` int DEFAULT NULL,
  `polling_station_no` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `polling_station_name` varchar(512) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gps_lng` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gps_lat` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gps` varchar(65) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `polling_station_name_l2` varchar(512) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `polling_station_name_l3` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `polling_station_location` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `booth_no` int DEFAULT NULL,
  `ps_no_location` varchar(220) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `valid_interview` int DEFAULT '0',
  `valid_interview_limit` int DEFAULT NULL,
  `gps_qc_required` int DEFAULT '1',
  `booster` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_region`
--

CREATE TABLE `master_region` (
  `region_code` int NOT NULL,
  `region_name` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `rural` decimal(4,2) DEFAULT NULL,
  `urban` decimal(4,2) DEFAULT NULL,
  `sc` decimal(4,2) DEFAULT NULL,
  `st` decimal(4,2) DEFAULT NULL,
  `general` decimal(4,2) DEFAULT NULL,
  `hindu` decimal(4,2) DEFAULT NULL,
  `muslim` decimal(4,2) DEFAULT NULL,
  `christian` decimal(5,2) DEFAULT NULL,
  `sikh` decimal(5,2) DEFAULT NULL,
  `buddhist` decimal(5,2) DEFAULT NULL,
  `religion_others` decimal(5,2) DEFAULT NULL,
  `male` decimal(4,2) DEFAULT NULL,
  `female` decimal(4,2) DEFAULT NULL,
  `age_18_24` decimal(5,2) DEFAULT NULL,
  `age_25_34` decimal(5,2) DEFAULT NULL,
  `age_35_50` decimal(5,2) DEFAULT NULL,
  `age_50_above` decimal(5,2) DEFAULT NULL,
  `age_18_24_min_sample` int DEFAULT NULL,
  `age_25_34_min_sample` int DEFAULT NULL,
  `age_35_50_min_sample` int DEFAULT NULL,
  `age_50_above_min_sample` int DEFAULT NULL,
  `male_min_sample` int DEFAULT NULL,
  `female_min_sample` int DEFAULT NULL,
  `urban_min_sample` int DEFAULT NULL,
  `rural_min_sample` int DEFAULT NULL,
  `hindu_min_sample` int DEFAULT NULL,
  `muslim_min_sample` int DEFAULT NULL,
  `christian_min_sample` int DEFAULT NULL,
  `religion_others_min_sample` int DEFAULT NULL,
  `sc_min_sample` int DEFAULT NULL,
  `st_min_sample` int DEFAULT NULL,
  `general_min_sample` int DEFAULT NULL,
  `valid_underqc_achived` int DEFAULT NULL,
  `interviews_attempted` int DEFAULT NULL,
  `sample_target` int DEFAULT NULL,
  `progress_status` int DEFAULT '0',
  `progress_completion_per` decimal(10,1) DEFAULT NULL,
  `male_achievement_count` int DEFAULT NULL,
  `male_achievement` decimal(10,1) DEFAULT NULL,
  `male_difference` decimal(10,1) DEFAULT NULL,
  `female_achievement_count` int DEFAULT NULL,
  `female_achievement` decimal(10,1) DEFAULT NULL,
  `female_difference` decimal(10,1) DEFAULT NULL,
  `age_18_24_achievement_count` int DEFAULT NULL,
  `age_18_24_achievement` decimal(10,1) DEFAULT NULL,
  `age_18_24_difference` decimal(10,1) DEFAULT NULL,
  `age_25_34_achievement_count` int DEFAULT NULL,
  `age_25_34_achievement` decimal(10,1) DEFAULT NULL,
  `age_25_34_difference` decimal(10,1) DEFAULT NULL,
  `age_35_50_achievement_count` int DEFAULT NULL,
  `age_35_50_achievement` decimal(10,1) DEFAULT NULL,
  `age_35_50_difference` decimal(10,1) DEFAULT NULL,
  `age_50_above_achievement_count` int DEFAULT NULL,
  `age_50_above_achievement` decimal(10,1) DEFAULT NULL,
  `age_50_above_difference` decimal(10,1) DEFAULT NULL,
  `rural_achievement_count` int DEFAULT NULL,
  `rural_achievement` decimal(10,1) DEFAULT NULL,
  `rural_difference` decimal(10,1) DEFAULT NULL,
  `urban_achievement_count` int DEFAULT NULL,
  `urban_achievement` decimal(10,1) DEFAULT NULL,
  `urban_difference` decimal(10,1) DEFAULT NULL,
  `hindu_achievement_count` int DEFAULT NULL,
  `hindu_achievement` decimal(10,1) DEFAULT NULL,
  `hindu_difference` decimal(10,1) DEFAULT NULL,
  `muslim_achievement_count` int DEFAULT NULL,
  `muslim_achievement` decimal(10,1) DEFAULT NULL,
  `muslim_difference` decimal(10,1) DEFAULT NULL,
  `religion_others_achievement_count` int DEFAULT NULL,
  `religion_others_achievement` decimal(10,1) DEFAULT NULL,
  `religion_others_difference` decimal(10,1) DEFAULT NULL,
  `general_obc_achievement_count` int DEFAULT NULL,
  `general_obc_achievement` decimal(10,1) DEFAULT NULL,
  `general_obc_difference` decimal(10,1) DEFAULT NULL,
  `sc_achievement_count` int DEFAULT NULL,
  `sc_achievement` decimal(10,1) DEFAULT NULL,
  `sc_difference` decimal(10,1) DEFAULT NULL,
  `st_achievement_count` int DEFAULT NULL,
  `st_achievement` decimal(10,1) DEFAULT NULL,
  `st_difference` decimal(10,1) DEFAULT NULL,
  `bjp_2020_ae` decimal(10,2) DEFAULT NULL,
  `jdu_2020_ae` decimal(10,2) DEFAULT NULL,
  `vsip_2020_ae` decimal(10,2) DEFAULT NULL,
  `hams_2020_ae` decimal(10,2) DEFAULT NULL,
  `inc_2020_ae` decimal(10,2) DEFAULT NULL,
  `rjd_2020_ae` decimal(10,2) DEFAULT NULL,
  `cpi_2020_ae` decimal(10,2) DEFAULT NULL,
  `cpiml_2020_ae` decimal(10,2) DEFAULT NULL,
  `cpim_2020_ae` decimal(10,2) DEFAULT NULL,
  `ljp_2020_ae` decimal(10,2) DEFAULT NULL,
  `others_2020_ae` decimal(10,2) DEFAULT NULL,
  `nota_2020_ae` decimal(10,2) DEFAULT NULL,
  `winner_2020_ae` varchar(50) DEFAULT NULL,
  `margin_2020_ae` decimal(10,2) DEFAULT NULL,
  `nda_2020_ae` decimal(10,2) DEFAULT NULL,
  `mgb_2020_ae` decimal(10,2) DEFAULT NULL,
  `others_alliance_2020_ae` decimal(10,2) DEFAULT NULL,
  `nota_alliance_2020_ae` decimal(10,2) DEFAULT NULL,
  `winner_alliance_2020_ae` varchar(100) DEFAULT NULL,
  `margin_alliance_2020_ae` decimal(10,2) DEFAULT NULL,
  `bjp_2024_pe` decimal(10,2) DEFAULT NULL,
  `jdu_2024_pe` decimal(10,2) DEFAULT NULL,
  `hams_2024_pe` decimal(10,2) DEFAULT NULL,
  `ljprv_2024_pe` decimal(10,2) DEFAULT NULL,
  `inc_2024_pe` decimal(10,2) DEFAULT NULL,
  `rjd_2024_pe` decimal(10,2) DEFAULT NULL,
  `cpi_2024_pe` decimal(10,2) DEFAULT NULL,
  `cpim_2024_pe` decimal(10,2) DEFAULT NULL,
  `cpiml_2024_pe` decimal(10,2) DEFAULT NULL,
  `vsip_2024_pe` decimal(10,2) DEFAULT NULL,
  `others_2024_pe` decimal(10,2) DEFAULT NULL,
  `nota_2024_pe` decimal(10,2) DEFAULT NULL,
  `winner_2024_pe` varchar(100) DEFAULT NULL,
  `margin_2024_pe` decimal(10,2) DEFAULT NULL,
  `nda_2024_pe` decimal(10,2) DEFAULT NULL,
  `mgb_2024_pe` decimal(10,2) DEFAULT NULL,
  `others_alliance_2024_pe` decimal(10,2) DEFAULT NULL,
  `nota_alliance_2024_pe` decimal(10,2) DEFAULT NULL,
  `winner_alliance_2024_pe` varchar(100) DEFAULT NULL,
  `margin_alliance_2024_pe` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_region_caste`
--

CREATE TABLE `master_region_caste` (
  `id` int NOT NULL,
  `region_code` int DEFAULT NULL,
  `caste_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `absoulte_caste` int DEFAULT NULL,
  `caste` decimal(10,1) DEFAULT NULL,
  `rank` int DEFAULT NULL,
  `caste_code` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `castecode` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `minsample` int DEFAULT NULL,
  `achievement_count` int DEFAULT NULL,
  `achievement` decimal(10,1) DEFAULT NULL,
  `difference` decimal(10,1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `qc_agency`
--

CREATE TABLE `qc_agency` (
  `id` int NOT NULL,
  `agency_name` varchar(100) DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `qc_user`
--

CREATE TABLE `qc_user` (
  `id` int NOT NULL,
  `qc_id` int NOT NULL,
  `name` varchar(60) NOT NULL,
  `mobile_number` varchar(10) NOT NULL,
  `audio` int NOT NULL DEFAULT '0',
  `gps` int NOT NULL DEFAULT '0',
  `tele` int NOT NULL DEFAULT '0',
  `clientaudiocheck` int NOT NULL DEFAULT '0',
  `agency_id` int DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `qc_user_ac_interviewer`
--

CREATE TABLE `qc_user_ac_interviewer` (
  `id` int NOT NULL,
  `ac_code` int NOT NULL,
  `interviewer_id` int NOT NULL,
  `qc_user_id` int NOT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `qc_web_form`
--

CREATE TABLE `qc_web_form` (
  `id` int NOT NULL,
  `interview_date` date DEFAULT NULL,
  `qc_id` int DEFAULT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `interviewer_id` int DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `agency_id` int DEFAULT NULL,
  `qc_agency_id` int DEFAULT NULL,
  `supervisor_id` int DEFAULT NULL,
  `mobile_no` varchar(10) DEFAULT NULL,
  `respondent_name` varchar(512) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `ac_code` int DEFAULT NULL,
  `ps_code` varchar(10) DEFAULT NULL,
  `qc_status` int DEFAULT NULL,
  `qc_sec1_q1` int DEFAULT NULL,
  `qc_sec1_q2` int DEFAULT NULL,
  `qc_sec1_q3` int DEFAULT NULL,
  `qc_sec1_q4` int DEFAULT NULL,
  `qc_sec1_q5` int DEFAULT NULL,
  `qc_sec1_q6` int DEFAULT NULL,
  `qc_sec1_q6_other` varchar(255) DEFAULT NULL,
  `qc_sec1_q7` int DEFAULT NULL,
  `qc_sec1_q8` int DEFAULT NULL,
  `qc_sec1_q9` int DEFAULT NULL,
  `qc_sec1_q10` int DEFAULT NULL,
  `generate_datetime` datetime DEFAULT NULL,
  `start_time` int DEFAULT NULL,
  `end_time` int DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `recording_file_fullurl` varchar(255) DEFAULT NULL,
  `status` tinyint NOT NULL DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `survey_setting`
--

CREATE TABLE `survey_setting` (
  `id` int NOT NULL,
  `form_id` int DEFAULT NULL,
  `audio_qc_form_id` int DEFAULT NULL,
  `project_name` varchar(512) DEFAULT NULL,
  `qc_theme` tinyint NOT NULL DEFAULT '1' COMMENT '1=light,2=dark',
  `client_theme` int NOT NULL DEFAULT '2' COMMENT '1=light,2=dark	',
  `pmt_theme` int NOT NULL DEFAULT '1' COMMENT '1=light,2=dark	',
  `quality_theme` int NOT NULL DEFAULT '1' COMMENT '1=light,2=dark	',
  `total_sample` int NOT NULL DEFAULT '0',
  `ac_sample` int NOT NULL DEFAULT '0',
  `pollingstation_sample` int NOT NULL DEFAULT '0',
  `pollingstation_overdraft_limit` int NOT NULL DEFAULT '0',
  `enumerator_sample` int NOT NULL DEFAULT '0',
  `survey_start_date` date DEFAULT NULL,
  `survey_end_date` date DEFAULT NULL,
  `pm_ids` varchar(255) DEFAULT NULL,
  `instance_loi` int DEFAULT '0',
  `instance_audio1` varchar(255) DEFAULT NULL,
  `instance_audio2` varchar(255) DEFAULT NULL,
  `instance_audio3` varchar(255) DEFAULT NULL,
  `quality_check_type` int NOT NULL DEFAULT '1' COMMENT '1=100%,2=50%',
  `crontab_id` varchar(255) DEFAULT NULL,
  `overachive_gender_male` int DEFAULT '0',
  `overachive_gender_female` int DEFAULT '0',
  `overachive_age_18_24` int DEFAULT '0',
  `overachive_age_25_34` int DEFAULT '0',
  `overachive_age_35_50` int DEFAULT '0',
  `overachive_age_50_above` int DEFAULT '0',
  `female_quota` int DEFAULT '0',
  `ps_cricle_radius` int DEFAULT '5000',
  `voice_broadcast_announcement_id` int DEFAULT NULL,
  `audio_re_qc_form_id` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `agency`
--
ALTER TABLE `agency`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `broadcast_log`
--
ALTER TABLE `broadcast_log`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `broadcast_log_detail`
--
ALTER TABLE `broadcast_log_detail`
  ADD PRIMARY KEY (`id`),
  ADD KEY `voice_broadcast_log_id` (`broadcast_log_id`,`call_report`);

--
-- Indexes for table `enumerator_progress`
--
ALTER TABLE `enumerator_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `device_id` (`device_id`,`interview_date`,`user_id`);

--
-- Indexes for table `enumerator_user`
--
ALTER TABLE `enumerator_user`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `instance`
--
ALTER TABLE `instance`
  ADD PRIMARY KEY (`server_id`);

--
-- Indexes for table `instance_audit`
--
ALTER TABLE `instance_audit`
  ADD PRIMARY KEY (`id`),
  ADD KEY `server_id` (`server_id`,`serial_no`);

--
-- Indexes for table `instance_data`
--
ALTER TABLE `instance_data`
  ADD PRIMARY KEY (`server_id`);

--
-- Indexes for table `interview`
--
ALTER TABLE `interview`
  ADD PRIMARY KEY (`server_id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`),
  ADD KEY `interviewer_id` (`interviewer_id`),
  ADD KEY `pc_id` (`pc_code`),
  ADD KEY `ps_id` (`ps_code`),
  ADD KEY `pc_code` (`pc_code`),
  ADD KEY `status_index` (`status`),
  ADD KEY `sttaus_social_cat` (`status`,`social_category`),
  ADD KEY `status_caste` (`status`,`caste`),
  ADD KEY `status_gender` (`status`,`gender`),
  ADD KEY `status_religion` (`status`,`religion`),
  ADD KEY `status_share_mobile_no` (`status`,`share_mobile_no`),
  ADD KEY `interview_date_index` (`interview_date`,`status`),
  ADD KEY `qc_qc_date` (`qc`),
  ADD KEY `server_id_ac_code_status_date` (`server_id`,`ac_code`,`status`,`interview_date`),
  ADD KEY `ac_id` (`ac_code`,`status`,`interview_date`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `supervisor_id` (`supervisor_id`),
  ADD KEY `district_code` (`district_code`);

--
-- Indexes for table `interview_history`
--
ALTER TABLE `interview_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `interviewer_id` (`interviewer_id`),
  ADD KEY `pc_id` (`pc_code`),
  ADD KEY `ps_id` (`ps_code`),
  ADD KEY `pc_code` (`pc_code`),
  ADD KEY `status_index` (`status`),
  ADD KEY `sttaus_social_cat` (`status`,`social_category`),
  ADD KEY `status_caste` (`status`,`caste`),
  ADD KEY `status_gender` (`status`,`gender`),
  ADD KEY `status_religion` (`status`,`religion`),
  ADD KEY `status_share_mobile_no` (`status`,`share_mobile_no`),
  ADD KEY `interview_date_index` (`interview_date`,`status`),
  ADD KEY `qc_qc_date` (`qc`),
  ADD KEY `server_id_ac_code_status_date` (`server_id`,`ac_code`,`status`,`interview_date`),
  ADD KEY `ac_id` (`ac_code`,`status`,`interview_date`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `supervisor_id` (`supervisor_id`),
  ADD KEY `district_code` (`district_code`);

--
-- Indexes for table `interview_kadence`
--
ALTER TABLE `interview_kadence`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_ac`
--
ALTER TABLE `master_ac`
  ADD PRIMARY KEY (`ac_code`);

--
-- Indexes for table `master_ac_caste`
--
ALTER TABLE `master_ac_caste`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_ac_caste_form`
--
ALTER TABLE `master_ac_caste_form`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_ac_progress`
--
ALTER TABLE `master_ac_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ac_code` (`ac_code`,`interview_date`,`ac_column`);

--
-- Indexes for table `master_district`
--
ALTER TABLE `master_district`
  ADD PRIMARY KEY (`district_code`);

--
-- Indexes for table `master_district_caste`
--
ALTER TABLE `master_district_caste`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_key_distribution`
--
ALTER TABLE `master_key_distribution`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `question_tag` (`distribution_column`);

--
-- Indexes for table `master_key_distribution_option`
--
ALTER TABLE `master_key_distribution_option`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_key_question`
--
ALTER TABLE `master_key_question`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `question_tag` (`question_tag`);

--
-- Indexes for table `master_key_question_group`
--
ALTER TABLE `master_key_question_group`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_key_question_option`
--
ALTER TABLE `master_key_question_option`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_pc`
--
ALTER TABLE `master_pc`
  ADD PRIMARY KEY (`pc_code`);

--
-- Indexes for table `master_pc_caste`
--
ALTER TABLE `master_pc_caste`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_polling_station`
--
ALTER TABLE `master_polling_station`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_polling_station_dynamic`
--
ALTER TABLE `master_polling_station_dynamic`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_region`
--
ALTER TABLE `master_region`
  ADD PRIMARY KEY (`region_code`);

--
-- Indexes for table `master_region_caste`
--
ALTER TABLE `master_region_caste`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `qc_agency`
--
ALTER TABLE `qc_agency`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `qc_user`
--
ALTER TABLE `qc_user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `qc_id` (`qc_id`);

--
-- Indexes for table `qc_user_ac_interviewer`
--
ALTER TABLE `qc_user_ac_interviewer`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `qc_web_form`
--
ALTER TABLE `qc_web_form`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `survey_setting`
--
ALTER TABLE `survey_setting`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `agency`
--
ALTER TABLE `agency`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `broadcast_log`
--
ALTER TABLE `broadcast_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `broadcast_log_detail`
--
ALTER TABLE `broadcast_log_detail`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enumerator_progress`
--
ALTER TABLE `enumerator_progress`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enumerator_user`
--
ALTER TABLE `enumerator_user`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `instance_audit`
--
ALTER TABLE `instance_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `interview_history`
--
ALTER TABLE `interview_history`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `interview_kadence`
--
ALTER TABLE `interview_kadence`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_ac_caste`
--
ALTER TABLE `master_ac_caste`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_ac_caste_form`
--
ALTER TABLE `master_ac_caste_form`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_ac_progress`
--
ALTER TABLE `master_ac_progress`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_district_caste`
--
ALTER TABLE `master_district_caste`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_key_distribution`
--
ALTER TABLE `master_key_distribution`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_key_distribution_option`
--
ALTER TABLE `master_key_distribution_option`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_key_question`
--
ALTER TABLE `master_key_question`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_key_question_group`
--
ALTER TABLE `master_key_question_group`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_key_question_option`
--
ALTER TABLE `master_key_question_option`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_pc_caste`
--
ALTER TABLE `master_pc_caste`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_polling_station`
--
ALTER TABLE `master_polling_station`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_polling_station_dynamic`
--
ALTER TABLE `master_polling_station_dynamic`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_region_caste`
--
ALTER TABLE `master_region_caste`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_agency`
--
ALTER TABLE `qc_agency`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_user`
--
ALTER TABLE `qc_user`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_user_ac_interviewer`
--
ALTER TABLE `qc_user_ac_interviewer`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_web_form`
--
ALTER TABLE `qc_web_form`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `survey_setting`
--
ALTER TABLE `survey_setting`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
