-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Sep 22, 2025 at 07:53 AM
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
-- Database: `fd_convergentview`
--

-- --------------------------------------------------------

--
-- Table structure for table `api_app_detail`
--

CREATE TABLE `api_app_detail` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL DEFAULT '0',
  `user_id` int NOT NULL,
  `token` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `imei_no` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `os_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `manufacturer_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `os_version` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `firebase_token` tinytext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `app_version` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `date_of_install` datetime NOT NULL,
  `date_of_uninstall` datetime DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `api_log`
--

CREATE TABLE `api_log` (
  `id` int NOT NULL,
  `app_id` int NOT NULL DEFAULT '0',
  `organization_id` int NOT NULL DEFAULT '0',
  `token` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT '0',
  `version_no` varchar(10) DEFAULT NULL,
  `imei_no` varchar(100) DEFAULT NULL,
  `ip` varchar(25) NOT NULL,
  `time` datetime NOT NULL,
  `request_body` text CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci,
  `request_params` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `query_params` text,
  `request_url` varchar(200) NOT NULL,
  `http_response_code` smallint NOT NULL DEFAULT '0',
  `api_response_status` smallint NOT NULL DEFAULT '0',
  `response` mediumtext,
  `created_at` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `auth_assignment`
--

CREATE TABLE `auth_assignment` (
  `item_name` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `user_id` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `created_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `auth_item`
--

CREATE TABLE `auth_item` (
  `name` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `type` int NOT NULL,
  `description` text CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci,
  `rule_name` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `data` text CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci,
  `created_at` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `auth_item_child`
--

CREATE TABLE `auth_item_child` (
  `parent` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `child` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `auth_rule`
--

CREATE TABLE `auth_rule` (
  `name` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `data` text CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci,
  `created_at` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cli_log`
--

CREATE TABLE `cli_log` (
  `id` int NOT NULL,
  `action_type` int DEFAULT NULL COMMENT '1=beforeAction,2=>afterAction',
  `module` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `action` varchar(512) DEFAULT NULL,
  `query_params` varchar(512) DEFAULT NULL,
  `result` mediumtext,
  `full_response` mediumtext,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `collect_login_log`
--

CREATE TABLE `collect_login_log` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `device_id` varchar(100) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `device_unique_id` varchar(100) DEFAULT NULL,
  `manufacturer_name` varchar(150) NOT NULL,
  `device_model` varchar(150) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `os_version` varchar(150) NOT NULL,
  `firebase_token` tinytext NOT NULL,
  `app_version` varchar(100) NOT NULL,
  `date_of_install` datetime NOT NULL,
  `date_of_uninstall` datetime DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `cronrequest`
--

CREATE TABLE `cronrequest` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(50) DEFAULT 'core',
  `module_name` varchar(150) DEFAULT NULL,
  `raw_sql` text,
  `cronrequest_command_id` int DEFAULT NULL,
  `planned_date` datetime DEFAULT NULL,
  `params` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci COMMENT 'Command Paramaters',
  `uploaded_file` varchar(255) DEFAULT NULL,
  `repatable` tinyint NOT NULL COMMENT 'yes or no',
  `parent_id` int DEFAULT NULL COMMENT 'if parent id is set then it will check if the cron is faild or completed this command only execute after parent cron request is complete and all input files will refrence to that file',
  `dependent_id` int DEFAULT NULL,
  `additional_info` varchar(255) DEFAULT NULL,
  `execute_start_at` int DEFAULT NULL,
  `compleation_per` int DEFAULT NULL,
  `execute_end_at` int DEFAULT NULL,
  `output` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci COMMENT 'Add Output while run this cron from actual route',
  `download_ready` tinyint NOT NULL DEFAULT '0',
  `download_filename` varchar(155) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `error` tinyint DEFAULT '0',
  `error_response` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `pid` int DEFAULT NULL,
  `email_to` varchar(1000) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1= In queue, 2 = In Progress, 3 = Failed, 10=Completed, 20=Cancelled',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cronrequest_command`
--

CREATE TABLE `cronrequest_command` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `cronrequest_type` int NOT NULL DEFAULT '10' COMMENT '1= Download Form Data,2=Custom Project Data Download, 10= Other Request	',
  `action_title` varchar(255) DEFAULT NULL,
  `action` varchar(512) DEFAULT NULL,
  `params` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `output_type` tinyint NOT NULL DEFAULT '0' COMMENT '1=No Output, 2= File Download',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1= Active,2 = Inactive',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `crontab`
--

CREATE TABLE `crontab` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `action` varchar(512) DEFAULT NULL,
  `params` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `cron_type` int DEFAULT NULL,
  `type_expression` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'Write Ubuntu Cron Tab Expression',
  `type_daily_at` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '0:0' COMMENT '	At Night 12',
  `type_weekly_day` tinyint(1) DEFAULT '1' COMMENT 'Default Monday',
  `type_weekly_at` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '0:0' COMMENT 'At Night 12',
  `run_type` tinyint NOT NULL DEFAULT '1' COMMENT 'onetimejob or run on until stop',
  `type_at` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '0:0' COMMENT 'Run Cron At Used This Column When Command Type is One Time Cron',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1= Running/Pending,2 = Inactive/Stoped',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `execute_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `crontab_log`
--

CREATE TABLE `crontab_log` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `crontab_id` int DEFAULT NULL,
  `crontab_object` mediumtext,
  `action` varchar(512) DEFAULT NULL,
  `params` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `error` tinyint(1) NOT NULL DEFAULT '0',
  `error_response` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `date` date DEFAULT NULL,
  `execute_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `firebase_notification_log`
--

CREATE TABLE `firebase_notification_log` (
  `id` int NOT NULL,
  `module` varchar(50) NOT NULL DEFAULT 'core',
  `firebase_token` tinytext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `title` varchar(500) DEFAULT NULL,
  `body` varchar(1000) DEFAULT NULL,
  `click_action` varchar(500) DEFAULT NULL,
  `sent_data` json NOT NULL,
  `message_id` tinytext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `response` json NOT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `status` int DEFAULT '0',
  `collect_login_log_id` int DEFAULT NULL,
  `user_id` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `form`
--

CREATE TABLE `form` (
  `id` int NOT NULL,
  `name` varchar(150) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `description` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `instance_id` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `xml_file` varchar(150) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `zip_file` varchar(150) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `draft_xml_file` varchar(150) DEFAULT NULL,
  `draft_zip_file` varchar(150) DEFAULT NULL,
  `version_number` bigint NOT NULL,
  `draft_version_number` bigint DEFAULT NULL,
  `last_form_create_id` int NOT NULL DEFAULT '0',
  `last_form_create_status` int NOT NULL DEFAULT '0',
  `backup_status` int NOT NULL DEFAULT '0',
  `s3_key` varchar(1000) DEFAULT NULL,
  `s3_upload_time` datetime DEFAULT NULL,
  `created_on` datetime DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `updated_on` datetime DEFAULT NULL,
  `last_xml_upload_datetime` datetime DEFAULT NULL,
  `last_mysql_parse_datetime` datetime DEFAULT NULL,
  `form_origin` tinyint NOT NULL DEFAULT '1',
  `xml_parsing` tinyint NOT NULL DEFAULT '0',
  `max_download` int NOT NULL DEFAULT '0',
  `max_download_with_media` int NOT NULL DEFAULT '0',
  `status` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `form_36_data`
--

CREATE TABLE `form_36_data` (
  `server_id` int NOT NULL,
  `form_id` int DEFAULT NULL,
  `form_version` bigint DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `server_time` varchar(19) DEFAULT NULL,
  `app_version` varchar(20) DEFAULT NULL,
  `app_sno` int DEFAULT NULL,
  `open_count` varchar(10) DEFAULT NULL,
  `duration` varchar(10) DEFAULT NULL,
  `duration_mins` varchar(10) DEFAULT NULL,
  `status` int DEFAULT '1',
  `serial_no` int DEFAULT NULL,
  `DeviceId` varchar(50) DEFAULT NULL,
  `StartTime` varchar(60) DEFAULT NULL,
  `EndTime` varchar(60) DEFAULT NULL,
  `form_name` varchar(50) DEFAULT NULL,
  `gp_seca` varchar(60) DEFAULT NULL,
  `state` varchar(60) DEFAULT NULL,
  `district` varchar(60) DEFAULT NULL,
  `block` varchar(60) DEFAULT NULL,
  `village` varchar(60) DEFAULT NULL,
  `location` varchar(60) DEFAULT NULL,
  `village_coordinates` varchar(60) DEFAULT NULL,
  `spd_distance` varchar(60) DEFAULT NULL,
  `distance` varchar(50) DEFAULT NULL,
  `meta` varchar(60) DEFAULT NULL,
  `audit` varchar(60) DEFAULT NULL,
  `rp_tolahs` varchar(60) DEFAULT NULL,
  `tolahs_count` varchar(60) DEFAULT NULL,
  `tolahs` varchar(60) DEFAULT NULL,
  `rp_microfinance` varchar(60) DEFAULT NULL,
  `microfinance_num` varchar(60) DEFAULT NULL,
  `microfinance` varchar(60) DEFAULT NULL,
  `gp_microfinance` varchar(60) DEFAULT NULL,
  `moneylenders_name10` varchar(60) DEFAULT NULL,
  `moneylenders_name9` varchar(60) DEFAULT NULL,
  `moneylenders_name8` varchar(60) DEFAULT NULL,
  `moneylenders_name7` varchar(60) DEFAULT NULL,
  `moneylenders_name6` varchar(60) DEFAULT NULL,
  `moneylenders_name5` varchar(60) DEFAULT NULL,
  `moneylenders_name4` varchar(60) DEFAULT NULL,
  `moneylenders_name3` varchar(60) DEFAULT NULL,
  `moneylenders_name2` varchar(60) DEFAULT NULL,
  `moneylenders_name1` varchar(60) DEFAULT NULL,
  `moneylenders_name` varchar(60) DEFAULT NULL,
  `spd_moneylenders_name` varchar(60) DEFAULT NULL,
  `gps` varchar(50) DEFAULT NULL,
  `gps_lat` decimal(10,8) DEFAULT NULL,
  `gps_lng` decimal(10,8) DEFAULT NULL,
  `gps_accuracy` decimal(7,1) DEFAULT NULL,
  `KEY` varchar(100) DEFAULT NULL,
  `PARENT_KEY` varchar(100) DEFAULT NULL,
  `KEY-data` varchar(60) DEFAULT NULL,
  `KEY-rp_microfinance` varchar(60) DEFAULT NULL,
  `KEY-rp_tolahs` varchar(60) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `form_36_rp_microfinance`
--

CREATE TABLE `form_36_rp_microfinance` (
  `id` int NOT NULL,
  `server_id` int NOT NULL,
  `repeat_data_id` int DEFAULT NULL,
  `status` int DEFAULT '1',
  `serial_no` int DEFAULT NULL,
  `spd_microfinance` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `microfinance_distance` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `microfinance_distance_m` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `microfinance_visits` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `microfinance_distance_km` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `KEY` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `PARENT_KEY` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `KEY-rp_microfinance` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `form_36_rp_tolahs`
--

CREATE TABLE `form_36_rp_tolahs` (
  `id` int NOT NULL,
  `server_id` int NOT NULL,
  `repeat_data_id` int DEFAULT NULL,
  `status` int DEFAULT '1',
  `serial_no` int DEFAULT NULL,
  `spd_tolahs` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tolahs_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tolahs_distance` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tolahs_distance_m` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tolahs_hh_name` int DEFAULT NULL,
  `tolahs_hh_population` int DEFAULT NULL,
  `tolahs_distance_km` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `KEY` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `PARENT_KEY` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `KEY-rp_tolahs` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `form_dynamic_table`
--

CREATE TABLE `form_dynamic_table` (
  `id` int NOT NULL,
  `form_id` int NOT NULL,
  `organization_id` int NOT NULL,
  `csv_name` varchar(65) DEFAULT NULL,
  `csv_column` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `sql_view_table` varchar(65) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `form_history`
--

CREATE TABLE `form_history` (
  `id` int NOT NULL,
  `parent_id` int NOT NULL DEFAULT '0',
  `name` varchar(150) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `description` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `instance_id` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `xml_file` varchar(150) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `zip_file` varchar(150) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `draft_xml_file` varchar(150) DEFAULT NULL,
  `draft_zip_file` varchar(150) DEFAULT NULL,
  `version_number` bigint NOT NULL,
  `draft_version_number` bigint DEFAULT NULL,
  `last_form_create_id` int NOT NULL DEFAULT '0',
  `last_form_create_status` int NOT NULL DEFAULT '0',
  `backup_status` int NOT NULL DEFAULT '0',
  `s3_key` varchar(1000) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `s3_upload_time` datetime DEFAULT NULL,
  `created_on` datetime DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `updated_on` datetime DEFAULT NULL,
  `form_origin` tinyint NOT NULL DEFAULT '1',
  `xml_parsing` tinyint NOT NULL DEFAULT '0',
  `max_download` int NOT NULL DEFAULT '0',
  `max_download_with_media` int NOT NULL DEFAULT '0',
  `status` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `form_instance`
--

CREATE TABLE `form_instance` (
  `id` int NOT NULL,
  `form_id` int NOT NULL,
  `form_version` bigint DEFAULT NULL,
  `project_id` int NOT NULL,
  `instance_id` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `instance_name` varchar(512) DEFAULT NULL,
  `instance_file_size` int NOT NULL,
  `user_id` int NOT NULL,
  `user_ip` int UNSIGNED NOT NULL,
  `device_id` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL DEFAULT '',
  `app_id` varchar(20) NOT NULL,
  `app_version` int DEFAULT NULL,
  `app_instance_id` int NOT NULL DEFAULT '0',
  `instance_uuid` varchar(255) NOT NULL,
  `attachments` int NOT NULL,
  `is_audit` tinyint(1) NOT NULL DEFAULT '0',
  `elasticsearch` int NOT NULL DEFAULT '0',
  `s3_key` varchar(1000) DEFAULT '',
  `s3_upload_time` datetime DEFAULT NULL,
  `create_by` int NOT NULL,
  `create_on` datetime NOT NULL,
  `create_on_local_time` datetime DEFAULT NULL,
  `update_by` int NOT NULL,
  `update_on` datetime NOT NULL,
  `timezone_from_api` varchar(100) DEFAULT NULL,
  `status` tinyint NOT NULL,
  `draft_submission` int DEFAULT '0',
  `cron_for_create_on_localtime` tinyint(1) NOT NULL DEFAULT '0',
  `xml_parsing` tinyint(1) NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `form_instance_attachment_details`
--

CREATE TABLE `form_instance_attachment_details` (
  `id` int NOT NULL,
  `form_id` int NOT NULL,
  `instance_id` int NOT NULL,
  `attachment_size` int NOT NULL,
  `attachment_type` varchar(255) NOT NULL,
  `s3_key` varchar(1000) NOT NULL,
  `s3_upload_time` datetime DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `create_on` datetime NOT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `form_instance_change_data`
--

CREATE TABLE `form_instance_change_data` (
  `id` int NOT NULL,
  `file_id` int DEFAULT NULL,
  `csv_row` int DEFAULT NULL,
  `form_id` int DEFAULT NULL,
  `oldstatus` int DEFAULT NULL,
  `server_id` int DEFAULT NULL,
  `newstatus` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `form_instance_change_history`
--

CREATE TABLE `form_instance_change_history` (
  `id` int NOT NULL,
  `form_id` int DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `change_type` int DEFAULT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `rows` int DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `form_structure`
--

CREATE TABLE `form_structure` (
  `id` int NOT NULL,
  `form_id` int NOT NULL,
  `nodeset` varchar(255) CHARACTER SET latin1 COLLATE latin1_general_cs NOT NULL,
  `tag` varchar(100) DEFAULT NULL,
  `question_type` varchar(100) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL DEFAULT '',
  `instance_count_no` int NOT NULL,
  `hide` tinyint(1) NOT NULL DEFAULT '0',
  `note` varchar(100) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `instance`
--

CREATE TABLE `instance` (
  `serial_no` int DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `form_id` int DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `server_time` varchar(19) DEFAULT NULL,
  `app_version` int DEFAULT NULL,
  `app_sno` int DEFAULT NULL,
  `open_count` varchar(10) DEFAULT NULL,
  `duration` varchar(10) DEFAULT NULL,
  `duration_mins` varchar(10) DEFAULT NULL,
  `attachments` int DEFAULT NULL,
  `DeviceId` varchar(24) DEFAULT NULL,
  `StartTime` varchar(29) DEFAULT NULL,
  `EndTime` varchar(29) DEFAULT NULL,
  `form_name` varchar(10) DEFAULT NULL,
  `gp_sec_a` varchar(10) DEFAULT NULL,
  `spd_sec_a_iden` varchar(10) DEFAULT NULL,
  `zone_code` varchar(10) DEFAULT NULL,
  `zone_name` varchar(15) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `ac_code` varchar(4) DEFAULT NULL,
  `ac_name` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `pc_name` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `pc_code` int DEFAULT NULL,
  `ps_code` int DEFAULT NULL,
  `district_name` varchar(15) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `district_code` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `region_name` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `region_code` int DEFAULT NULL,
  `mla_name` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `survey_date` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `lot_no` varchar(10) DEFAULT NULL,
  `ps_name` varchar(7) DEFAULT NULL,
  `locality` int DEFAULT NULL,
  `spd_int_name` varchar(10) DEFAULT NULL,
  `int_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `int_id` int DEFAULT NULL,
  `spd_sup_name` varchar(10) DEFAULT NULL,
  `sup_name` varchar(10) DEFAULT NULL,
  `sup_id` varchar(10) DEFAULT NULL,
  `consent_info` varchar(10) DEFAULT NULL,
  `consent` int DEFAULT NULL,
  `resp_age` int DEFAULT NULL,
  `resp_registered_voter` int DEFAULT NULL,
  `resp_gender` int DEFAULT NULL,
  `resp_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `resp_mobile` varchar(10) DEFAULT NULL,
  `end_gp_sec_a` varchar(10) DEFAULT NULL,
  `gp_sec_b` varchar(10) DEFAULT NULL,
  `b1` int DEFAULT NULL,
  `gp_sec_c` varchar(10) DEFAULT NULL,
  `c1` varchar(10) DEFAULT NULL,
  `c1_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `c2` varchar(10) DEFAULT NULL,
  `c2_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `c3` int DEFAULT NULL,
  `c3_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gp_sec_d` varchar(10) DEFAULT NULL,
  `d1` int DEFAULT NULL,
  `d1_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `d2` varchar(10) DEFAULT NULL,
  `d2_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `d3_1` int DEFAULT NULL,
  `d3_2` int DEFAULT NULL,
  `d3_3` int DEFAULT NULL,
  `d3_4` int DEFAULT NULL,
  `d3_5` int DEFAULT NULL,
  `d3_6` int DEFAULT NULL,
  `d3_7` int DEFAULT NULL,
  `d3_8` int DEFAULT NULL,
  `d3_9` int DEFAULT NULL,
  `d3_10` int DEFAULT NULL,
  `d3_11` int DEFAULT NULL,
  `d3_12` int DEFAULT NULL,
  `d3_13` int DEFAULT NULL,
  `d3_14` int DEFAULT NULL,
  `d3_15` int DEFAULT NULL,
  `d3_16` int DEFAULT NULL,
  `d3_17` int DEFAULT NULL,
  `d3_18` int DEFAULT NULL,
  `d3_19` int DEFAULT NULL,
  `d3_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `d4` int DEFAULT NULL,
  `gp_e` varchar(10) DEFAULT NULL,
  `e1` int DEFAULT NULL,
  `e2` int DEFAULT NULL,
  `spd_e4` varchar(10) DEFAULT NULL,
  `e4` varchar(10) DEFAULT NULL,
  `e4_1` int DEFAULT NULL,
  `e4_2` int DEFAULT NULL,
  `e4_3` int DEFAULT NULL,
  `e4_4` int DEFAULT NULL,
  `e4_5` int DEFAULT NULL,
  `e5_1` int DEFAULT NULL,
  `e5_2` int DEFAULT NULL,
  `e5_3` int DEFAULT NULL,
  `e5_4` int DEFAULT NULL,
  `e5_5` int DEFAULT NULL,
  `e5_6` int DEFAULT NULL,
  `e5_7` int DEFAULT NULL,
  `e5_8` int DEFAULT NULL,
  `e5_9` int DEFAULT NULL,
  `e5_10` int DEFAULT NULL,
  `e5_11` int DEFAULT NULL,
  `e5_12` int DEFAULT NULL,
  `e5_13` int DEFAULT NULL,
  `e5_14` int DEFAULT NULL,
  `e5_15` int DEFAULT NULL,
  `e5_16` int DEFAULT NULL,
  `e5_17` int DEFAULT NULL,
  `e5_18` int DEFAULT NULL,
  `e5_19` int DEFAULT NULL,
  `e5_20` int DEFAULT NULL,
  `e5_21` int DEFAULT NULL,
  `e5_22` int DEFAULT NULL,
  `e5_23` int DEFAULT NULL,
  `e5_24` int DEFAULT NULL,
  `e5_25` int DEFAULT NULL,
  `e5_26` int DEFAULT NULL,
  `e5_27` int DEFAULT NULL,
  `e5_28` int DEFAULT NULL,
  `e5_29` int DEFAULT NULL,
  `e5_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `e6_1` int DEFAULT NULL,
  `e6_2` int DEFAULT NULL,
  `e6_3` int DEFAULT NULL,
  `e6_4` int DEFAULT NULL,
  `e6_5` int DEFAULT NULL,
  `e6_6` int DEFAULT NULL,
  `e6_7` int DEFAULT NULL,
  `e6_8` int DEFAULT NULL,
  `e6_9` int DEFAULT NULL,
  `e6_10` int DEFAULT NULL,
  `e6_11` int DEFAULT NULL,
  `e6_12` int DEFAULT NULL,
  `e6_13` int DEFAULT NULL,
  `e6_14` int DEFAULT NULL,
  `e6_15` int DEFAULT NULL,
  `e6_17` int DEFAULT NULL,
  `e6_18` int DEFAULT NULL,
  `e6_19` int DEFAULT NULL,
  `e6_20` int DEFAULT NULL,
  `e6_21` int DEFAULT NULL,
  `e6_22` int DEFAULT NULL,
  `e6_23` int DEFAULT NULL,
  `e6_24` int DEFAULT NULL,
  `e6_25` int DEFAULT NULL,
  `e6_26` int DEFAULT NULL,
  `e6_27` int DEFAULT NULL,
  `e6_28` int DEFAULT NULL,
  `e6_29` int DEFAULT NULL,
  `e6_30` int DEFAULT NULL,
  `e6_31` int DEFAULT NULL,
  `e6_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gp_f` varchar(10) DEFAULT NULL,
  `f1` int DEFAULT NULL,
  `f1_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `f2` int DEFAULT NULL,
  `f3` int DEFAULT NULL,
  `e3` int DEFAULT NULL,
  `f4` int DEFAULT NULL,
  `f4_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gp_g` varchar(10) DEFAULT NULL,
  `g1` varchar(10) DEFAULT NULL,
  `g1_1_1` int DEFAULT NULL,
  `g1_1_2` int DEFAULT NULL,
  `g1_1_3` int DEFAULT NULL,
  `g1_1_4` int DEFAULT NULL,
  `g1_1_5` int DEFAULT NULL,
  `g1_1_6` int DEFAULT NULL,
  `g1_1_7` int DEFAULT NULL,
  `g1_1_8` int DEFAULT NULL,
  `g1_1_9` int DEFAULT NULL,
  `g1_1_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `g1_2_1` int DEFAULT NULL,
  `g1_2_2` int DEFAULT NULL,
  `g1_2_3` int DEFAULT NULL,
  `g1_2_4` int DEFAULT NULL,
  `g1_2_5` int DEFAULT NULL,
  `g1_2_6` int DEFAULT NULL,
  `g1_2_7` int DEFAULT NULL,
  `g1_2_8` int DEFAULT NULL,
  `g1_2_9` int DEFAULT NULL,
  `g1_2_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `g1_3_1` int DEFAULT NULL,
  `g1_3_2` int DEFAULT NULL,
  `g1_3_3` int DEFAULT NULL,
  `g1_3_4` int DEFAULT NULL,
  `g1_3_5` int DEFAULT NULL,
  `g1_3_6` int DEFAULT NULL,
  `g1_3_7` int DEFAULT NULL,
  `g1_3_8` int DEFAULT NULL,
  `g1_3_9` int DEFAULT NULL,
  `g1_3_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `g1_4_1` int DEFAULT NULL,
  `g1_4_2` int DEFAULT NULL,
  `g1_4_3` int DEFAULT NULL,
  `g1_4_4` int DEFAULT NULL,
  `g1_4_5` int DEFAULT NULL,
  `g1_4_6` int DEFAULT NULL,
  `g1_4_7` int DEFAULT NULL,
  `g1_4_8` int DEFAULT NULL,
  `g1_4_9` int DEFAULT NULL,
  `g1_4_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `g1_5_1` int DEFAULT NULL,
  `g1_5_2` int DEFAULT NULL,
  `g1_5_3` int DEFAULT NULL,
  `g1_5_4` int DEFAULT NULL,
  `g1_5_5` int DEFAULT NULL,
  `g1_5_6` int DEFAULT NULL,
  `g1_5_7` int DEFAULT NULL,
  `g1_5_8` int DEFAULT NULL,
  `g1_5_9` int DEFAULT NULL,
  `g1_5_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `g1_6_1` int DEFAULT NULL,
  `g1_6_2` int DEFAULT NULL,
  `g1_6_3` int DEFAULT NULL,
  `g1_6_4` int DEFAULT NULL,
  `g1_6_5` int DEFAULT NULL,
  `g1_6_6` int DEFAULT NULL,
  `g1_6_7` int DEFAULT NULL,
  `g1_6_8` int DEFAULT NULL,
  `g1_6_9` int DEFAULT NULL,
  `g1_6_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `g1_7_1` int DEFAULT NULL,
  `g1_7_2` int DEFAULT NULL,
  `g1_7_3` int DEFAULT NULL,
  `g1_7_4` int DEFAULT NULL,
  `g1_7_5` int DEFAULT NULL,
  `g1_7_6` int DEFAULT NULL,
  `g1_7_7` int DEFAULT NULL,
  `g1_7_8` int DEFAULT NULL,
  `g1_7_9` int DEFAULT NULL,
  `g1_7_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `g1_8_1` int DEFAULT NULL,
  `g1_8_2` int DEFAULT NULL,
  `g1_8_3` int DEFAULT NULL,
  `g1_8_4` int DEFAULT NULL,
  `g1_8_5` int DEFAULT NULL,
  `g1_8_6` int DEFAULT NULL,
  `g1_8_7` int DEFAULT NULL,
  `g1_8_8` int DEFAULT NULL,
  `g1_8_9` int DEFAULT NULL,
  `g1_8_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gp_l` varchar(10) DEFAULT NULL,
  `resp_religion` int DEFAULT NULL,
  `resp_religion_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `resp_social_cat` int DEFAULT NULL,
  `resp_caste_jati` int DEFAULT NULL,
  `resp_caste_jati_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `resp_education` int DEFAULT NULL,
  `resp_occupation` int DEFAULT NULL,
  `resp_occupation_oth` varchar(110) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `gp_m` varchar(10) DEFAULT NULL,
  `thanks_future` int DEFAULT NULL,
  `member_volu` int DEFAULT NULL,
  `res_party` varchar(4) DEFAULT NULL,
  `gps` varchar(47) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_ac`
--

CREATE TABLE `master_ac` (
  `district_code` int DEFAULT NULL,
  `district_name` varchar(17) DEFAULT NULL,
  `zone_code` int DEFAULT NULL,
  `zone_name` varchar(20) DEFAULT NULL,
  `region_code` int DEFAULT NULL,
  `region_name` varchar(20) DEFAULT NULL,
  `pc_code` int DEFAULT NULL,
  `pc_name` varchar(17) DEFAULT NULL,
  `ac_code` int NOT NULL,
  `ac_name` varchar(21) DEFAULT NULL,
  `agency_id` int DEFAULT NULL,
  `male` decimal(3,1) DEFAULT NULL,
  `female` decimal(3,1) DEFAULT NULL,
  `others` decimal(2,1) DEFAULT NULL,
  `total_electorate` int DEFAULT NULL,
  `rural` decimal(4,1) DEFAULT NULL,
  `urban` decimal(4,1) DEFAULT NULL,
  `sc` decimal(3,1) DEFAULT NULL,
  `st` decimal(3,1) DEFAULT NULL,
  `general_obc` decimal(3,1) DEFAULT NULL,
  `hindu` decimal(4,1) DEFAULT NULL,
  `muslim` decimal(4,1) DEFAULT NULL,
  `christian` decimal(4,1) DEFAULT NULL,
  `sikh` decimal(3,1) DEFAULT NULL,
  `buddhist` decimal(3,1) DEFAULT NULL,
  `jain` decimal(4,1) DEFAULT NULL,
  `religion_others` decimal(4,1) DEFAULT NULL,
  `religion_not_stated` decimal(3,1) DEFAULT NULL,
  `age_18_24` decimal(10,1) DEFAULT NULL,
  `age_25_34` decimal(10,1) DEFAULT NULL,
  `age_35_50` decimal(10,1) DEFAULT NULL,
  `age_50_above` decimal(10,1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_country`
--

CREATE TABLE `master_country` (
  `id` int NOT NULL,
  `country_code` char(2) NOT NULL DEFAULT '',
  `country_name` varchar(45) NOT NULL DEFAULT '',
  `currency_code` char(3) DEFAULT NULL,
  `north` varchar(30) DEFAULT NULL,
  `south` varchar(30) DEFAULT NULL,
  `east` varchar(30) DEFAULT NULL,
  `west` varchar(30) DEFAULT NULL,
  `areaindqkm` varchar(20) DEFAULT NULL,
  `languages` varchar(100) DEFAULT NULL,
  `geonameId` int DEFAULT NULL,
  `status` tinyint(1) NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `master_district`
--

CREATE TABLE `master_district` (
  `id` int NOT NULL,
  `master_state_id` int NOT NULL,
  `district_code` int NOT NULL,
  `district_name` varchar(255) NOT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_language`
--

CREATE TABLE `master_language` (
  `language_tag` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Language Short Code (en,hi)',
  `language_title_en` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Language Name in English',
  `language_title` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Language Name',
  `enable_for_vendor` int DEFAULT '0',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_state`
--

CREATE TABLE `master_state` (
  `id` int NOT NULL,
  `state_code` int NOT NULL,
  `state_name` varchar(255) NOT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `master_timezone`
--

CREATE TABLE `master_timezone` (
  `id` int NOT NULL,
  `timezone` varchar(255) NOT NULL,
  `gmt` text NOT NULL,
  `offset` varchar(10) NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `organization`
--

CREATE TABLE `organization` (
  `id` int NOT NULL,
  `name` varchar(150) NOT NULL,
  `name_slug` varchar(180) NOT NULL,
  `country_id` int DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `logo` varchar(150) DEFAULT NULL,
  `timezone` varchar(255) NOT NULL DEFAULT 'UTC',
  `timezone_offset` varchar(15) NOT NULL DEFAULT '+00:00',
  `organization_type` tinyint NOT NULL DEFAULT '1' COMMENT '1=Normal Fieldata;2=BCTA Impactlab',
  `main_theme` tinyint(1) NOT NULL DEFAULT '1',
  `google_tag_id` varchar(50) DEFAULT NULL,
  `google_javaScript_api_key` varchar(50) DEFAULT NULL,
  `create_by` int NOT NULL,
  `create_on` datetime NOT NULL,
  `update_by` int NOT NULL,
  `update_on` datetime NOT NULL,
  `status` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `organization_limit`
--

CREATE TABLE `organization_limit` (
  `id` int NOT NULL,
  `no_of_active_form` int NOT NULL,
  `no_of_instance_per_form` int NOT NULL,
  `no_of_user` int NOT NULL,
  `no_of_instance_per_month` int NOT NULL,
  `no_of_instance_per_day` int NOT NULL,
  `size_of_attachements_per_form` int NOT NULL,
  `no_of_attachements_per_form` int NOT NULL,
  `organization_id` int NOT NULL,
  `package` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `portal`
--

CREATE TABLE `portal` (
  `id` int NOT NULL,
  `portal_group` varchar(30) DEFAULT NULL,
  `module_id` varchar(123) NOT NULL,
  `title` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `level` tinyint(1) NOT NULL COMMENT '1=org_level,2=project_level,3=form_level',
  `org_id` int NOT NULL,
  `project_id` int NOT NULL,
  `form_id` int NOT NULL,
  `order_weight` int NOT NULL,
  `show_menu` tinyint NOT NULL DEFAULT '1',
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `portal_user`
--

CREATE TABLE `portal_user` (
  `id` int NOT NULL,
  `portal_id` int NOT NULL,
  `org_id` int NOT NULL,
  `user_id` int NOT NULL,
  `default_after_login` tinyint NOT NULL DEFAULT '0',
  `access_basic_portal` tinyint NOT NULL DEFAULT '0',
  `show_menu` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `project`
--

CREATE TABLE `project` (
  `id` int NOT NULL,
  `project_name` varchar(100) NOT NULL,
  `organization_id` int NOT NULL,
  `description` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `public` tinyint(1) NOT NULL,
  `strictmode` tinyint(1) NOT NULL,
  `category` tinyint(1) NOT NULL,
  `favourite` tinyint(1) NOT NULL,
  `duration` varchar(100) CHARACTER SET latin1 COLLATE latin1_swedish_ci DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `status` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log`
--

CREATE TABLE `qc_cloud_tele_api_log` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `call_id` varchar(15) DEFAULT NULL COMMENT 'Call ID for Fetch Data',
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_072023`
--

CREATE TABLE `qc_cloud_tele_api_log_072023` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_2022`
--

CREATE TABLE `qc_cloud_tele_api_log_2022` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_197001`
--

CREATE TABLE `qc_cloud_tele_api_log_197001` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `call_id` varchar(15) DEFAULT NULL COMMENT 'Call ID for Fetch Data',
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202308`
--

CREATE TABLE `qc_cloud_tele_api_log_202308` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202309`
--

CREATE TABLE `qc_cloud_tele_api_log_202309` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202310`
--

CREATE TABLE `qc_cloud_tele_api_log_202310` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202311`
--

CREATE TABLE `qc_cloud_tele_api_log_202311` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202312`
--

CREATE TABLE `qc_cloud_tele_api_log_202312` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202401`
--

CREATE TABLE `qc_cloud_tele_api_log_202401` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202402`
--

CREATE TABLE `qc_cloud_tele_api_log_202402` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202404`
--

CREATE TABLE `qc_cloud_tele_api_log_202404` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `call_id` varchar(15) DEFAULT NULL COMMENT 'Call ID for Fetch Data',
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202405`
--

CREATE TABLE `qc_cloud_tele_api_log_202405` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `call_id` varchar(15) DEFAULT NULL COMMENT 'Call ID for Fetch Data',
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `qc_cloud_tele_api_log_202406`
--

CREATE TABLE `qc_cloud_tele_api_log_202406` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `project_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `qc_form_name` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `server_id` int NOT NULL,
  `tele_caller_id` int DEFAULT NULL,
  `tele_caller_mobile_number` varchar(10) DEFAULT NULL,
  `customernumber` varchar(20) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `service_userid` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `response` mediumtext,
  `request_time` int DEFAULT NULL,
  `request_date` date DEFAULT NULL,
  `callid` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `call_id` varchar(15) DEFAULT NULL COMMENT 'Call ID for Fetch Data',
  `did` varchar(255) DEFAULT NULL,
  `cType` varchar(255) DEFAULT NULL,
  `CTC` mediumtext,
  `ivrSTime` datetime DEFAULT NULL,
  `ivrETime` datetime DEFAULT NULL,
  `ivrDuration` int DEFAULT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `cNumber` varchar(255) DEFAULT NULL,
  `masterNumCTC` varchar(255) DEFAULT NULL,
  `masterAgent` int DEFAULT NULL,
  `masterAgentNumber` varchar(255) DEFAULT NULL,
  `masterGroupId` int DEFAULT NULL,
  `talkDuration` int DEFAULT NULL,
  `agentOnCallDuration` int DEFAULT NULL,
  `firstAttended` varchar(255) DEFAULT NULL,
  `firstAnswerTime` datetime DEFAULT NULL,
  `lastHangupTime` datetime DEFAULT NULL,
  `lastFirstDuration` int DEFAULT NULL,
  `custAnswerSTime` datetime DEFAULT NULL,
  `custAnswerETime` datetime DEFAULT NULL,
  `custAnswerDuration` int DEFAULT NULL,
  `callStatus` int DEFAULT NULL,
  `ivrExecuteFlow` varchar(255) DEFAULT NULL,
  `HangupBySourceDetected` int DEFAULT NULL,
  `forward` varchar(255) DEFAULT NULL,
  `totalHoldDuration` int DEFAULT NULL,
  `totalCreditsUsed` mediumtext,
  `ivrIdArr` mediumtext,
  `aAnsH` mediumtext,
  `aH` mediumtext,
  `nH` mediumtext,
  `recordings` mediumtext,
  `recording_file` varchar(1000) DEFAULT NULL,
  `revording_file_fullurl` varchar(1000) DEFAULT NULL,
  `cliArr` mediumtext,
  `aHDetail` mediumtext,
  `nHDetail` mediumtext,
  `full_response` mediumtext,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `session`
--

CREATE TABLE `session` (
  `id` char(40) NOT NULL,
  `expire` int DEFAULT NULL,
  `data` blob
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `team`
--

CREATE TABLE `team` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `team_name` varchar(255) DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `team_manager_user_id` int DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `id` int NOT NULL,
  `username` varchar(255) NOT NULL,
  `first_name` varchar(150) NOT NULL,
  `last_name` varchar(150) NOT NULL,
  `token_key` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(60) DEFAULT NULL,
  `auth_key` varchar(32) NOT NULL,
  `confirmed_at` int DEFAULT NULL,
  `unconfirmed_email` varchar(255) DEFAULT NULL,
  `verification_token` varchar(255) DEFAULT NULL,
  `password_reset_token` varchar(255) DEFAULT NULL,
  `blocked_at` int DEFAULT NULL,
  `cascade_at` int DEFAULT NULL,
  `registration_ip` varchar(45) DEFAULT NULL,
  `created_at` int NOT NULL,
  `updated_at` int NOT NULL,
  `flags` int NOT NULL DEFAULT '0',
  `password_digest` varchar(100) DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `password_update_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `user_form`
--

CREATE TABLE `user_form` (
  `id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `form_id` int DEFAULT NULL,
  `data_submit` tinyint(1) NOT NULL DEFAULT '0',
  `draft_form_access` int DEFAULT '0',
  `psu_code` bigint DEFAULT NULL,
  `param1` varchar(512) DEFAULT NULL,
  `param2` varchar(512) DEFAULT NULL,
  `param3` varchar(512) DEFAULT NULL,
  `param4` varchar(512) DEFAULT NULL,
  `created_by` int NOT NULL,
  `create_on` datetime NOT NULL,
  `updated_by` int NOT NULL,
  `update_on` datetime NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `user_log`
--

CREATE TABLE `user_log` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `session_id` varchar(100) NOT NULL,
  `ip` varchar(20) NOT NULL,
  `logintime` int NOT NULL,
  `lastactivetime` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `user_organization`
--

CREATE TABLE `user_organization` (
  `id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `organization_id` int DEFAULT NULL,
  `admin` tinyint(1) NOT NULL DEFAULT '0',
  `create_project` tinyint(1) NOT NULL DEFAULT '0',
  `manage_projects` tinyint(1) NOT NULL DEFAULT '0',
  `create_user` tinyint(1) NOT NULL DEFAULT '0',
  `manage_users` tinyint(1) NOT NULL DEFAULT '0',
  `enumerator` int NOT NULL DEFAULT '0',
  `form_data` tinyint(1) NOT NULL DEFAULT '0',
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `user_profile`
--

CREATE TABLE `user_profile` (
  `user_id` int NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `public_email` varchar(255) DEFAULT NULL,
  `gravatar_email` varchar(255) DEFAULT NULL,
  `gravatar_id` varchar(32) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `bio` text,
  `phone_number` varchar(10) DEFAULT NULL,
  `google_source_id` varchar(255) DEFAULT NULL,
  `google_avatar` text,
  `google_name` varchar(512) DEFAULT NULL,
  `is_enumerator` int DEFAULT '0',
  `default_login_route` varchar(512) DEFAULT NULL,
  `unique_device` tinyint(1) NOT NULL DEFAULT '1',
  `enumerator_web_dashboard` tinyint(1) NOT NULL DEFAULT '0',
  `can_change_password` tinyint DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

-- --------------------------------------------------------

--
-- Table structure for table `user_project`
--

CREATE TABLE `user_project` (
  `id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `project_manager` tinyint(1) NOT NULL DEFAULT '0',
  `user_manager` tinyint(1) NOT NULL DEFAULT '0',
  `form_manager` tinyint(1) NOT NULL DEFAULT '0',
  `data_edit` tinyint(1) NOT NULL DEFAULT '0',
  `data_view` tinyint(1) NOT NULL DEFAULT '0',
  `data_download` tinyint(1) NOT NULL DEFAULT '0',
  `data_submit` tinyint(1) NOT NULL DEFAULT '0',
  `form_rows_count` tinyint(1) NOT NULL DEFAULT '0',
  `created_by` int NOT NULL,
  `create_on` datetime NOT NULL,
  `updated_by` int NOT NULL,
  `update_on` datetime NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `user_team`
--

CREATE TABLE `user_team` (
  `id` int NOT NULL,
  `organization_id` int DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `data_submit` tinyint(1) NOT NULL DEFAULT '0',
  `created_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `vendor_registration`
--

CREATE TABLE `vendor_registration` (
  `id` int NOT NULL,
  `first_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(10) NOT NULL,
  `initial_password` varchar(255) NOT NULL,
  `user_id` int DEFAULT NULL,
  `gender` int DEFAULT NULL,
  `age` int DEFAULT NULL,
  `preferred_language_1` varchar(10) DEFAULT NULL,
  `preferred_language_2` varchar(10) DEFAULT NULL,
  `preferred_language_3` varchar(10) DEFAULT NULL,
  `higher_degree_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `higher_degree_institution_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `higher_degree_completed_year` int DEFAULT NULL,
  `passport_size_photo_file` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `cv_file` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `is_personal_detail_complete` tinyint(1) DEFAULT NULL,
  `total_year_experience` int DEFAULT NULL,
  `total_year_survey_experience` int DEFAULT NULL,
  `own_smartphone` int DEFAULT NULL,
  `phone_type` int DEFAULT NULL,
  `willing_to_travel` int DEFAULT NULL,
  `has_vehicle` int DEFAULT NULL,
  `willing_to_record_audio` int DEFAULT NULL,
  `is_survey_requirement_complete` tinyint(1) DEFAULT NULL,
  `account_number` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `account_holder_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `bank_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ifsc_code` varchar(13) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `cancelled_cheque_passbook_file` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `is_payment_detail_complete` tinyint(1) DEFAULT NULL,
  `address_line_1` varchar(255) DEFAULT NULL,
  `address_line_2` varchar(255) DEFAULT NULL,
  `master_state_id` int DEFAULT NULL,
  `master_district_id` int DEFAULT NULL,
  `city_name` varchar(255) DEFAULT NULL,
  `pin_code` varchar(6) DEFAULT NULL,
  `aadhaar_number` varchar(12) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `aadhaar_front_file` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `aadhaar_back_file` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `pan_number` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `pan_card_file` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `agree_info_share` tinyint(1) DEFAULT '0',
  `agree_participate` tinyint(1) DEFAULT '0',
  `is_interviewer_verification_complete` tinyint DEFAULT NULL,
  `is_profile_final_submit` tinyint(1) DEFAULT NULL,
  `status` int DEFAULT '1',
  `is_reject` int DEFAULT NULL,
  `bank_comment` varchar(10) DEFAULT NULL,
  `offer_letter_file` varchar(255) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `aadhar_match` varchar(10) DEFAULT NULL,
  `aadhar_comment` varchar(10) DEFAULT NULL,
  `bank_self` varchar(10) DEFAULT NULL,
  `appointment_letter_file` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `voice_broadcast_announcement`
--

CREATE TABLE `voice_broadcast_announcement` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `module` varchar(255) NOT NULL DEFAULT 'core',
  `announcement_title` varchar(255) DEFAULT NULL,
  `announcement_file` varchar(255) DEFAULT NULL,
  `announcement_path` varchar(255) DEFAULT NULL,
  `api_announcement_id` int DEFAULT NULL,
  `api_status` varchar(100) DEFAULT NULL,
  `api_code` varchar(100) DEFAULT NULL,
  `api_desc` varchar(255) DEFAULT NULL,
  `api_announcement_name` varchar(255) DEFAULT NULL,
  `response_result` text,
  `status` int NOT NULL DEFAULT '0',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `voice_broadcast_log`
--

CREATE TABLE `voice_broadcast_log` (
  `id` int NOT NULL,
  `voice_broadcast_announcement_id` int DEFAULT NULL,
  `broadcast_title` varchar(255) DEFAULT NULL,
  `organization_id` int NOT NULL,
  `module` varchar(255) NOT NULL DEFAULT 'core',
  `api_plan_id` int DEFAULT NULL,
  `api_announcement_id` int DEFAULT NULL,
  `api_caller_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `api_status` varchar(100) DEFAULT NULL,
  `api_code` varchar(10) DEFAULT NULL,
  `api_desc` varchar(255) DEFAULT NULL,
  `response_fetched` int NOT NULL DEFAULT '0',
  `response_result` text,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `voice_broadcast_log_detail`
--

CREATE TABLE `voice_broadcast_log_detail` (
  `id` int NOT NULL,
  `voice_broadcast_announcement_id` int DEFAULT NULL,
  `voice_broadcast_log_id` int NOT NULL,
  `organization_id` int NOT NULL,
  `module` varchar(255) NOT NULL DEFAULT 'core',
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
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form`
--

CREATE TABLE `web_form` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `form_name` varchar(512) DEFAULT NULL,
  `form_slug` varchar(600) DEFAULT NULL,
  `form_version` int NOT NULL,
  `form_submission_type` int DEFAULT '1' COMMENT '1=Token in URL,2= Cookies',
  `form_design_type` int NOT NULL DEFAULT '1' COMMENT '1=All Question in One Page, 2= Question One by One',
  `form_audit` int DEFAULT '0',
  `default_language` varchar(10) DEFAULT NULL,
  `string_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `select1_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `select_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `int_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `decimal_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `date_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `datetime_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `time_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `colorpicker_error_msg` varchar(512) DEFAULT 'Sorry, this response is required!',
  `public_form` tinyint(1) DEFAULT '0',
  `additional_css` text,
  `additional_js` text,
  `captcha_verification_required` int DEFAULT '0',
  `form_lock` int DEFAULT '0',
  `created_by` int DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_1_audit`
--

CREATE TABLE `web_form_1_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_1_submission`
--

CREATE TABLE `web_form_1_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `q1` varchar(50) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `ip_address` varchar(20) NOT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_2_audit`
--

CREATE TABLE `web_form_2_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_2_submission`
--

CREATE TABLE `web_form_2_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `intro` varchar(10) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1_4` int DEFAULT NULL,
  `q1_1` int DEFAULT NULL,
  `q1_2` int DEFAULT NULL,
  `q1_3` int DEFAULT NULL,
  `q1_oth` varchar(150) DEFAULT NULL,
  `q1_oth_count` int DEFAULT NULL,
  `q1_cows` int DEFAULT NULL,
  `q1_buffalo` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q5` int DEFAULT NULL,
  `name` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_3_audit`
--

CREATE TABLE `web_form_3_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_3_submission`
--

CREATE TABLE `web_form_3_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_5_audit`
--

CREATE TABLE `web_form_5_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_5_submission`
--

CREATE TABLE `web_form_5_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q3_3` int DEFAULT NULL,
  `q3_oth` varchar(100) DEFAULT NULL,
  `q4_cow` int DEFAULT NULL,
  `q4_buffalo` int DEFAULT NULL,
  `q4_oth` int DEFAULT NULL,
  `q1_1` int DEFAULT NULL,
  `q1_2` int DEFAULT NULL,
  `q1_3` int DEFAULT NULL,
  `q1_oth` varchar(100) DEFAULT NULL,
  `q2_cow` int DEFAULT NULL,
  `q2_buffalo` int DEFAULT NULL,
  `q2_oth` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4_1` int DEFAULT NULL,
  `q4_2` int DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q5` int DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` decimal(10,2) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q6` int DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q7_mnth` int DEFAULT NULL,
  `Q7_month` int DEFAULT NULL,
  `q7_year` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15` decimal(10,2) DEFAULT NULL,
  `q16` decimal(10,2) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` int DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` int DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q22_a` int DEFAULT NULL,
  `q22_b` int DEFAULT NULL,
  `q23` decimal(10,2) DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q24_oth` varchar(100) DEFAULT NULL,
  `q25` decimal(10,2) DEFAULT NULL,
  `q26` varchar(10) DEFAULT NULL,
  `q26_1` int DEFAULT NULL,
  `q26_2` int DEFAULT NULL,
  `q26_3` int DEFAULT NULL,
  `q26_4` int DEFAULT NULL,
  `q27` int DEFAULT NULL,
  `q27_oth` int DEFAULT NULL,
  `q28` varchar(10) DEFAULT NULL,
  `q29` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q30` varchar(10000) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_6_audit`
--

CREATE TABLE `web_form_6_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_6_submission`
--

CREATE TABLE `web_form_6_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q7_mon` int DEFAULT NULL,
  `q7_year` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13_1` int DEFAULT NULL,
  `q13_2` int DEFAULT NULL,
  `q13_3` int DEFAULT NULL,
  `q13_4` int DEFAULT NULL,
  `q13_oth` varchar(500) DEFAULT NULL,
  `q14_1` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` int DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q19_oth` int DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` varchar(10) DEFAULT NULL,
  `q27` varchar(10) DEFAULT NULL,
  `q28` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q29_1` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_7_audit`
--

CREATE TABLE `web_form_7_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_7_submission`
--

CREATE TABLE `web_form_7_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q7_month` int DEFAULT NULL,
  `q7_year` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9_1` int DEFAULT NULL,
  `q9_2` int DEFAULT NULL,
  `q9_3` int DEFAULT NULL,
  `q10_1` int DEFAULT NULL,
  `q10_2` int DEFAULT NULL,
  `q10_3` int DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12_1` varchar(250) DEFAULT NULL,
  `q12_2` int DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q16_1` varchar(250) DEFAULT NULL,
  `q16_2` int DEFAULT NULL,
  `q17` decimal(12,2) DEFAULT NULL,
  `q18` int DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` int DEFAULT NULL,
  `q22` int DEFAULT NULL,
  `q22_oth` int DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q25` varchar(250) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q5` int DEFAULT NULL,
  `q6` int DEFAULT NULL,
  `q7` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_8_audit`
--

CREATE TABLE `web_form_8_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_8_submission`
--

CREATE TABLE `web_form_8_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q3_3` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` varchar(250) DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q7_month` int DEFAULT NULL,
  `q7_year` int DEFAULT NULL,
  `q8_1` int DEFAULT NULL,
  `q8_2` int DEFAULT NULL,
  `q8_3` int DEFAULT NULL,
  `q8_4` int DEFAULT NULL,
  `q8_oth` varchar(250) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12_1` int DEFAULT NULL,
  `q12_2` int DEFAULT NULL,
  `q12_3` int DEFAULT NULL,
  `q12_4` int DEFAULT NULL,
  `q12_5` int DEFAULT NULL,
  `q12_6` int DEFAULT NULL,
  `q12_oth` varchar(250) DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24` int DEFAULT NULL,
  `q24_oth` int DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q27` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_9_audit`
--

CREATE TABLE `web_form_9_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_9_submission`
--

CREATE TABLE `web_form_9_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` varchar(250) DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q7` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10_month` int DEFAULT NULL,
  `q10_year` int DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q14_1` decimal(10,2) DEFAULT NULL,
  `q14_2` int DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q17_1` int DEFAULT NULL,
  `q17_Rs.` int DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q19_1` int DEFAULT NULL,
  `q19_rs` int DEFAULT NULL,
  `q20` int DEFAULT NULL,
  `q20_oth` int DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q23` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_10_audit`
--

CREATE TABLE `web_form_10_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_10_submission`
--

CREATE TABLE `web_form_10_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q7_month` int DEFAULT NULL,
  `q7_year` int DEFAULT NULL,
  `q8` int DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10_1` int DEFAULT NULL,
  `q10_2` int DEFAULT NULL,
  `q10_3` int DEFAULT NULL,
  `q11_1` int DEFAULT NULL,
  `q11_2` int DEFAULT NULL,
  `q11_3` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13_1` int DEFAULT NULL,
  `q13_2` int DEFAULT NULL,
  `q13_3` int DEFAULT NULL,
  `q14_1` int DEFAULT NULL,
  `q14_2` int DEFAULT NULL,
  `q14_3` int DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q16_1` varchar(250) DEFAULT NULL,
  `q16_2` int DEFAULT NULL,
  `q17` int DEFAULT NULL,
  `q18` int DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20_1` varchar(250) DEFAULT NULL,
  `q20_2` int DEFAULT NULL,
  `q21` int DEFAULT NULL,
  `q22` int DEFAULT NULL,
  `q23` int DEFAULT NULL,
  `q23_oth` int DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q26` varchar(5000) DEFAULT NULL,
  `q16` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_11_audit`
--

CREATE TABLE `web_form_11_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_11_submission`
--

CREATE TABLE `web_form_11_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_month` int DEFAULT NULL,
  `q6_year` int DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q7_3` int DEFAULT NULL,
  `q8_day` int DEFAULT NULL,
  `q8_month` int DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10_1` decimal(10,2) DEFAULT NULL,
  `q10_2` decimal(10,2) DEFAULT NULL,
  `q10_3` decimal(10,2) DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13_day` int DEFAULT NULL,
  `q13_month` int DEFAULT NULL,
  `q14` decimal(10,2) DEFAULT NULL,
  `q15_1` int DEFAULT NULL,
  `q15_2` int DEFAULT NULL,
  `q15_3` int DEFAULT NULL,
  `q15_4` int DEFAULT NULL,
  `q15_oth` varchar(250) DEFAULT NULL,
  `q16` decimal(10,2) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` decimal(10,2) DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q19_oth` varchar(250) DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_12_audit`
--

CREATE TABLE `web_form_12_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_12_submission`
--

CREATE TABLE `web_form_12_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6` int DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q7_3` int DEFAULT NULL,
  `q7_4` int DEFAULT NULL,
  `q7_5` int DEFAULT NULL,
  `q7_oth` varchar(250) DEFAULT NULL,
  `q8` int DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10_1` int DEFAULT NULL,
  `q10_2` int DEFAULT NULL,
  `q11_1` int DEFAULT NULL,
  `q11_2` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` int DEFAULT NULL,
  `q18` int DEFAULT NULL,
  `q19_1` int DEFAULT NULL,
  `q19_2` int DEFAULT NULL,
  `q19_3` int DEFAULT NULL,
  `q19_4` int DEFAULT NULL,
  `q19_5` int DEFAULT NULL,
  `q19_oth` varchar(250) DEFAULT NULL,
  `q20` int DEFAULT NULL,
  `q21` int DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q23_1` int DEFAULT NULL,
  `q23_2` int DEFAULT NULL,
  `q24_1` int DEFAULT NULL,
  `q24_2` int DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` int DEFAULT NULL,
  `q21a` varchar(10) DEFAULT NULL,
  `q27` int DEFAULT NULL,
  `q27_oth` int DEFAULT NULL,
  `q28` varchar(10) DEFAULT NULL,
  `q29` varchar(10) DEFAULT NULL,
  `q30` varchar(250) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_13_audit`
--

CREATE TABLE `web_form_13_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_13_submission`
--

CREATE TABLE `web_form_13_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q8_1` int DEFAULT NULL,
  `q8_2` int DEFAULT NULL,
  `q8_3` int DEFAULT NULL,
  `q8_4` int DEFAULT NULL,
  `q8_5` int DEFAULT NULL,
  `q9_1` varchar(10) DEFAULT NULL,
  `q9_2` varchar(10) DEFAULT NULL,
  `q9_3` varchar(10) DEFAULT NULL,
  `q10_1_a` int DEFAULT NULL,
  `q10_1_b` int DEFAULT NULL,
  `q10_1_c` int DEFAULT NULL,
  `q10_2_a` int DEFAULT NULL,
  `q10_2_b` int DEFAULT NULL,
  `q10_2_c` int DEFAULT NULL,
  `q10_3_a` int DEFAULT NULL,
  `q10_3_b` int DEFAULT NULL,
  `q10_3_c` int DEFAULT NULL,
  `q11_1_a` int DEFAULT NULL,
  `q11_1_b` int DEFAULT NULL,
  `q11_1_c` int DEFAULT NULL,
  `q11_2_a` int DEFAULT NULL,
  `q11_2_b` int DEFAULT NULL,
  `q11_2_c` int DEFAULT NULL,
  `q11_3_a` int DEFAULT NULL,
  `q11_3_b` int DEFAULT NULL,
  `q11_3_c` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13_1` varchar(250) DEFAULT NULL,
  `q13_2` int DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17_1` varchar(250) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `q17_2` int DEFAULT NULL,
  `q18` int DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22_1` int DEFAULT NULL,
  `q22_2` int DEFAULT NULL,
  `q22_3` int DEFAULT NULL,
  `q23_1` int DEFAULT NULL,
  `q23_2` int DEFAULT NULL,
  `q23_3` int DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q25` int DEFAULT NULL,
  `q26_1` int DEFAULT NULL,
  `q26_2` int DEFAULT NULL,
  `q27` int DEFAULT NULL,
  `q28` varchar(10) DEFAULT NULL,
  `q28_oth` varchar(250) DEFAULT NULL,
  `q29` int DEFAULT NULL,
  `q30_1` int DEFAULT NULL,
  `q30_2` int DEFAULT NULL,
  `q30_3` int DEFAULT NULL,
  `q30_4` int DEFAULT NULL,
  `q31` int DEFAULT NULL,
  `q31_oth` int DEFAULT NULL,
  `q32` varchar(10) DEFAULT NULL,
  `q33` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q34` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_14_audit`
--

CREATE TABLE `web_form_14_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_14_submission`
--

CREATE TABLE `web_form_14_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q1_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q4_1` varchar(25) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q7_month` int DEFAULT NULL,
  `q7_year` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12_1` int DEFAULT NULL,
  `q12_2` int DEFAULT NULL,
  `q12_3` int DEFAULT NULL,
  `q12_4` int DEFAULT NULL,
  `q12_5` int DEFAULT NULL,
  `q12_6` int DEFAULT NULL,
  `q12_7` int DEFAULT NULL,
  `q12_8` int DEFAULT NULL,
  `q12_oth` varchar(250) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q13_1` int DEFAULT NULL,
  `q13_2` int DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q14_1` int DEFAULT NULL,
  `q14_2` int DEFAULT NULL,
  `q15_1` int DEFAULT NULL,
  `q15_2` int DEFAULT NULL,
  `q15_a` int DEFAULT NULL,
  `q15_b` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24` int DEFAULT NULL,
  `q24_oth` int DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` varchar(10) DEFAULT NULL,
  `q27` varchar(250) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_15_audit`
--

CREATE TABLE `web_form_15_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_15_submission`
--

CREATE TABLE `web_form_15_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` varchar(10) DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q4_1` varchar(25) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6_1` varchar(12) DEFAULT NULL,
  `q6_2` varchar(25) DEFAULT NULL,
  `q7` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9_1` decimal(10,2) DEFAULT NULL,
  `q9_2` decimal(10,2) DEFAULT NULL,
  `q9_3` decimal(10,2) DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q10_oth` varchar(250) DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12` decimal(10,2) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` int DEFAULT NULL,
  `q17_1` int DEFAULT NULL,
  `q17_2` int DEFAULT NULL,
  `q18_1` int DEFAULT NULL,
  `q18_2` int DEFAULT NULL,
  `q18_3` int DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q20` int DEFAULT NULL,
  `q20_1` int DEFAULT NULL,
  `q20_2` int DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22_1` varchar(250) DEFAULT NULL,
  `q22_2` int DEFAULT NULL,
  `q23` int DEFAULT NULL,
  `q24` int DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26_1` varchar(250) DEFAULT NULL,
  `q26_2` int DEFAULT NULL,
  `q26` int DEFAULT NULL,
  `q27` int DEFAULT NULL,
  `q28` int DEFAULT NULL,
  `q29` varchar(10) DEFAULT NULL,
  `q29_1` int DEFAULT NULL,
  `q29_2` int DEFAULT NULL,
  `q29_3` int DEFAULT NULL,
  `q29_4` int DEFAULT NULL,
  `q29_5` int DEFAULT NULL,
  `q29_6` int DEFAULT NULL,
  `q29_7` int DEFAULT NULL,
  `q29_8` int DEFAULT NULL,
  `q30` int DEFAULT NULL,
  `q30_oth` varchar(250) DEFAULT NULL,
  `q31` varchar(10) DEFAULT NULL,
  `q32` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q33` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_16_audit`
--

CREATE TABLE `web_form_16_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_16_submission`
--

CREATE TABLE `web_form_16_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1_1` varchar(10) DEFAULT NULL,
  `q1_2` int DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` varchar(250) DEFAULT NULL,
  `q4_3` varchar(250) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q7_3` int DEFAULT NULL,
  `q8_1` int DEFAULT NULL,
  `q8_2` int DEFAULT NULL,
  `q8_3` int DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10_1` varchar(250) DEFAULT NULL,
  `q10_2` int DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14_1` varchar(250) DEFAULT NULL,
  `q14_2` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` int DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18_1` int DEFAULT NULL,
  `q18_2` int DEFAULT NULL,
  `q18_3` int DEFAULT NULL,
  `q19_1` int DEFAULT NULL,
  `q19_2` int DEFAULT NULL,
  `q19_3` int DEFAULT NULL,
  `q20_1` int DEFAULT NULL,
  `q20_2` int DEFAULT NULL,
  `q20_3` int DEFAULT NULL,
  `q21` int DEFAULT NULL,
  `q21_oth` varchar(250) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `resp_education` varchar(10) DEFAULT NULL,
  `q24` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(150) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_17_audit`
--

CREATE TABLE `web_form_17_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_17_submission`
--

CREATE TABLE `web_form_17_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q4_1` int DEFAULT NULL,
  `q4_2` int DEFAULT NULL,
  `q4_3` int DEFAULT NULL,
  `q4_4` int DEFAULT NULL,
  `q4_oth` varchar(250) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q7_1` varchar(250) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q14_oth` varchar(250) DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` int DEFAULT NULL,
  `q18` decimal(10,2) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20_1` varchar(250) DEFAULT NULL,
  `q20_2` int DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22` decimal(10,2) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` varchar(250) DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_18_audit`
--

CREATE TABLE `web_form_18_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_18_submission`
--

CREATE TABLE `web_form_18_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `company_name` varchar(20) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(1000) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q1_1` int DEFAULT NULL,
  `q1_2` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q2_3` int DEFAULT NULL,
  `q2_4` int DEFAULT NULL,
  `q2_oth` varchar(250) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q4_1` varchar(250) DEFAULT NULL,
  `q4_2` int DEFAULT NULL,
  `q4_3` int DEFAULT NULL,
  `q4_4` int DEFAULT NULL,
  `q4_oth` varchar(250) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6` int DEFAULT NULL,
  `q6_1` varchar(250) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q13_oth` varchar(500) DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q15_oth` varchar(500) DEFAULT NULL,
  `q16` int DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` varchar(2000) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20` varchar(2000) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_19_audit`
--

CREATE TABLE `web_form_19_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_19_submission`
--

CREATE TABLE `web_form_19_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `no_consent` varchar(250) DEFAULT NULL,
  `de_confirm` varchar(10) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q4_1` int DEFAULT NULL,
  `q4_2` int DEFAULT NULL,
  `q4_3` int DEFAULT NULL,
  `q4_4` int DEFAULT NULL,
  `q4_oth` varchar(250) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q7_1` varchar(250) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q14_oth` varchar(250) DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` int DEFAULT NULL,
  `q18` decimal(10,2) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20_1` varchar(250) DEFAULT NULL,
  `q20_2` int DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22` decimal(10,2) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` varchar(250) DEFAULT NULL,
  `b_q1` int DEFAULT NULL,
  `b_q2_1` int DEFAULT NULL,
  `b_q2_2` int DEFAULT NULL,
  `b_q3_1` int DEFAULT NULL,
  `b_q3_2` int DEFAULT NULL,
  `b_q4_1` int DEFAULT NULL,
  `b_q4_2` int DEFAULT NULL,
  `b_q4_3` int DEFAULT NULL,
  `b_q4_4` int DEFAULT NULL,
  `b_q4_oth` varchar(250) DEFAULT NULL,
  `b_q5` varchar(10) DEFAULT NULL,
  `b_q6` varchar(10) DEFAULT NULL,
  `b_q6_1` varchar(250) DEFAULT NULL,
  `b_q7` varchar(10) DEFAULT NULL,
  `b_q8` int DEFAULT NULL,
  `b_q9` varchar(10) DEFAULT NULL,
  `b_q10` varchar(10) DEFAULT NULL,
  `b_q11` int DEFAULT NULL,
  `b_q12` int DEFAULT NULL,
  `b_q13` varchar(10) DEFAULT NULL,
  `b_q14` varchar(10) DEFAULT NULL,
  `b_q15_1` int DEFAULT NULL,
  `b_q15_2` int DEFAULT NULL,
  `b_q15_3` int DEFAULT NULL,
  `b_q15_4` int DEFAULT NULL,
  `b_q15_oth` varchar(250) DEFAULT NULL,
  `b_q16` int DEFAULT NULL,
  `b_q17` varchar(10) DEFAULT NULL,
  `b_q18` int DEFAULT NULL,
  `b_q19` varchar(10) DEFAULT NULL,
  `b_q20` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_20_audit`
--

CREATE TABLE `web_form_20_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_20_submission`
--

CREATE TABLE `web_form_20_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q9_1` varchar(255) DEFAULT NULL,
  `q12` varchar(255) DEFAULT NULL,
  `resp_mobile` int DEFAULT NULL,
  `resp_mobile_no` varchar(10) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_link` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q6_oth` varchar(150) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `qc_q9_oth` varchar(150) DEFAULT NULL,
  `qc_q10` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_21_audit`
--

CREATE TABLE `web_form_21_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_21_submission`
--

CREATE TABLE `web_form_21_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q9_1` varchar(255) DEFAULT NULL,
  `q12` varchar(255) DEFAULT NULL,
  `resp_mobile` int DEFAULT NULL,
  `resp_mobile_no` varchar(10) DEFAULT NULL,
  `ac_code` int DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q6_oth` varchar(150) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `qc_q9_oth` varchar(150) DEFAULT NULL,
  `qc_q10` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_22_audit`
--

CREATE TABLE `web_form_22_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_22_submission`
--

CREATE TABLE `web_form_22_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `form_id` int DEFAULT NULL,
  `meta_an_q5` int DEFAULT NULL,
  `meta_an_q4` int DEFAULT NULL,
  `meta_an_q8` int DEFAULT NULL,
  `meta_an_q9` int DEFAULT NULL,
  `meta_an_q18` int DEFAULT NULL,
  `meta_an_q20` int DEFAULT NULL,
  `meta_fa_q4_1` varchar(25) DEFAULT NULL,
  `meta_fa_q4_2` varchar(250) DEFAULT NULL,
  `meta_fa_q4_3` varchar(250) DEFAULT NULL,
  `meta_fa_q21` int DEFAULT NULL,
  `meta_fa_q25` int DEFAULT NULL,
  `meta_fa_q5_1` int DEFAULT NULL,
  `meta_fa_q5_2` int DEFAULT NULL,
  `meta_fa_q5_3` int DEFAULT NULL,
  `meta_fa_q22_2` int DEFAULT NULL,
  `meta_fa_q23` int DEFAULT NULL,
  `meta_fa_q24` int DEFAULT NULL,
  `meta_fa_q26_2` int DEFAULT NULL,
  `meta_fa_q27` int DEFAULT NULL,
  `meta_fa_q28` int DEFAULT NULL,
  `meta_tj_q4_1` varchar(250) DEFAULT NULL,
  `meta_tj_q4_2` varchar(250) DEFAULT NULL,
  `meta_tj_q4_3` varchar(250) DEFAULT NULL,
  `meta_tj_q5_1` varchar(250) DEFAULT NULL,
  `meta_tj_q5_2` int DEFAULT NULL,
  `meta_tj_q5_3` int DEFAULT NULL,
  `meta_va_q4_1` varchar(250) DEFAULT NULL,
  `meta_va_q4_2` varchar(250) DEFAULT NULL,
  `meta_va_q4_3` varchar(250) DEFAULT NULL,
  `meta_va_q5_1` int DEFAULT NULL,
  `meta_va_q5_2` int DEFAULT NULL,
  `meta_va_q5_3` int DEFAULT NULL,
  `meta_va_q9` int DEFAULT NULL,
  `meta_va_q10` int DEFAULT NULL,
  `meta_ba_q4_1` varchar(250) DEFAULT NULL,
  `meta_ba_q4_2` varchar(250) DEFAULT NULL,
  `meta_ba_q4_3` varchar(250) DEFAULT NULL,
  `meta_ba_q5_1` int DEFAULT NULL,
  `meta_ba_q5_2` int DEFAULT NULL,
  `meta_ba_q5_3` int DEFAULT NULL,
  `meta_ba_q11` int DEFAULT NULL,
  `meta_ba_q12_2` int DEFAULT NULL,
  `meta_ba_q13` decimal(10,2) DEFAULT NULL,
  `meta_ba_q14` decimal(10,2) DEFAULT NULL,
  `meta_ba_q15` int DEFAULT NULL,
  `meta_ba_q16_2` int DEFAULT NULL,
  `meta_ba_q17` decimal(10,2) DEFAULT NULL,
  `meta_ba_q18` decimal(10,2) DEFAULT NULL,
  `meta_mo_q5` int DEFAULT NULL,
  `meta_mo_q6` int DEFAULT NULL,
  `meta_mo_q6_1` int DEFAULT NULL,
  `meta_mo_q6_2` decimal(10,2) DEFAULT NULL,
  `meta_mo_q11` int DEFAULT NULL,
  `meta_mo_q12` int DEFAULT NULL,
  `meta_mo_q13` int DEFAULT NULL,
  `meta_mo_q20` int DEFAULT NULL,
  `meta_mo_q23` decimal(10,2) DEFAULT NULL,
  `meta_bp_q4_1` varchar(250) DEFAULT NULL,
  `meta_bp_q4_2` varchar(250) DEFAULT NULL,
  `meta_bp_q4_3` varchar(250) DEFAULT NULL,
  `meta_bp_q9` int DEFAULT NULL,
  `meta_bp_q10_1` int DEFAULT NULL,
  `meta_bp_q11_1` int DEFAULT NULL,
  `meta_bp_q10_2` int DEFAULT NULL,
  `meta_bp_q11_2` int DEFAULT NULL,
  `meta_bp_q10_3` int DEFAULT NULL,
  `meta_bp_q11_3` int DEFAULT NULL,
  `an_q4` varchar(150) DEFAULT NULL,
  `an_q8` varchar(150) DEFAULT NULL,
  `an_q9` varchar(150) DEFAULT NULL,
  `an_q18` varchar(150) DEFAULT NULL,
  `an_q20` varchar(150) DEFAULT NULL,
  `fa_q5_1` varchar(150) DEFAULT NULL,
  `fa_q5_2` varchar(150) DEFAULT NULL,
  `fa_q5_3` varchar(150) DEFAULT NULL,
  `fa_q22_2` varchar(150) DEFAULT NULL,
  `fa_q23` varchar(150) DEFAULT NULL,
  `fa_q24` varchar(150) DEFAULT NULL,
  `fa_q26_2` varchar(150) DEFAULT NULL,
  `fa_q27` varchar(150) DEFAULT NULL,
  `fa_q28` varchar(150) DEFAULT NULL,
  `tj_q4_1` varchar(150) DEFAULT NULL,
  `tj_q4_2` varchar(150) DEFAULT NULL,
  `tj_q4_3` varchar(150) DEFAULT NULL,
  `tj_q5_1` varchar(150) DEFAULT NULL,
  `tj_q5_2` varchar(150) DEFAULT NULL,
  `tj_q5_3` varchar(150) DEFAULT NULL,
  `va_q4_1` varchar(150) DEFAULT NULL,
  `va_q4_2` varchar(150) DEFAULT NULL,
  `va_q4_3` varchar(150) DEFAULT NULL,
  `va_q5_1` varchar(150) DEFAULT NULL,
  `va_q5_2` varchar(150) DEFAULT NULL,
  `va_q5_3` varchar(150) DEFAULT NULL,
  `va_q9` varchar(150) DEFAULT NULL,
  `va_q10` varchar(150) DEFAULT NULL,
  `ba_q4_1` varchar(150) DEFAULT NULL,
  `ba_q4_2` varchar(150) DEFAULT NULL,
  `ba_q4_3` varchar(150) DEFAULT NULL,
  `ba_q5_1` varchar(150) DEFAULT NULL,
  `ba_q5_2` varchar(150) DEFAULT NULL,
  `ba_q5_3` varchar(150) DEFAULT NULL,
  `ba_q12_2` varchar(150) DEFAULT NULL,
  `ba_q13` varchar(150) DEFAULT NULL,
  `ba_q14` varchar(150) DEFAULT NULL,
  `ba_q16_2` varchar(150) DEFAULT NULL,
  `ba_q17` varchar(150) DEFAULT NULL,
  `ba_q18` varchar(150) DEFAULT NULL,
  `mo_q5` varchar(150) DEFAULT NULL,
  `mo_q6_1` varchar(150) DEFAULT NULL,
  `mo_q6_2` varchar(150) DEFAULT NULL,
  `mo_q12` varchar(150) DEFAULT NULL,
  `mo_q13` varchar(150) DEFAULT NULL,
  `mo_q23` varchar(150) DEFAULT NULL,
  `bp_q4_1` varchar(150) DEFAULT NULL,
  `bp_q4_2` varchar(150) DEFAULT NULL,
  `bp_q4_3` varchar(150) DEFAULT NULL,
  `bp_q10_1` varchar(150) DEFAULT NULL,
  `bp_q11_1` varchar(150) DEFAULT NULL,
  `bp_q10_2` varchar(150) DEFAULT NULL,
  `bp_q11_2` varchar(150) DEFAULT NULL,
  `bp_q10_3` varchar(150) DEFAULT NULL,
  `bp_q11_3` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_23_audit`
--

CREATE TABLE `web_form_23_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_23_submission`
--

CREATE TABLE `web_form_23_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_24_audit`
--

CREATE TABLE `web_form_24_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_24_submission`
--

CREATE TABLE `web_form_24_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `stakeholder_type` varchar(10) DEFAULT NULL,
  `facility_size` varchar(10) DEFAULT NULL,
  `facility_ownership` varchar(10) DEFAULT NULL,
  `operation_years` int DEFAULT NULL,
  `facility_address` varchar(150) DEFAULT NULL,
  `interviewed_name` varchar(150) DEFAULT NULL,
  `interviewed_designation` varchar(150) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q2_3` int DEFAULT NULL,
  `q2_4` int DEFAULT NULL,
  `q2_5` int DEFAULT NULL,
  `q2_6` int DEFAULT NULL,
  `q2_7` int DEFAULT NULL,
  `q2_8` int DEFAULT NULL,
  `q2_9` int DEFAULT NULL,
  `q2_10` int DEFAULT NULL,
  `q2_11` int DEFAULT NULL,
  `q2_12` int DEFAULT NULL,
  `q2_13` int DEFAULT NULL,
  `q2_14` int DEFAULT NULL,
  `q2_15` int DEFAULT NULL,
  `q2_16` int DEFAULT NULL,
  `q2_17` int DEFAULT NULL,
  `q2_18` int DEFAULT NULL,
  `q2_19` int DEFAULT NULL,
  `q2_20` int DEFAULT NULL,
  `q2_21` int DEFAULT NULL,
  `q2_22` int DEFAULT NULL,
  `q2_23` int DEFAULT NULL,
  `q2_24` int DEFAULT NULL,
  `q2_25` int DEFAULT NULL,
  `q2_26` int DEFAULT NULL,
  `q2_27` int DEFAULT NULL,
  `q2_28` int DEFAULT NULL,
  `q2_29` int DEFAULT NULL,
  `q2_30` int DEFAULT NULL,
  `q2_31` int DEFAULT NULL,
  `q2_32` int DEFAULT NULL,
  `q2_33` int DEFAULT NULL,
  `q2_34` int DEFAULT NULL,
  `q2_35` int DEFAULT NULL,
  `q2_36` int DEFAULT NULL,
  `q2_37` int DEFAULT NULL,
  `q2_38` int DEFAULT NULL,
  `q2_39` int DEFAULT NULL,
  `q2_40` int DEFAULT NULL,
  `q2_41` int DEFAULT NULL,
  `q2_42` int DEFAULT NULL,
  `q2_43` int DEFAULT NULL,
  `q2_44` int DEFAULT NULL,
  `q2_45` int DEFAULT NULL,
  `q2_46` int DEFAULT NULL,
  `q2_47` int DEFAULT NULL,
  `q2_oth` varchar(150) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q6_4` int DEFAULT NULL,
  `q6_5` int DEFAULT NULL,
  `q6_6` int DEFAULT NULL,
  `q6_oth` varchar(150) DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q7_3` int DEFAULT NULL,
  `q7_4` int DEFAULT NULL,
  `q7_5` int DEFAULT NULL,
  `q7_oth` varchar(250) DEFAULT NULL,
  `q8_1` int DEFAULT NULL,
  `q8_2` int DEFAULT NULL,
  `q8_3` int DEFAULT NULL,
  `q8_4` int DEFAULT NULL,
  `q8_5` int DEFAULT NULL,
  `q8_6` int DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q10_oth` varchar(150) DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12_1_1` int DEFAULT NULL,
  `q12_1_2` int DEFAULT NULL,
  `q12_1_3` int DEFAULT NULL,
  `q12_1_4` int DEFAULT NULL,
  `q12_1_oth` varchar(150) DEFAULT NULL,
  `q12_2` varchar(10) DEFAULT NULL,
  `q12_2_oth` varchar(150) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14_1` int DEFAULT NULL,
  `q14_2` int DEFAULT NULL,
  `q14_3` int DEFAULT NULL,
  `q14_4` int DEFAULT NULL,
  `q14_oth` varchar(150) DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q17_oth` varchar(250) DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20_1` varchar(10) DEFAULT NULL,
  `q20_2` int DEFAULT NULL,
  `q21_1` varchar(10) DEFAULT NULL,
  `q21_2_1` int DEFAULT NULL,
  `q21_2_2` int DEFAULT NULL,
  `q21_2_3` int DEFAULT NULL,
  `q21_2_4` int DEFAULT NULL,
  `q21_2_5` int DEFAULT NULL,
  `q21_oth` varchar(150) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24_1` int DEFAULT NULL,
  `q24_2` int DEFAULT NULL,
  `q24_3` int DEFAULT NULL,
  `q24_4` int DEFAULT NULL,
  `q24_5` int DEFAULT NULL,
  `q24_6` int DEFAULT NULL,
  `q24_oth` varchar(150) DEFAULT NULL,
  `q25_1` varchar(10) DEFAULT NULL,
  `q25_2` varchar(10) DEFAULT NULL,
  `q25_3` varchar(10) DEFAULT NULL,
  `q25_4_1` int DEFAULT NULL,
  `q25_4_2` int DEFAULT NULL,
  `q25_4_3` int DEFAULT NULL,
  `q25_4_4` int DEFAULT NULL,
  `q25_4_5` int DEFAULT NULL,
  `q25_4_6` int DEFAULT NULL,
  `q25_4_oth` varchar(250) DEFAULT NULL,
  `q26` varchar(10) DEFAULT NULL,
  `q27` varchar(150) DEFAULT NULL,
  `q28` varchar(10) DEFAULT NULL,
  `q29` varchar(150) DEFAULT NULL,
  `q30` varchar(10) DEFAULT NULL,
  `q30_oth` varchar(250) DEFAULT NULL,
  `q31` varchar(10) DEFAULT NULL,
  `q32_1` int DEFAULT NULL,
  `q32_2` int DEFAULT NULL,
  `q32_3` int DEFAULT NULL,
  `q32_4` int DEFAULT NULL,
  `q32_oth` varchar(150) DEFAULT NULL,
  `q33` varchar(150) DEFAULT NULL,
  `q34` varchar(10) DEFAULT NULL,
  `q35_1_1` int DEFAULT NULL,
  `q35_1_2` int DEFAULT NULL,
  `q35_1_3` int DEFAULT NULL,
  `q35_1_4` int DEFAULT NULL,
  `q35_1_5` int DEFAULT NULL,
  `q35_1_oth` varchar(150) DEFAULT NULL,
  `q35_2_1` int DEFAULT NULL,
  `q35_2_2` int DEFAULT NULL,
  `q35_2_3` int DEFAULT NULL,
  `q35_2_4` int DEFAULT NULL,
  `q35_2_5` int DEFAULT NULL,
  `q35_2_6` int DEFAULT NULL,
  `q35_2_7` int DEFAULT NULL,
  `q35_2_8` int DEFAULT NULL,
  `q35_2_oth` varchar(150) DEFAULT NULL,
  `q36` varchar(10) DEFAULT NULL,
  `q36_oth` varchar(250) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_25_audit`
--

CREATE TABLE `web_form_25_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_25_submission`
--

CREATE TABLE `web_form_25_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` varchar(255) DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(255) DEFAULT NULL,
  `ac_code` int DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `resp_age` int DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q2_oth` varchar(150) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q3_oth` varchar(150) DEFAULT NULL,
  `q4` varchar(255) DEFAULT NULL,
  `q4_oth` varchar(150) DEFAULT NULL,
  `q5` varchar(255) DEFAULT NULL,
  `ward` varchar(10) DEFAULT NULL,
  `ward_oth` varchar(150) DEFAULT NULL,
  `locality` varchar(150) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q1_oth` varchar(150) DEFAULT NULL,
  `resp_religion` varchar(10) DEFAULT NULL,
  `resp_religion_oth` varchar(150) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `respondent_name` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_26_audit`
--

CREATE TABLE `web_form_26_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_26_submission`
--

CREATE TABLE `web_form_26_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q3` varchar(150) DEFAULT NULL,
  `q4` varchar(150) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q5_oth` varchar(150) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q8_oth` varchar(150) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_27_audit`
--

CREATE TABLE `web_form_27_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_27_submission`
--

CREATE TABLE `web_form_27_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q4` varchar(255) DEFAULT NULL,
  `q6` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q5_oth` varchar(150) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q8_oth` varchar(150) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `qc_q10` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_28_audit`
--

CREATE TABLE `web_form_28_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_28_submission`
--

CREATE TABLE `web_form_28_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `resp_mobile` int DEFAULT NULL,
  `resp_mobile_no` varchar(10) DEFAULT NULL,
  `q7` varchar(255) DEFAULT NULL,
  `q16` varchar(255) DEFAULT NULL,
  `party_2024` varchar(255) DEFAULT NULL,
  `city` int DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `qc_q10` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_29_audit`
--

CREATE TABLE `web_form_29_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_29_submission`
--

CREATE TABLE `web_form_29_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q4` varchar(255) DEFAULT NULL,
  `q6` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q5_oth` varchar(150) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q8_oth` varchar(150) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `qc_q10` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_30_audit`
--

CREATE TABLE `web_form_30_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_30_submission`
--

CREATE TABLE `web_form_30_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q4` varchar(255) DEFAULT NULL,
  `q6` varchar(255) DEFAULT NULL,
  `q9` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q5_oth` varchar(150) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q8_oth` varchar(150) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `qc_q10` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_31_audit`
--

CREATE TABLE `web_form_31_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_31_submission`
--

CREATE TABLE `web_form_31_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q9_1` varchar(255) DEFAULT NULL,
  `q9_3` varchar(255) DEFAULT NULL,
  `q10` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_32_audit`
--

CREATE TABLE `web_form_32_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_32_submission`
--

CREATE TABLE `web_form_32_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q9_1` varchar(255) DEFAULT NULL,
  `q9_3` varchar(255) DEFAULT NULL,
  `q10` varchar(255) DEFAULT NULL,
  `resp_caste_jati` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `qc_q10` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_33_audit`
--

CREATE TABLE `web_form_33_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_33_submission`
--

CREATE TABLE `web_form_33_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q9_1` varchar(255) DEFAULT NULL,
  `q9_3` varchar(255) DEFAULT NULL,
  `q10` varchar(255) DEFAULT NULL,
  `resp_caste_jati` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `re_qc_audio_status` varchar(10) DEFAULT NULL,
  `re_qc_q2` varchar(10) DEFAULT NULL,
  `re_qc_q3` varchar(10) DEFAULT NULL,
  `re_qc_q4` varchar(10) DEFAULT NULL,
  `re_qc_q5` varchar(10) DEFAULT NULL,
  `re_qc_q6` varchar(10) DEFAULT NULL,
  `re_qc_q7` varchar(10) DEFAULT NULL,
  `re_qc_q8` varchar(10) DEFAULT NULL,
  `re_qc_q9` varchar(10) DEFAULT NULL,
  `re_qc_q10` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_34_audit`
--

CREATE TABLE `web_form_34_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_34_submission`
--

CREATE TABLE `web_form_34_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q12` varchar(255) DEFAULT NULL,
  `q7` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_35_audit`
--

CREATE TABLE `web_form_35_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_35_submission`
--

CREATE TABLE `web_form_35_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q11` varchar(255) DEFAULT NULL,
  `q12` varchar(255) DEFAULT NULL,
  `q12a` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_36_audit`
--

CREATE TABLE `web_form_36_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_36_submission`
--

CREATE TABLE `web_form_36_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `q11` varchar(255) DEFAULT NULL,
  `q12` varchar(255) DEFAULT NULL,
  `q12a` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_37_audit`
--

CREATE TABLE `web_form_37_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_37_submission`
--

CREATE TABLE `web_form_37_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `q6` varchar(255) DEFAULT NULL,
  `q8` varchar(255) DEFAULT NULL,
  `q9` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_38_audit`
--

CREATE TABLE `web_form_38_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_38_submission`
--

CREATE TABLE `web_form_38_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q2_3` int DEFAULT NULL,
  `q2_4` int DEFAULT NULL,
  `q2_99` int DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q2_oth` varchar(150) DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q3_3` int DEFAULT NULL,
  `q3_4` int DEFAULT NULL,
  `q3_99` int DEFAULT NULL,
  `q3_oth` varchar(150) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6a` int DEFAULT NULL,
  `q6b_1` int DEFAULT NULL,
  `q6b_2` int DEFAULT NULL,
  `q6b_3` int DEFAULT NULL,
  `q6b_4` int DEFAULT NULL,
  `q6b_5` int DEFAULT NULL,
  `q6b_6` int DEFAULT NULL,
  `q6b_7` int DEFAULT NULL,
  `q6b_8` int DEFAULT NULL,
  `q6b_9` int DEFAULT NULL,
  `q6b_10` int DEFAULT NULL,
  `q6b_99` int DEFAULT NULL,
  `q6b` varchar(10) DEFAULT NULL,
  `q6b_oth` varchar(150) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q7a` varchar(10) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q11_1` int DEFAULT NULL,
  `q11_2` int DEFAULT NULL,
  `q11_3` int DEFAULT NULL,
  `q11_4` int DEFAULT NULL,
  `q11_5` int DEFAULT NULL,
  `q11_99` int DEFAULT NULL,
  `q11_oth` varchar(150) DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16_1` int DEFAULT NULL,
  `q16_2` int DEFAULT NULL,
  `q16_3` int DEFAULT NULL,
  `q16_4` int DEFAULT NULL,
  `q16_5` int DEFAULT NULL,
  `q16_6` int DEFAULT NULL,
  `q16_99` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q16_oth` varchar(150) DEFAULT NULL,
  `q17_1` int DEFAULT NULL,
  `q17_2` int DEFAULT NULL,
  `q17_3` int DEFAULT NULL,
  `q17_4` int DEFAULT NULL,
  `q17_5` int DEFAULT NULL,
  `q17_99` int DEFAULT NULL,
  `q17_oth` varchar(150) DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q19_1` int DEFAULT NULL,
  `q19_2` int DEFAULT NULL,
  `q19_3` int DEFAULT NULL,
  `q19_99` int DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q19_oth` varchar(150) DEFAULT NULL,
  `q20_1` int DEFAULT NULL,
  `q20_2` int DEFAULT NULL,
  `q20_3` int DEFAULT NULL,
  `q20_4` int DEFAULT NULL,
  `q20_5` int DEFAULT NULL,
  `q20_6` int DEFAULT NULL,
  `q20_7` int DEFAULT NULL,
  `q20_8` int DEFAULT NULL,
  `q20_9` int DEFAULT NULL,
  `q20_10` int DEFAULT NULL,
  `q20_11` int DEFAULT NULL,
  `q20_99` int DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q20_oth` varchar(150) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_39_audit`
--

CREATE TABLE `web_form_39_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_39_submission`
--

CREATE TABLE `web_form_39_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2` varchar(150) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q5_4` int DEFAULT NULL,
  `q5_5` int DEFAULT NULL,
  `q5_99` int DEFAULT NULL,
  `q5_oth` varchar(150) DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q6_4` int DEFAULT NULL,
  `q6_5` int DEFAULT NULL,
  `q6_99` int DEFAULT NULL,
  `q6_oth` varchar(150) DEFAULT NULL,
  `q7` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q8_a` int DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q11_1` int DEFAULT NULL,
  `q11_2` int DEFAULT NULL,
  `q11_3` int DEFAULT NULL,
  `q11_4` int DEFAULT NULL,
  `q11_5` int DEFAULT NULL,
  `q11_99` int DEFAULT NULL,
  `q11_oth` varchar(150) DEFAULT NULL,
  `q12_1` int DEFAULT NULL,
  `q12_2` int DEFAULT NULL,
  `q12_3` int DEFAULT NULL,
  `q12_4` int DEFAULT NULL,
  `q12_5` int DEFAULT NULL,
  `q12_99` int DEFAULT NULL,
  `q12_oth` varchar(150) DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q14_a` int DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q15_a` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_40_audit`
--

CREATE TABLE `web_form_40_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_40_submission`
--

CREATE TABLE `web_form_40_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q3_a` int DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q4_a` int DEFAULT NULL,
  `q5` int DEFAULT NULL,
  `q6` int DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q7_a` varchar(10) DEFAULT NULL,
  `q7_a_oth` varchar(150) DEFAULT NULL,
  `q7_b` varchar(10) DEFAULT NULL,
  `q7_b_oth` varchar(150) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10_1` int DEFAULT NULL,
  `q10_2` int DEFAULT NULL,
  `q10_3` int DEFAULT NULL,
  `q10_99` int DEFAULT NULL,
  `q10_oth` varchar(150) DEFAULT NULL,
  `q11_1` int DEFAULT NULL,
  `q11_2` int DEFAULT NULL,
  `q11_99` int DEFAULT NULL,
  `a11_oth` varchar(150) DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_41_audit`
--

CREATE TABLE `web_form_41_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_41_submission`
--

CREATE TABLE `web_form_41_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1_1` int DEFAULT NULL,
  `q1_2` int DEFAULT NULL,
  `q1_3` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q5` int DEFAULT NULL,
  `q6` decimal(10,2) DEFAULT NULL,
  `q6_a` decimal(10,2) DEFAULT NULL,
  `q7` int DEFAULT NULL,
  `q7_a` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q8_oth` varchar(150) DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q9_oth` varchar(150) DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q9_a_1` int DEFAULT NULL,
  `q9_a_2` int DEFAULT NULL,
  `q9_a_3` int DEFAULT NULL,
  `q9_a_99` int DEFAULT NULL,
  `q9_a_oth` varchar(150) DEFAULT NULL,
  `sec4_q10` varchar(10) DEFAULT NULL,
  `sec4_q10_a` int DEFAULT NULL,
  `sec5_q11` varchar(10) DEFAULT NULL,
  `sec5_q12` varchar(10) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q13_a_1` int DEFAULT NULL,
  `q13_a_2` int DEFAULT NULL,
  `q13_a_3` int DEFAULT NULL,
  `q13_a_99` int DEFAULT NULL,
  `q13_a_oth` varchar(150) DEFAULT NULL,
  `q13_b` int DEFAULT NULL,
  `sec5_q13_a` int DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15_1` int DEFAULT NULL,
  `q15_2` int DEFAULT NULL,
  `q15_3` int DEFAULT NULL,
  `q15_99` int DEFAULT NULL,
  `q15_oth` varchar(150) DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_42_audit`
--

CREATE TABLE `web_form_42_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_42_submission`
--

CREATE TABLE `web_form_42_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q3_oth` varchar(150) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q5_oth` varchar(150) DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q7` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10_1` int DEFAULT NULL,
  `q10_2` int DEFAULT NULL,
  `q10_3` int DEFAULT NULL,
  `q10_4` int DEFAULT NULL,
  `q10_5` int DEFAULT NULL,
  `q10_99` int DEFAULT NULL,
  `q10_oth` varchar(150) DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12_1` int DEFAULT NULL,
  `q12_2` int DEFAULT NULL,
  `q12_3` int DEFAULT NULL,
  `q12_4` int DEFAULT NULL,
  `q12_99` int DEFAULT NULL,
  `q12_oth` varchar(150) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q13_a` varchar(10) DEFAULT NULL,
  `q13_a_oth` varchar(150) DEFAULT NULL,
  `q13_b` varchar(10) DEFAULT NULL,
  `q13_b_oth` varchar(150) DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q16` int DEFAULT NULL,
  `q17` int DEFAULT NULL,
  `q18_1` int DEFAULT NULL,
  `q18_2` int DEFAULT NULL,
  `q18_3` int DEFAULT NULL,
  `q18_4` int DEFAULT NULL,
  `q18_5` int DEFAULT NULL,
  `q18_99` int DEFAULT NULL,
  `q18_oth` varchar(150) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q19_a` varchar(10) DEFAULT NULL,
  `q19_a_oth` varchar(150) DEFAULT NULL,
  `q19_b` varchar(10) DEFAULT NULL,
  `q19_b_oth` varchar(150) DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q21_oth` varchar(150) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q24_oth` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_43_audit`
--

CREATE TABLE `web_form_43_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_43_submission`
--

CREATE TABLE `web_form_43_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q2_oth` varchar(150) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q5_oth` varchar(150) DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q6_oth` varchar(150) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q8` int DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q11a_1` int DEFAULT NULL,
  `q11a_2` int DEFAULT NULL,
  `q11a_3` int DEFAULT NULL,
  `q11a_4` int DEFAULT NULL,
  `q11a_5` int DEFAULT NULL,
  `q11a_99` int DEFAULT NULL,
  `q11a_oth` varchar(150) DEFAULT NULL,
  `q12_1` int DEFAULT NULL,
  `q12_2` int DEFAULT NULL,
  `q12_3` int DEFAULT NULL,
  `q12_4` int DEFAULT NULL,
  `q12_5` int DEFAULT NULL,
  `q12_99` int DEFAULT NULL,
  `q12_oth` varchar(150) DEFAULT NULL,
  `q13_1` int DEFAULT NULL,
  `q13_2` int DEFAULT NULL,
  `q13_3` int DEFAULT NULL,
  `q13_4` int DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q15_inr` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q19` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_44_audit`
--

CREATE TABLE `web_form_44_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_44_submission`
--

CREATE TABLE `web_form_44_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q2_3` int DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q3_3` int DEFAULT NULL,
  `q3_4` int DEFAULT NULL,
  `q3_5` int DEFAULT NULL,
  `q3_6` int DEFAULT NULL,
  `q3_7` int DEFAULT NULL,
  `q3_8` int DEFAULT NULL,
  `q3_9` int DEFAULT NULL,
  `q3_10` int DEFAULT NULL,
  `q3_11` int DEFAULT NULL,
  `q3_12` int DEFAULT NULL,
  `q3_99` int DEFAULT NULL,
  `q3_oth` varchar(150) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6_1` int DEFAULT NULL,
  `q6_2` int DEFAULT NULL,
  `q6_3` int DEFAULT NULL,
  `q6_4` int DEFAULT NULL,
  `q6_5` int DEFAULT NULL,
  `q6_99` int DEFAULT NULL,
  `q6_oth` varchar(150) DEFAULT NULL,
  `q7_1` int DEFAULT NULL,
  `q7_2` int DEFAULT NULL,
  `q7_3` int DEFAULT NULL,
  `q7_4` int DEFAULT NULL,
  `q7_5` int DEFAULT NULL,
  `q7_99` int DEFAULT NULL,
  `q7_oth` varchar(150) DEFAULT NULL,
  `q9_1` int DEFAULT NULL,
  `q9_2` int DEFAULT NULL,
  `q9_3` int DEFAULT NULL,
  `q9_4` int DEFAULT NULL,
  `q9_5` int DEFAULT NULL,
  `q9_99` int DEFAULT NULL,
  `q9_oth` varchar(150) DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q11_a` varchar(10) DEFAULT NULL,
  `q12_1` int DEFAULT NULL,
  `q12_2` int DEFAULT NULL,
  `q12_3` int DEFAULT NULL,
  `q12_4` int DEFAULT NULL,
  `q12_99` int DEFAULT NULL,
  `q12_oth` varchar(150) DEFAULT NULL,
  `q13_1` int DEFAULT NULL,
  `q13_2` int DEFAULT NULL,
  `q13_3` int DEFAULT NULL,
  `q13_4` int DEFAULT NULL,
  `q13_5` int DEFAULT NULL,
  `q13_6` int DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q17_a` int DEFAULT NULL,
  `q17_b` int DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q18_oth` varchar(150) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_45_audit`
--

CREATE TABLE `web_form_45_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_45_submission`
--

CREATE TABLE `web_form_45_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q3_3` int DEFAULT NULL,
  `q3_4` int DEFAULT NULL,
  `q3_99` int DEFAULT NULL,
  `q3_oth` varchar(150) DEFAULT NULL,
  `q4` varchar(150) DEFAULT NULL,
  `q5` decimal(10,2) DEFAULT NULL,
  `q6` decimal(10,2) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q8_a` int DEFAULT NULL,
  `q8_b` int DEFAULT NULL,
  `q9_1` int DEFAULT NULL,
  `q9_2` int DEFAULT NULL,
  `q9_3` int DEFAULT NULL,
  `q9_99` int DEFAULT NULL,
  `q9_oth` varchar(150) DEFAULT NULL,
  `q10` decimal(10,2) DEFAULT NULL,
  `q11` decimal(10,2) DEFAULT NULL,
  `q12` decimal(10,2) DEFAULT NULL,
  `q13` decimal(10,2) DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` int DEFAULT NULL,
  `q17` int DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q18_oth` varchar(150) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q22_oth` varchar(150) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24_1` int DEFAULT NULL,
  `q24_2` int DEFAULT NULL,
  `q24_3` int DEFAULT NULL,
  `q24_4` int DEFAULT NULL,
  `q24_99` int DEFAULT NULL,
  `q24_oth` varchar(150) DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_46_audit`
--

CREATE TABLE `web_form_46_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_46_submission`
--

CREATE TABLE `web_form_46_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q1_oth` varchar(150) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q4_oth` varchar(150) DEFAULT NULL,
  `q5` int DEFAULT NULL,
  `q6` int DEFAULT NULL,
  `q7` int DEFAULT NULL,
  `q7_a` int DEFAULT NULL,
  `q8` int DEFAULT NULL,
  `q8_a` int DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13_1` int DEFAULT NULL,
  `q13_2` int DEFAULT NULL,
  `q13_3` int DEFAULT NULL,
  `q13_4` int DEFAULT NULL,
  `q14_1` int DEFAULT NULL,
  `q14_2` int DEFAULT NULL,
  `q14_3` int DEFAULT NULL,
  `q14_4` int DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q16_1` int DEFAULT NULL,
  `q16_2` int DEFAULT NULL,
  `q16_3` int DEFAULT NULL,
  `q16_99` int DEFAULT NULL,
  `q16_oth` varchar(150) DEFAULT NULL,
  `q17` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_47_audit`
--

CREATE TABLE `web_form_47_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_47_submission`
--

CREATE TABLE `web_form_47_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q3_a` int DEFAULT NULL,
  `q3_b` varchar(10) DEFAULT NULL,
  `q3_c` int DEFAULT NULL,
  `q3_d` decimal(10,2) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q4_a` varchar(150) DEFAULT NULL,
  `q5` int DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q7` decimal(10,2) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q10_a` int DEFAULT NULL,
  `q10_b` int DEFAULT NULL,
  `q11_1` int DEFAULT NULL,
  `q11_2` int DEFAULT NULL,
  `q11_3` int DEFAULT NULL,
  `q11_99` int DEFAULT NULL,
  `q11_oth` varchar(150) DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14_1` int DEFAULT NULL,
  `q14_2` int DEFAULT NULL,
  `q14_3` int DEFAULT NULL,
  `q14_99` int DEFAULT NULL,
  `q14_oth` varchar(150) DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q16` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_48_audit`
--

CREATE TABLE `web_form_48_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_48_submission`
--

CREATE TABLE `web_form_48_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q1_oth` varchar(150) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q2_oth` varchar(150) DEFAULT NULL,
  `q2_a` varchar(10) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q3_oth` varchar(150) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q7_oth` varchar(150) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15` varchar(10) DEFAULT NULL,
  `q15_oth` varchar(150) DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18_a` varchar(10) DEFAULT NULL,
  `q18_b` varchar(10) DEFAULT NULL,
  `q19` varchar(10) DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q21_oth` varchar(150) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q22_oth` varchar(150) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_49_audit`
--

CREATE TABLE `web_form_49_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_49_submission`
--

CREATE TABLE `web_form_49_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q4_oth` varchar(150) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q6_oth` varchar(150) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q8_oth` varchar(150) DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q9_oth` varchar(150) DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` int DEFAULT NULL,
  `q17` int DEFAULT NULL,
  `q18` int DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q20` varchar(150) DEFAULT NULL,
  `q21` varchar(10) DEFAULT NULL,
  `q22` varchar(10) DEFAULT NULL,
  `q22_oth` varchar(150) DEFAULT NULL,
  `q23` varchar(10) DEFAULT NULL,
  `q23_oth` varchar(150) DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q24_oth` varchar(150) DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` varchar(10) DEFAULT NULL,
  `q27` varchar(10) DEFAULT NULL,
  `q27_oth` varchar(150) DEFAULT NULL,
  `q28` varchar(10) DEFAULT NULL,
  `q29` varchar(10) DEFAULT NULL,
  `q30` int DEFAULT NULL,
  `q31` int DEFAULT NULL,
  `q32_1` int DEFAULT NULL,
  `q32_2` int DEFAULT NULL,
  `q32_3` int DEFAULT NULL,
  `q32_4` int DEFAULT NULL,
  `q32_99` int DEFAULT NULL,
  `q32_oth` varchar(150) DEFAULT NULL,
  `q33` varchar(10) DEFAULT NULL,
  `q33_oth` varchar(150) DEFAULT NULL,
  `q34_1` int DEFAULT NULL,
  `q34_2` int DEFAULT NULL,
  `q34_3` int DEFAULT NULL,
  `q34_4` int DEFAULT NULL,
  `q34_99` int DEFAULT NULL,
  `q34_oth` varchar(150) DEFAULT NULL,
  `q35` varchar(10) DEFAULT NULL,
  `q36` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_50_audit`
--

CREATE TABLE `web_form_50_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_50_submission`
--

CREATE TABLE `web_form_50_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2_a` varchar(150) DEFAULT NULL,
  `q2_b` varchar(150) DEFAULT NULL,
  `q2_c` varchar(150) DEFAULT NULL,
  `q3_a` int DEFAULT NULL,
  `q3_b` int DEFAULT NULL,
  `q3_c` int DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5` varchar(10) DEFAULT NULL,
  `q5_a` int DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q6_oth` varchar(150) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q7_a` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` int DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13_a` int DEFAULT NULL,
  `q13_b` int DEFAULT NULL,
  `q13_c` int DEFAULT NULL,
  `q14` int DEFAULT NULL,
  `q15` int DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(150) DEFAULT NULL,
  `q17_a` int DEFAULT NULL,
  `q17_b` int DEFAULT NULL,
  `q18` int DEFAULT NULL,
  `q19` int DEFAULT NULL,
  `q20` varchar(10) DEFAULT NULL,
  `q21` varchar(150) DEFAULT NULL,
  `q21_a` int DEFAULT NULL,
  `q21_b` int DEFAULT NULL,
  `q22` int DEFAULT NULL,
  `q23` int DEFAULT NULL,
  `q24` varchar(10) DEFAULT NULL,
  `q25` varchar(10) DEFAULT NULL,
  `q26` varchar(150) DEFAULT NULL,
  `q27` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_51_audit`
--

CREATE TABLE `web_form_51_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_51_submission`
--

CREATE TABLE `web_form_51_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `q2_a` varchar(10) DEFAULT NULL,
  `q2_b` varchar(10) DEFAULT NULL,
  `q2_c` varchar(10) DEFAULT NULL,
  `q2_d` int DEFAULT NULL,
  `q2_e` varchar(150) DEFAULT NULL,
  `q2_f` varchar(10) DEFAULT NULL,
  `q2_g` varchar(10) DEFAULT NULL,
  `q2_h` varchar(150) DEFAULT NULL,
  `q3_1` int DEFAULT NULL,
  `q3_2` int DEFAULT NULL,
  `q3_99` int DEFAULT NULL,
  `q3_oth` varchar(150) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q5_4` int DEFAULT NULL,
  `q5_99` int DEFAULT NULL,
  `q5_oth` varchar(150) DEFAULT NULL,
  `q6_a` decimal(10,2) DEFAULT NULL,
  `q6_b` decimal(10,2) DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` varchar(10) DEFAULT NULL,
  `q10_a` int DEFAULT NULL,
  `q10_b` int DEFAULT NULL,
  `q11` varchar(10) DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13_1` int DEFAULT NULL,
  `q13_2` int DEFAULT NULL,
  `q13_3` int DEFAULT NULL,
  `q13_4` int DEFAULT NULL,
  `q13_5` int DEFAULT NULL,
  `q13_6` int DEFAULT NULL,
  `q13_99` int DEFAULT NULL,
  `q13_oth` varchar(150) DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q15_1` int DEFAULT NULL,
  `q15_2` int DEFAULT NULL,
  `q15_3` int DEFAULT NULL,
  `q15_4` int DEFAULT NULL,
  `q15_99` int DEFAULT NULL,
  `q15_oth` varchar(150) DEFAULT NULL,
  `q16` varchar(10) DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_52_audit`
--

CREATE TABLE `web_form_52_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_52_submission`
--

CREATE TABLE `web_form_52_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` varchar(10) DEFAULT NULL,
  `q2_1` int DEFAULT NULL,
  `q2_2` int DEFAULT NULL,
  `q2_99` int DEFAULT NULL,
  `q2_oth` varchar(150) DEFAULT NULL,
  `q3` int DEFAULT NULL,
  `q4` int DEFAULT NULL,
  `q5_1` int DEFAULT NULL,
  `q5_2` int DEFAULT NULL,
  `q5_3` int DEFAULT NULL,
  `q5_99` int DEFAULT NULL,
  `q5_oth` varchar(150) DEFAULT NULL,
  `q6` varchar(10) DEFAULT NULL,
  `q6_a` int DEFAULT NULL,
  `q7` varchar(10) DEFAULT NULL,
  `q7_a` int DEFAULT NULL,
  `q7_b` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q8_a` varchar(10) DEFAULT NULL,
  `q8_a_oth` varchar(150) DEFAULT NULL,
  `q9` decimal(10,2) DEFAULT NULL,
  `q10` decimal(10,2) DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` int DEFAULT NULL,
  `q13` int DEFAULT NULL,
  `q14` varchar(10) DEFAULT NULL,
  `q14_a` int DEFAULT NULL,
  `q15_1` int DEFAULT NULL,
  `q15_2` int DEFAULT NULL,
  `q15_3` int DEFAULT NULL,
  `q15_99` int DEFAULT NULL,
  `q15_oth` varchar(150) DEFAULT NULL,
  `q16` int DEFAULT NULL,
  `q17` varchar(10) DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q19` varchar(150) DEFAULT NULL,
  `q20` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_53_audit`
--

CREATE TABLE `web_form_53_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_53_submission`
--

CREATE TABLE `web_form_53_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `number_status` varchar(10) DEFAULT NULL,
  `call_not_ring` varchar(10) DEFAULT NULL,
  `call_ring_status` varchar(10) DEFAULT NULL,
  `q_call_status` varchar(10) DEFAULT NULL,
  `call_reschedule` datetime DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `callid` varchar(50) DEFAULT NULL,
  `consent` varchar(10) DEFAULT NULL,
  `q1` int DEFAULT NULL,
  `q2` int DEFAULT NULL,
  `q3` varchar(10) DEFAULT NULL,
  `q4` varchar(10) DEFAULT NULL,
  `q5` int DEFAULT NULL,
  `q6` int DEFAULT NULL,
  `q7` int DEFAULT NULL,
  `q8` varchar(10) DEFAULT NULL,
  `q9` int DEFAULT NULL,
  `q10` varchar(10) DEFAULT NULL,
  `q11` int DEFAULT NULL,
  `q12` varchar(10) DEFAULT NULL,
  `q13` varchar(10) DEFAULT NULL,
  `q14_1` int DEFAULT NULL,
  `q14_2` int DEFAULT NULL,
  `q14_3` int DEFAULT NULL,
  `q15_1` int DEFAULT NULL,
  `q15_2` int DEFAULT NULL,
  `q15_99` int DEFAULT NULL,
  `q15_oth` varchar(150) DEFAULT NULL,
  `q16` varchar(150) DEFAULT NULL,
  `q17_1` int DEFAULT NULL,
  `q17_2` int DEFAULT NULL,
  `q17_3` int DEFAULT NULL,
  `q17_99` int DEFAULT NULL,
  `q17_oth` varchar(150) DEFAULT NULL,
  `q18` varchar(10) DEFAULT NULL,
  `q19` varchar(150) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_54_audit`
--

CREATE TABLE `web_form_54_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_54_submission`
--

CREATE TABLE `web_form_54_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `resp_age` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `resp_name` varchar(255) DEFAULT NULL,
  `resp_caste_jati` varchar(255) DEFAULT NULL,
  `q6` varchar(255) DEFAULT NULL,
  `q9` varchar(255) DEFAULT NULL,
  `q10` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `ac_code` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q1a` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q9` varchar(150) DEFAULT NULL,
  `qc_q2_a` varchar(10) DEFAULT NULL,
  `qc_q3_a_oth` varchar(150) DEFAULT NULL,
  `qc_q5_a_oth` varchar(150) DEFAULT NULL,
  `qc_q6_a_oth` varchar(150) DEFAULT NULL,
  `qc_q4_a_oth` varchar(150) DEFAULT NULL,
  `qc_q4_a` varchar(255) DEFAULT NULL,
  `qc_q5_a` varchar(255) DEFAULT NULL,
  `qc_q6_a` varchar(255) DEFAULT NULL,
  `qc_q3_a` varchar(255) DEFAULT NULL,
  `qc_q1b_age` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q1b` int DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_57_audit`
--

CREATE TABLE `web_form_57_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_57_submission`
--

CREATE TABLE `web_form_57_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `consent` varchar(255) DEFAULT NULL,
  `resp_age` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `locality` varchar(255) DEFAULT NULL,
  `resp_occupation` varchar(255) DEFAULT NULL,
  `sec2a_q1` varchar(255) DEFAULT NULL,
  `sec2a_q2` varchar(255) DEFAULT NULL,
  `sec2a_q3` varchar(255) DEFAULT NULL,
  `sec2a_q5` varchar(255) DEFAULT NULL,
  `sec2a_q6` varchar(255) DEFAULT NULL,
  `sec5a_q2` varchar(255) DEFAULT NULL,
  `sec5a_q10` varchar(255) DEFAULT NULL,
  `sec5b_a` varchar(255) DEFAULT NULL,
  `sec5b_e_q12` varchar(255) DEFAULT NULL,
  `sec6_q1_a` varchar(255) DEFAULT NULL,
  `sec3_q1` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `sec4b_q14` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `qc_audio_status` varchar(10) DEFAULT NULL,
  `qc_q1` varchar(10) DEFAULT NULL,
  `qc_q2` varchar(10) DEFAULT NULL,
  `qc_q3` varchar(10) DEFAULT NULL,
  `qc_q4` varchar(10) DEFAULT NULL,
  `qc_q5` varchar(10) DEFAULT NULL,
  `random` int DEFAULT NULL,
  `qc_q6` varchar(10) DEFAULT NULL,
  `qc_q7` varchar(10) DEFAULT NULL,
  `qc_q8` varchar(10) DEFAULT NULL,
  `qc_q9` varchar(10) DEFAULT NULL,
  `qc_q10` varchar(10) DEFAULT NULL,
  `qc_q11` varchar(10) DEFAULT NULL,
  `qc_q12` varchar(10) DEFAULT NULL,
  `qc_q13` varchar(10) DEFAULT NULL,
  `qc_q14` varchar(10) DEFAULT NULL,
  `qc_q15` varchar(10) DEFAULT NULL,
  `qc_q16` varchar(10) DEFAULT NULL,
  `qc_q17` varchar(10) DEFAULT NULL,
  `qc_q18` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_58_audit`
--

CREATE TABLE `web_form_58_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_58_submission`
--

CREATE TABLE `web_form_58_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `section12` varchar(255) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_60_audit`
--

CREATE TABLE `web_form_60_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_60_submission`
--

CREATE TABLE `web_form_60_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `server_id` int DEFAULT NULL,
  `consent` varchar(255) DEFAULT NULL,
  `resp_age` varchar(255) DEFAULT NULL,
  `resp_gender` varchar(255) DEFAULT NULL,
  `sec2a_q1` varchar(255) DEFAULT NULL,
  `sec2a_q2` varchar(255) DEFAULT NULL,
  `sec2a_q3` varchar(255) DEFAULT NULL,
  `sec2a_q5` varchar(255) DEFAULT NULL,
  `sec2a_q6` varchar(255) DEFAULT NULL,
  `sec5a_q2` varchar(255) DEFAULT NULL,
  `sec5a_q10` varchar(255) DEFAULT NULL,
  `sec5b_a` varchar(255) DEFAULT NULL,
  `sec5b_e_q12` varchar(255) DEFAULT NULL,
  `sec6_q1_a` varchar(255) DEFAULT NULL,
  `sec4b_q14` varchar(255) DEFAULT NULL,
  `telecaller_id` int DEFAULT NULL,
  `telecaller_name` varchar(255) DEFAULT NULL,
  `consent_new` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `reqc_audio_status` varchar(10) DEFAULT NULL,
  `reqc_q1` varchar(10) DEFAULT NULL,
  `reqc_q2` varchar(10) DEFAULT NULL,
  `reqc_q3` varchar(10) DEFAULT NULL,
  `reqc_random` int DEFAULT NULL,
  `reqc_q6` varchar(10) DEFAULT NULL,
  `reqc_q7` varchar(10) DEFAULT NULL,
  `reqc_q8` varchar(10) DEFAULT NULL,
  `reqc_q9` varchar(10) DEFAULT NULL,
  `reqc_q10` varchar(10) DEFAULT NULL,
  `reqc_q11` varchar(10) DEFAULT NULL,
  `reqc_q12` varchar(10) DEFAULT NULL,
  `reqc_q13` varchar(10) DEFAULT NULL,
  `reqc_q14` varchar(10) DEFAULT NULL,
  `reqc_q16` varchar(10) DEFAULT NULL,
  `reqc_q17` varchar(10) DEFAULT NULL,
  `reqc_q18` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0',
  `choose_survey` varchar(255) DEFAULT NULL,
  `sec6_q1` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_61_audit`
--

CREATE TABLE `web_form_61_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_61_submission`
--

CREATE TABLE `web_form_61_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `ques1` varchar(10) DEFAULT NULL,
  `question2` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_62_audit`
--

CREATE TABLE `web_form_62_audit` (
  `id` int NOT NULL,
  `server_id` int DEFAULT NULL,
  `question_tag` varchar(65) DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_62_submission`
--

CREATE TABLE `web_form_62_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `submission_date` date DEFAULT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(20) NOT NULL,
  `q1` varchar(6) DEFAULT NULL,
  `q2` varchar(10) DEFAULT NULL,
  `progress_percentage` int DEFAULT NULL,
  `ip_address` varchar(20) DEFAULT NULL,
  `language_tag` varchar(10) DEFAULT NULL,
  `user_device` varchar(50) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `user_platform` varchar(50) DEFAULT NULL,
  `user_platform_version` varchar(50) DEFAULT NULL,
  `user_browser` varchar(50) DEFAULT NULL,
  `user_browser_version` varchar(20) DEFAULT NULL,
  `user_timezone` varchar(30) DEFAULT NULL,
  `user_local_startdatetime` varchar(30) DEFAULT NULL,
  `user_localdatetime` varchar(30) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `status_terminate` int DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_language`
--

CREATE TABLE `web_form_language` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `web_form_id` int NOT NULL,
  `language_tag` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Language Short Code (en,hi)',
  `language_title_en` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Language Name in English',
  `language_title` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Language Name',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_question`
--

CREATE TABLE `web_form_question` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `web_form_id` int NOT NULL,
  `parent_id` int DEFAULT NULL COMMENT 'This Will Work on Section Wise',
  `question_tag` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'Question Tag for Database',
  `question_type` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'select,select1,string,int,disp',
  `question_position` int NOT NULL COMMENT 'Rendering Position of Question',
  `question_required` int NOT NULL DEFAULT '0' COMMENT '1=Yes,0=No',
  `question_required_condition` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `question_custom_condition` varchar(512) DEFAULT NULL,
  `question_custom_message` varchar(512) DEFAULT NULL,
  `question_title` varchar(1500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'Question Title',
  `question_title_short` varchar(255) DEFAULT NULL,
  `question_description` text,
  `question_hint` varchar(512) DEFAULT NULL,
  `question_image` varchar(255) DEFAULT NULL,
  `question_no` int DEFAULT '1',
  `question_use_as_language_change` int DEFAULT '0',
  `int_min` int DEFAULT NULL,
  `int_min_error_msg` varchar(255) DEFAULT NULL,
  `int_max` int DEFAULT NULL,
  `int_max_error_msg` varchar(255) DEFAULT NULL,
  `string_min` int DEFAULT NULL,
  `string_max` int DEFAULT NULL,
  `string_as_email` tinyint(1) DEFAULT '0',
  `string_as_number` tinyint(1) DEFAULT '0',
  `decimal_min` decimal(10,2) DEFAULT NULL,
  `decimal_max` decimal(10,2) DEFAULT NULL,
  `random_start` int DEFAULT NULL,
  `random_end` int DEFAULT NULL,
  `grid_random_order` int DEFAULT NULL,
  `error_message` varchar(150) DEFAULT NULL,
  `select_dk_cs_option_value` varchar(255) DEFAULT NULL,
  `select_max_selection` int DEFAULT NULL,
  `select1_use_as_range_slider` int DEFAULT '0',
  `select1_min_range` int DEFAULT '0',
  `select1_max_range` int DEFAULT '0',
  `select1_step_range` int DEFAULT NULL,
  `string_select1_other_option_value` varchar(10) DEFAULT NULL,
  `string_select1_other_as_int` int DEFAULT '0',
  `option_type` int DEFAULT NULL COMMENT '1=Vertical,2=Horizantal',
  `option_random` int DEFAULT '0',
  `option_random_start` varchar(255) DEFAULT NULL,
  `option_random_end` varchar(255) DEFAULT NULL,
  `option_from_file` int DEFAULT NULL,
  `option_from_file_name` varchar(255) DEFAULT NULL,
  `option_from_file_value_column` varchar(64) DEFAULT NULL,
  `option_from_file_label_column` varchar(64) DEFAULT NULL,
  `option_from_file_filter_question` varchar(64) DEFAULT NULL,
  `option_from_file_filter_csv_column` varchar(64) DEFAULT NULL,
  `option_from_file_operator` varchar(10) DEFAULT NULL,
  `option_from_file_has_language` int DEFAULT '0',
  `option_from_file_random` int DEFAULT '0',
  `use_in_filter` tinyint DEFAULT '0',
  `show_in_dashboard` tinyint(1) DEFAULT '0',
  `save_timestamp` tinyint(1) DEFAULT '0',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1' COMMENT '1=Active,2=Inactive'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_question_custom_condition`
--

CREATE TABLE `web_form_question_custom_condition` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `web_form_id` int NOT NULL,
  `question_id` int NOT NULL,
  `depend_question_id` int DEFAULT NULL,
  `depend_operator` varchar(10) DEFAULT NULL,
  `depend_value` varchar(255) DEFAULT NULL,
  `depend_value_quesion_id` int DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_question_display_condition`
--

CREATE TABLE `web_form_question_display_condition` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `web_form_id` int NOT NULL,
  `question_id` int NOT NULL,
  `depend_question_id` int DEFAULT NULL,
  `depend_operator` varchar(10) DEFAULT NULL,
  `depend_value` varchar(255) DEFAULT NULL,
  `mark_as_global` int DEFAULT '0',
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_question_option`
--

CREATE TABLE `web_form_question_option` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `web_form_id` int NOT NULL,
  `question_id` int NOT NULL COMMENT 'Question id from question table',
  `option_position` int NOT NULL COMMENT 'Rendering Position of Option',
  `option_value` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'Value for Database',
  `option_class` varchar(255) DEFAULT NULL,
  `option_title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Label For Form',
  `created_by` int DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_submission`
--

CREATE TABLE `web_form_submission` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `web_form_id` int NOT NULL,
  `form_version` int DEFAULT NULL,
  `submission_token` varchar(255) NOT NULL,
  `submission_date` date DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_translation`
--

CREATE TABLE `web_form_translation` (
  `id` int NOT NULL,
  `organization_id` int NOT NULL,
  `project_id` int NOT NULL,
  `web_form_id` int NOT NULL,
  `parent_id` int DEFAULT NULL,
  `language_tag` varchar(10) NOT NULL,
  `translation_table` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `translation_column` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `translation` text,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_form_user`
--

CREATE TABLE `web_form_user` (
  `id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `web_form_id` int DEFAULT NULL,
  `data_submit` tinyint(1) NOT NULL DEFAULT '0',
  `psu_code` varchar(255) DEFAULT NULL,
  `param1` varchar(512) DEFAULT NULL,
  `param2` varchar(512) DEFAULT NULL,
  `param3` varchar(512) DEFAULT NULL,
  `param4` varchar(512) DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `whatsapp_notification_log`
--

CREATE TABLE `whatsapp_notification_log` (
  `id` int NOT NULL,
  `module` varchar(100) NOT NULL,
  `action` varchar(512) DEFAULT NULL,
  `recipient_mobile_number` varchar(12) DEFAULT NULL,
  `message_body` longtext,
  `sent_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `response` longtext,
  `date` date DEFAULT NULL,
  `organization_id` int DEFAULT NULL,
  `created_at` int DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_at` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `status` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `api_app_detail`
--
ALTER TABLE `api_app_detail`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `api_log`
--
ALTER TABLE `api_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `index_app_id` (`app_id`),
  ADD KEY `index_version_no` (`version_no`),
  ADD KEY `index_imei_no` (`imei_no`),
  ADD KEY `index_time` (`time`),
  ADD KEY `index_request_url` (`request_url`),
  ADD KEY `index_http_response_code` (`http_response_code`),
  ADD KEY `index_api_response_status` (`api_response_status`),
  ADD KEY `index_created_at` (`created_at`);

--
-- Indexes for table `auth_assignment`
--
ALTER TABLE `auth_assignment`
  ADD PRIMARY KEY (`item_name`,`user_id`);

--
-- Indexes for table `auth_item`
--
ALTER TABLE `auth_item`
  ADD PRIMARY KEY (`name`),
  ADD KEY `rule_name` (`rule_name`),
  ADD KEY `idx-auth_item-type` (`type`);

--
-- Indexes for table `auth_item_child`
--
ALTER TABLE `auth_item_child`
  ADD PRIMARY KEY (`parent`,`child`),
  ADD KEY `child` (`child`);

--
-- Indexes for table `auth_rule`
--
ALTER TABLE `auth_rule`
  ADD PRIMARY KEY (`name`);

--
-- Indexes for table `cli_log`
--
ALTER TABLE `cli_log`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `collect_login_log`
--
ALTER TABLE `collect_login_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `index_user_id` (`user_id`),
  ADD KEY `index_imei_no` (`device_id`),
  ADD KEY `index_os_version` (`os_version`),
  ADD KEY `index_app_version` (`app_version`),
  ADD KEY `index_status` (`status`);

--
-- Indexes for table `cronrequest`
--
ALTER TABLE `cronrequest`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `cronrequest_command`
--
ALTER TABLE `cronrequest_command`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `crontab`
--
ALTER TABLE `crontab`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `crontab_log`
--
ALTER TABLE `crontab_log`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `firebase_notification_log`
--
ALTER TABLE `firebase_notification_log`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `form`
--
ALTER TABLE `form`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `instance_id` (`instance_id`);

--
-- Indexes for table `form_36_data`
--
ALTER TABLE `form_36_data`
  ADD PRIMARY KEY (`server_id`),
  ADD KEY `serial_no` (`serial_no`);

--
-- Indexes for table `form_36_rp_microfinance`
--
ALTER TABLE `form_36_rp_microfinance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `server_id_2` (`server_id`,`repeat_data_id`),
  ADD KEY `server_id` (`server_id`,`serial_no`,`repeat_data_id`);

--
-- Indexes for table `form_36_rp_tolahs`
--
ALTER TABLE `form_36_rp_tolahs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `server_id_2` (`server_id`,`repeat_data_id`),
  ADD KEY `server_id` (`server_id`,`serial_no`,`repeat_data_id`);

--
-- Indexes for table `form_dynamic_table`
--
ALTER TABLE `form_dynamic_table`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `form_history`
--
ALTER TABLE `form_history`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `form_instance`
--
ALTER TABLE `form_instance`
  ADD PRIMARY KEY (`id`),
  ADD KEY `formid_status_userId` (`form_id`,`status`,`user_id`),
  ADD KEY `Index_deviceid_formid_appinstanceid_instancefilesize` (`device_id`,`form_id`,`instance_file_size`,`app_instance_id`);

--
-- Indexes for table `form_instance_attachment_details`
--
ALTER TABLE `form_instance_attachment_details`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `form_instance_change_data`
--
ALTER TABLE `form_instance_change_data`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `form_instance_change_history`
--
ALTER TABLE `form_instance_change_history`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `form_structure`
--
ALTER TABLE `form_structure`
  ADD UNIQUE KEY `uniquenode` (`form_id`,`nodeset`),
  ADD KEY `id` (`id`);

--
-- Indexes for table `instance`
--
ALTER TABLE `instance`
  ADD PRIMARY KEY (`server_id`);

--
-- Indexes for table `master_ac`
--
ALTER TABLE `master_ac`
  ADD PRIMARY KEY (`ac_code`);

--
-- Indexes for table `master_country`
--
ALTER TABLE `master_country`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_district`
--
ALTER TABLE `master_district`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_language`
--
ALTER TABLE `master_language`
  ADD PRIMARY KEY (`language_tag`);

--
-- Indexes for table `master_state`
--
ALTER TABLE `master_state`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `master_timezone`
--
ALTER TABLE `master_timezone`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `organization`
--
ALTER TABLE `organization`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `organization_limit`
--
ALTER TABLE `organization_limit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `portal`
--
ALTER TABLE `portal`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `module_id` (`module_id`);

--
-- Indexes for table `portal_user`
--
ALTER TABLE `portal_user`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `project`
--
ALTER TABLE `project`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `qc_cloud_tele_api_log`
--
ALTER TABLE `qc_cloud_tele_api_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_072023`
--
ALTER TABLE `qc_cloud_tele_api_log_072023`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_2022`
--
ALTER TABLE `qc_cloud_tele_api_log_2022`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_197001`
--
ALTER TABLE `qc_cloud_tele_api_log_197001`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202308`
--
ALTER TABLE `qc_cloud_tele_api_log_202308`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202309`
--
ALTER TABLE `qc_cloud_tele_api_log_202309`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202310`
--
ALTER TABLE `qc_cloud_tele_api_log_202310`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202311`
--
ALTER TABLE `qc_cloud_tele_api_log_202311`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202312`
--
ALTER TABLE `qc_cloud_tele_api_log_202312`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202401`
--
ALTER TABLE `qc_cloud_tele_api_log_202401`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202402`
--
ALTER TABLE `qc_cloud_tele_api_log_202402`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202404`
--
ALTER TABLE `qc_cloud_tele_api_log_202404`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202405`
--
ALTER TABLE `qc_cloud_tele_api_log_202405`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `qc_cloud_tele_api_log_202406`
--
ALTER TABLE `qc_cloud_tele_api_log_202406`
  ADD PRIMARY KEY (`id`),
  ADD KEY `callid` (`callid`),
  ADD KEY `project_name` (`project_name`),
  ADD KEY `qc_form_name` (`qc_form_name`),
  ADD KEY `request_date` (`request_date`),
  ADD KEY `callStatus` (`callStatus`),
  ADD KEY `tele_caller_id` (`tele_caller_id`),
  ADD KEY `tele_caller_id_2` (`tele_caller_id`);

--
-- Indexes for table `session`
--
ALTER TABLE `session`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `team`
--
ALTER TABLE `team`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_unique_username` (`username`),
  ADD UNIQUE KEY `user_unique_email` (`email`);

--
-- Indexes for table `user_form`
--
ALTER TABLE `user_form`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`form_id`);

--
-- Indexes for table `user_log`
--
ALTER TABLE `user_log`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user_organization`
--
ALTER TABLE `user_organization`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`organization_id`);

--
-- Indexes for table `user_profile`
--
ALTER TABLE `user_profile`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `user_project`
--
ALTER TABLE `user_project`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`project_id`);

--
-- Indexes for table `user_team`
--
ALTER TABLE `user_team`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`organization_id`);

--
-- Indexes for table `vendor_registration`
--
ALTER TABLE `vendor_registration`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phone` (`phone`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `voice_broadcast_announcement`
--
ALTER TABLE `voice_broadcast_announcement`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `voice_broadcast_log`
--
ALTER TABLE `voice_broadcast_log`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `voice_broadcast_log_detail`
--
ALTER TABLE `voice_broadcast_log_detail`
  ADD PRIMARY KEY (`id`),
  ADD KEY `voice_broadcast_log_id` (`voice_broadcast_log_id`,`call_report`);

--
-- Indexes for table `web_form`
--
ALTER TABLE `web_form`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_1_audit`
--
ALTER TABLE `web_form_1_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_1_submission`
--
ALTER TABLE `web_form_1_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_2_audit`
--
ALTER TABLE `web_form_2_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_2_submission`
--
ALTER TABLE `web_form_2_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_3_audit`
--
ALTER TABLE `web_form_3_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_3_submission`
--
ALTER TABLE `web_form_3_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_5_audit`
--
ALTER TABLE `web_form_5_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_5_submission`
--
ALTER TABLE `web_form_5_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_6_audit`
--
ALTER TABLE `web_form_6_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_6_submission`
--
ALTER TABLE `web_form_6_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_7_audit`
--
ALTER TABLE `web_form_7_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_7_submission`
--
ALTER TABLE `web_form_7_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_8_audit`
--
ALTER TABLE `web_form_8_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_8_submission`
--
ALTER TABLE `web_form_8_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_9_audit`
--
ALTER TABLE `web_form_9_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_9_submission`
--
ALTER TABLE `web_form_9_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_10_audit`
--
ALTER TABLE `web_form_10_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_10_submission`
--
ALTER TABLE `web_form_10_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_11_audit`
--
ALTER TABLE `web_form_11_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_11_submission`
--
ALTER TABLE `web_form_11_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_12_audit`
--
ALTER TABLE `web_form_12_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_12_submission`
--
ALTER TABLE `web_form_12_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_13_audit`
--
ALTER TABLE `web_form_13_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_13_submission`
--
ALTER TABLE `web_form_13_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_14_audit`
--
ALTER TABLE `web_form_14_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_14_submission`
--
ALTER TABLE `web_form_14_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_15_audit`
--
ALTER TABLE `web_form_15_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_15_submission`
--
ALTER TABLE `web_form_15_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_16_audit`
--
ALTER TABLE `web_form_16_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_16_submission`
--
ALTER TABLE `web_form_16_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_17_audit`
--
ALTER TABLE `web_form_17_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_17_submission`
--
ALTER TABLE `web_form_17_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_18_audit`
--
ALTER TABLE `web_form_18_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_18_submission`
--
ALTER TABLE `web_form_18_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_19_audit`
--
ALTER TABLE `web_form_19_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_19_submission`
--
ALTER TABLE `web_form_19_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_20_audit`
--
ALTER TABLE `web_form_20_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_20_submission`
--
ALTER TABLE `web_form_20_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_21_audit`
--
ALTER TABLE `web_form_21_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_21_submission`
--
ALTER TABLE `web_form_21_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_22_audit`
--
ALTER TABLE `web_form_22_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_22_submission`
--
ALTER TABLE `web_form_22_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_23_audit`
--
ALTER TABLE `web_form_23_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_23_submission`
--
ALTER TABLE `web_form_23_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_24_audit`
--
ALTER TABLE `web_form_24_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_24_submission`
--
ALTER TABLE `web_form_24_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_25_audit`
--
ALTER TABLE `web_form_25_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_25_submission`
--
ALTER TABLE `web_form_25_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_26_audit`
--
ALTER TABLE `web_form_26_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_26_submission`
--
ALTER TABLE `web_form_26_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_27_audit`
--
ALTER TABLE `web_form_27_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_27_submission`
--
ALTER TABLE `web_form_27_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_28_audit`
--
ALTER TABLE `web_form_28_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_28_submission`
--
ALTER TABLE `web_form_28_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_29_audit`
--
ALTER TABLE `web_form_29_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_29_submission`
--
ALTER TABLE `web_form_29_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_30_audit`
--
ALTER TABLE `web_form_30_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_30_submission`
--
ALTER TABLE `web_form_30_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_31_audit`
--
ALTER TABLE `web_form_31_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_31_submission`
--
ALTER TABLE `web_form_31_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_32_audit`
--
ALTER TABLE `web_form_32_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_32_submission`
--
ALTER TABLE `web_form_32_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_33_audit`
--
ALTER TABLE `web_form_33_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_33_submission`
--
ALTER TABLE `web_form_33_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_34_audit`
--
ALTER TABLE `web_form_34_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_34_submission`
--
ALTER TABLE `web_form_34_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_35_audit`
--
ALTER TABLE `web_form_35_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_35_submission`
--
ALTER TABLE `web_form_35_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_36_audit`
--
ALTER TABLE `web_form_36_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_36_submission`
--
ALTER TABLE `web_form_36_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_37_audit`
--
ALTER TABLE `web_form_37_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_37_submission`
--
ALTER TABLE `web_form_37_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_38_audit`
--
ALTER TABLE `web_form_38_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_38_submission`
--
ALTER TABLE `web_form_38_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_39_audit`
--
ALTER TABLE `web_form_39_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_39_submission`
--
ALTER TABLE `web_form_39_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_40_audit`
--
ALTER TABLE `web_form_40_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_40_submission`
--
ALTER TABLE `web_form_40_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_41_audit`
--
ALTER TABLE `web_form_41_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_41_submission`
--
ALTER TABLE `web_form_41_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_42_audit`
--
ALTER TABLE `web_form_42_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_42_submission`
--
ALTER TABLE `web_form_42_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_43_audit`
--
ALTER TABLE `web_form_43_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_43_submission`
--
ALTER TABLE `web_form_43_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_44_audit`
--
ALTER TABLE `web_form_44_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_44_submission`
--
ALTER TABLE `web_form_44_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_45_audit`
--
ALTER TABLE `web_form_45_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_45_submission`
--
ALTER TABLE `web_form_45_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_46_audit`
--
ALTER TABLE `web_form_46_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_46_submission`
--
ALTER TABLE `web_form_46_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_47_audit`
--
ALTER TABLE `web_form_47_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_47_submission`
--
ALTER TABLE `web_form_47_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_48_audit`
--
ALTER TABLE `web_form_48_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_48_submission`
--
ALTER TABLE `web_form_48_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_49_audit`
--
ALTER TABLE `web_form_49_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_49_submission`
--
ALTER TABLE `web_form_49_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_50_audit`
--
ALTER TABLE `web_form_50_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_50_submission`
--
ALTER TABLE `web_form_50_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_51_audit`
--
ALTER TABLE `web_form_51_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_51_submission`
--
ALTER TABLE `web_form_51_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_52_audit`
--
ALTER TABLE `web_form_52_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_52_submission`
--
ALTER TABLE `web_form_52_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_53_audit`
--
ALTER TABLE `web_form_53_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_53_submission`
--
ALTER TABLE `web_form_53_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_54_audit`
--
ALTER TABLE `web_form_54_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_54_submission`
--
ALTER TABLE `web_form_54_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_57_audit`
--
ALTER TABLE `web_form_57_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_57_submission`
--
ALTER TABLE `web_form_57_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_58_audit`
--
ALTER TABLE `web_form_58_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_58_submission`
--
ALTER TABLE `web_form_58_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_60_audit`
--
ALTER TABLE `web_form_60_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_60_submission`
--
ALTER TABLE `web_form_60_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_61_audit`
--
ALTER TABLE `web_form_61_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_61_submission`
--
ALTER TABLE `web_form_61_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_62_audit`
--
ALTER TABLE `web_form_62_audit`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_62_submission`
--
ALTER TABLE `web_form_62_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_language`
--
ALTER TABLE `web_form_language`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `form_id` (`web_form_id`,`language_tag`);

--
-- Indexes for table `web_form_question`
--
ALTER TABLE `web_form_question`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_question_custom_condition`
--
ALTER TABLE `web_form_question_custom_condition`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_question_display_condition`
--
ALTER TABLE `web_form_question_display_condition`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_question_option`
--
ALTER TABLE `web_form_question_option`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `web_form_submission`
--
ALTER TABLE `web_form_submission`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `submission_token` (`submission_token`);

--
-- Indexes for table `web_form_translation`
--
ALTER TABLE `web_form_translation`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `form_id` (`web_form_id`,`language_tag`,`translation_table`,`translation_column`,`parent_id`) USING BTREE;

--
-- Indexes for table `web_form_user`
--
ALTER TABLE `web_form_user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`web_form_id`);

--
-- Indexes for table `whatsapp_notification_log`
--
ALTER TABLE `whatsapp_notification_log`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `api_app_detail`
--
ALTER TABLE `api_app_detail`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `api_log`
--
ALTER TABLE `api_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cli_log`
--
ALTER TABLE `cli_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `collect_login_log`
--
ALTER TABLE `collect_login_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cronrequest`
--
ALTER TABLE `cronrequest`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cronrequest_command`
--
ALTER TABLE `cronrequest_command`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `crontab`
--
ALTER TABLE `crontab`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `crontab_log`
--
ALTER TABLE `crontab_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `firebase_notification_log`
--
ALTER TABLE `firebase_notification_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form`
--
ALTER TABLE `form`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_36_rp_microfinance`
--
ALTER TABLE `form_36_rp_microfinance`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_36_rp_tolahs`
--
ALTER TABLE `form_36_rp_tolahs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_dynamic_table`
--
ALTER TABLE `form_dynamic_table`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_history`
--
ALTER TABLE `form_history`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_instance`
--
ALTER TABLE `form_instance`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_instance_attachment_details`
--
ALTER TABLE `form_instance_attachment_details`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_instance_change_data`
--
ALTER TABLE `form_instance_change_data`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_instance_change_history`
--
ALTER TABLE `form_instance_change_history`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_structure`
--
ALTER TABLE `form_structure`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_country`
--
ALTER TABLE `master_country`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_district`
--
ALTER TABLE `master_district`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_state`
--
ALTER TABLE `master_state`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `master_timezone`
--
ALTER TABLE `master_timezone`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `organization`
--
ALTER TABLE `organization`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `organization_limit`
--
ALTER TABLE `organization_limit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `portal`
--
ALTER TABLE `portal`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `portal_user`
--
ALTER TABLE `portal_user`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `project`
--
ALTER TABLE `project`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log`
--
ALTER TABLE `qc_cloud_tele_api_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_072023`
--
ALTER TABLE `qc_cloud_tele_api_log_072023`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_2022`
--
ALTER TABLE `qc_cloud_tele_api_log_2022`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_197001`
--
ALTER TABLE `qc_cloud_tele_api_log_197001`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202308`
--
ALTER TABLE `qc_cloud_tele_api_log_202308`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202309`
--
ALTER TABLE `qc_cloud_tele_api_log_202309`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202310`
--
ALTER TABLE `qc_cloud_tele_api_log_202310`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202311`
--
ALTER TABLE `qc_cloud_tele_api_log_202311`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202312`
--
ALTER TABLE `qc_cloud_tele_api_log_202312`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202401`
--
ALTER TABLE `qc_cloud_tele_api_log_202401`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202402`
--
ALTER TABLE `qc_cloud_tele_api_log_202402`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202404`
--
ALTER TABLE `qc_cloud_tele_api_log_202404`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202405`
--
ALTER TABLE `qc_cloud_tele_api_log_202405`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `qc_cloud_tele_api_log_202406`
--
ALTER TABLE `qc_cloud_tele_api_log_202406`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `team`
--
ALTER TABLE `team`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_form`
--
ALTER TABLE `user_form`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_log`
--
ALTER TABLE `user_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_organization`
--
ALTER TABLE `user_organization`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_project`
--
ALTER TABLE `user_project`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_team`
--
ALTER TABLE `user_team`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `vendor_registration`
--
ALTER TABLE `vendor_registration`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `voice_broadcast_announcement`
--
ALTER TABLE `voice_broadcast_announcement`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `voice_broadcast_log`
--
ALTER TABLE `voice_broadcast_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `voice_broadcast_log_detail`
--
ALTER TABLE `voice_broadcast_log_detail`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form`
--
ALTER TABLE `web_form`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_1_audit`
--
ALTER TABLE `web_form_1_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_2_audit`
--
ALTER TABLE `web_form_2_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_3_audit`
--
ALTER TABLE `web_form_3_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_5_audit`
--
ALTER TABLE `web_form_5_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_6_audit`
--
ALTER TABLE `web_form_6_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_7_audit`
--
ALTER TABLE `web_form_7_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_8_audit`
--
ALTER TABLE `web_form_8_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_9_audit`
--
ALTER TABLE `web_form_9_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_10_audit`
--
ALTER TABLE `web_form_10_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_11_audit`
--
ALTER TABLE `web_form_11_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_12_audit`
--
ALTER TABLE `web_form_12_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_13_audit`
--
ALTER TABLE `web_form_13_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_14_audit`
--
ALTER TABLE `web_form_14_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_15_audit`
--
ALTER TABLE `web_form_15_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_16_audit`
--
ALTER TABLE `web_form_16_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_17_audit`
--
ALTER TABLE `web_form_17_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_18_audit`
--
ALTER TABLE `web_form_18_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_19_audit`
--
ALTER TABLE `web_form_19_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_20_audit`
--
ALTER TABLE `web_form_20_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_21_audit`
--
ALTER TABLE `web_form_21_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_22_audit`
--
ALTER TABLE `web_form_22_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_23_audit`
--
ALTER TABLE `web_form_23_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_24_audit`
--
ALTER TABLE `web_form_24_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_25_audit`
--
ALTER TABLE `web_form_25_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_26_audit`
--
ALTER TABLE `web_form_26_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_27_audit`
--
ALTER TABLE `web_form_27_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_28_audit`
--
ALTER TABLE `web_form_28_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_29_audit`
--
ALTER TABLE `web_form_29_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_30_audit`
--
ALTER TABLE `web_form_30_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_31_audit`
--
ALTER TABLE `web_form_31_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_32_audit`
--
ALTER TABLE `web_form_32_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_33_audit`
--
ALTER TABLE `web_form_33_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_34_audit`
--
ALTER TABLE `web_form_34_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_35_audit`
--
ALTER TABLE `web_form_35_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_36_audit`
--
ALTER TABLE `web_form_36_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_37_audit`
--
ALTER TABLE `web_form_37_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_38_audit`
--
ALTER TABLE `web_form_38_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_39_audit`
--
ALTER TABLE `web_form_39_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_40_audit`
--
ALTER TABLE `web_form_40_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_41_audit`
--
ALTER TABLE `web_form_41_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_42_audit`
--
ALTER TABLE `web_form_42_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_43_audit`
--
ALTER TABLE `web_form_43_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_44_audit`
--
ALTER TABLE `web_form_44_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_45_audit`
--
ALTER TABLE `web_form_45_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_46_audit`
--
ALTER TABLE `web_form_46_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_47_audit`
--
ALTER TABLE `web_form_47_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_48_audit`
--
ALTER TABLE `web_form_48_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_49_audit`
--
ALTER TABLE `web_form_49_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_50_audit`
--
ALTER TABLE `web_form_50_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_51_audit`
--
ALTER TABLE `web_form_51_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_52_audit`
--
ALTER TABLE `web_form_52_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_53_audit`
--
ALTER TABLE `web_form_53_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_54_audit`
--
ALTER TABLE `web_form_54_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_57_audit`
--
ALTER TABLE `web_form_57_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_58_audit`
--
ALTER TABLE `web_form_58_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_60_audit`
--
ALTER TABLE `web_form_60_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_61_audit`
--
ALTER TABLE `web_form_61_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_62_audit`
--
ALTER TABLE `web_form_62_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_language`
--
ALTER TABLE `web_form_language`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_question`
--
ALTER TABLE `web_form_question`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_question_custom_condition`
--
ALTER TABLE `web_form_question_custom_condition`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_question_display_condition`
--
ALTER TABLE `web_form_question_display_condition`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_question_option`
--
ALTER TABLE `web_form_question_option`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_submission`
--
ALTER TABLE `web_form_submission`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_translation`
--
ALTER TABLE `web_form_translation`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_form_user`
--
ALTER TABLE `web_form_user`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `whatsapp_notification_log`
--
ALTER TABLE `whatsapp_notification_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
