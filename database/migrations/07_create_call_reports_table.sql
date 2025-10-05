-- Migration: Create call_reports table for Deepcall webhook data
-- Created: 2025-01-03
-- Description: Stores call report data received from Deepcall webhooks
-- Database: CATI Database (wbtele_poll2024)
-- NOTE: This migration should be run on the CATI database specified in CATI_DB_DATABASE environment variable

-- Create call_reports table
CREATE TABLE IF NOT EXISTS call_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    call_id VARCHAR(255) UNIQUE NOT NULL COMMENT 'Unique call identifier from Deepcall',
    call_status INT NOT NULL COMMENT 'Call status code (3-19)',
    call_type ENUM('IBD', 'OBD', 'CTC', 'QC') NOT NULL COMMENT 'Call type',
    did_number VARCHAR(50) NULL COMMENT 'DID Number (for IBD calls only)',
    campaign_id INT NOT NULL COMMENT 'Campaign ID',
    user_id VARCHAR(255) NOT NULL COMMENT 'User ID',
    customer_number VARCHAR(50) NULL COMMENT 'Customer Number (E164 format)',
    master_agent INT NULL COMMENT 'First attending agent ID',
    master_agent_number VARCHAR(50) NULL COMMENT 'Master agent number (E164 format)',
    master_group_id INT NULL COMMENT 'Agent Group ID for masterAgent',
    first_attended ENUM('customer', 'agent', 'from', 'to') NULL COMMENT 'First answerer (from/to for CTC calls)',
    
    -- Time fields
    ivr_start_time DATETIME NULL COMMENT 'IVR Start Time',
    ivr_end_time DATETIME NULL COMMENT 'IVR End Time',
    ivr_duration INT NOT NULL DEFAULT 0 COMMENT 'IVR duration in seconds',
    first_answer_time DATETIME NULL COMMENT 'First answer time',
    last_hangup_time DATETIME NULL COMMENT 'Last hangup time',
    last_first_duration INT NOT NULL DEFAULT 0 COMMENT 'Actual call duration in seconds',
    talk_duration INT NOT NULL DEFAULT 0 COMMENT 'Total talk duration in seconds',
    customer_answer_start_time DATETIME NULL COMMENT 'Customer answer start time',
    customer_answer_end_time DATETIME NULL COMMENT 'Customer answer end time',
    customer_answer_duration INT NOT NULL DEFAULT 0 COMMENT 'Customer answer duration in seconds',
    agent_on_call_duration INT NOT NULL DEFAULT 0 COMMENT 'Total agent connection duration in seconds',
    total_hold_duration INT NOT NULL DEFAULT 0 COMMENT 'Total hold duration in seconds',
    
    -- Call flow
    ivr_execute_flow TEXT NULL COMMENT 'Node-by-node IVR execution flow',
    hangup_by_source INT NOT NULL DEFAULT 0 COMMENT '0: customer/caller, 1: system',
    forward BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Whether call was forwarded by agent',
    
    -- Credits and resources
    total_credits_used JSON NULL COMMENT 'Credit usage details: {freeHit, paidHit, amount}',
    ivr_ids JSON NULL COMMENT 'IVR IDs used during call',
    
    -- Agent and number history
    agent_history JSON NULL COMMENT 'IDs of all agents called during the call',
    agent_answered_history JSON NULL COMMENT 'IDs of agents who answered the call',
    agent_history_detail JSON NULL COMMENT 'Meta information for each agent in agent_history',
    number_history JSON NULL COMMENT 'All phone numbers called during CTC calls',
    number_history_detail JSON NULL COMMENT 'Meta information for each number in number_history',
    
    -- Recordings and CLI
    recordings JSON NULL COMMENT 'Information about call recordings',
    cli_array JSON NULL COMMENT 'Caller ID information grouped by agent and customer',
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
    
    -- Indexes for performance
    INDEX idx_call_id (call_id),
    INDEX idx_call_status (call_status),
    INDEX idx_call_type (call_type),
    INDEX idx_user_id (user_id),
    INDEX idx_campaign_id (campaign_id),
    INDEX idx_master_agent (master_agent),
    INDEX idx_created_at (created_at),
    INDEX idx_ivr_start_time (ivr_start_time),
    INDEX idx_call_type_status (call_type, call_status),
    INDEX idx_user_campaign (user_id, campaign_id),
    
    -- Composite indexes for common queries
    INDEX idx_call_type_created (call_type, created_at),
    INDEX idx_status_created (call_status, created_at),
    INDEX idx_campaign_created (campaign_id, created_at),
    INDEX idx_agent_created (master_agent, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Stores call report data from Deepcall webhooks';

-- Create additional indexes for JSON fields (MySQL 5.7+)
-- These indexes help with querying JSON data
ALTER TABLE call_reports 
ADD INDEX idx_agent_history_agents ((CAST(agent_history->'$[*]' AS CHAR(255) ARRAY))),
ADD INDEX idx_agent_answered_agents ((CAST(agent_answered_history->'$[*]' AS CHAR(255) ARRAY))),
ADD INDEX idx_number_history_numbers ((CAST(number_history->'$[*]' AS CHAR(255) ARRAY)));

-- Create view for call status summary
CREATE OR REPLACE VIEW call_status_summary AS
SELECT 
    call_status,
    call_type,
    COUNT(*) as total_calls,
    AVG(ivr_duration) as avg_ivr_duration,
    AVG(talk_duration) as avg_talk_duration,
    AVG(last_first_duration) as avg_call_duration,
    SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) as successful_calls,
    ROUND((SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) as success_rate
FROM call_reports 
GROUP BY call_status, call_type;

-- Create view for agent performance
CREATE OR REPLACE VIEW agent_performance_summary AS
SELECT 
    master_agent as agent_id,
    COUNT(*) as total_calls,
    SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) as answered_calls,
    AVG(talk_duration) as avg_talk_duration,
    AVG(last_first_duration) as avg_call_duration,
    ROUND((SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) as answer_rate
FROM call_reports 
WHERE master_agent IS NOT NULL
GROUP BY master_agent;

-- Create view for campaign analysis
CREATE OR REPLACE VIEW campaign_analysis_summary AS
SELECT 
    campaign_id,
    call_type,
    COUNT(*) as total_calls,
    AVG(ivr_duration) as avg_ivr_duration,
    AVG(talk_duration) as avg_talk_duration,
    SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) as successful_calls,
    ROUND((SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) as success_rate
FROM call_reports 
GROUP BY campaign_id, call_type;

-- Insert sample data for testing (optional)
-- Uncomment the following lines if you want to insert test data
/*
INSERT INTO call_reports (
    call_id, call_status, call_type, campaign_id, user_id, 
    master_agent, master_group_id, ivr_duration, talk_duration, 
    last_first_duration, hangup_by_source, forward,
    total_credits_used, ivr_ids, agent_history, agent_answered_history,
    recordings, cli_array
) VALUES (
    'test_call_001', 3, 'QC', -1, 'test_user_001',
    136, 0, 235, 235, 247, 0, FALSE,
    '{"freeHit": 0, "paidHit": 0, "amount": 0}',
    '[176]',
    '[136]',
    '[136]',
    '[{"nodeid": "#3", "visitId": "1618572632763", "file": "/test/recording.wav", "time": "2021-04-16 17:00:49"}]',
    '{"136": ["9197828XXXXX"], "customer": ["9190000XXXXX"]}'
);
*/
