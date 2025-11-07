-- Migration: Add indexes for CATI AC Progress Report performance optimization
-- Created: 2025-11-07
-- Purpose: Optimize /api/cati/ac-progress-report endpoint query performance

-- ============================================
-- 1. Indexes for caller_master_data table
-- ============================================
-- These indexes are critical for the subqueries that count distinct phones by AC and status

-- Index for ac_code and status filtering (used in both subqueries)
CREATE INDEX idx_caller_master_data_ac_status 
ON caller_master_data(ac_code, status);

-- Composite index for ac_code, status, and phone (optimizes DISTINCT phone queries)
CREATE INDEX idx_caller_master_data_ac_status_phone 
ON caller_master_data(ac_code, status, phone);

-- Index on ac_code alone (fallback for queries filtering only by AC)
CREATE INDEX  idx_caller_master_data_ac_code 
ON caller_master_data(ac_code);

-- ============================================
-- 2. Indexes for cati_survey_calling_interview table
-- ============================================

-- Composite index for JOIN with call_reports (ac_code + callid)
-- This optimizes the LEFT JOIN: cr.call_id = csi.callid
CREATE INDEX idx_cati_ac_callid 
ON cati_survey_calling_interview(ac_code, callid);

-- Composite index for aggregations (ac_code, status, qc_status)
-- Used in multiple CASE WHEN aggregations:
-- - SUM(CASE WHEN csi.status > 0 THEN 1 END)
-- - SUM(CASE WHEN csi.status = 2 THEN 1 END)
-- - SUM(CASE WHEN csi.qc_status = 1 AND csi.status = 2 THEN 1 END)
-- - SUM(CASE WHEN csi.qc_status = 2 AND csi.status = 2 THEN 1 END)
CREATE INDEX idx_cati_ac_status_qc_status 
ON cati_survey_calling_interview(ac_code, status, qc_status);



-- ============================================
-- 3. Indexes for call_reports table
-- ============================================
-- Note: call_reports already has idx_call_id, but we can add composite indexes

-- Composite index for JOIN with talk_duration filtering
-- Used in: SUM(CASE WHEN cr.talk_duration <= 180 AND csi.status = 2 THEN 1 END)
-- Note: This is a cross-table condition, but having the index helps
CREATE INDEX idx_call_reports_call_id_talk_duration 
ON call_reports(call_id, talk_duration);



-- ============================================
-- Verification Queries (run after creating indexes)
-- ============================================
-- Check indexes on caller_master_data:
-- SHOW INDEXES FROM caller_master_data;

-- Check indexes on cati_survey_calling_interview:
-- SHOW INDEXES FROM cati_survey_calling_interview;

-- Check indexes on call_reports:
-- SHOW INDEXES FROM call_reports;

-- ============================================
-- Performance Testing
-- ============================================
-- Before running the migration, test query performance:
-- EXPLAIN SELECT ... (your query here)
-- 
-- After creating indexes, run EXPLAIN again to verify index usage.
-- Look for "Using index" in the Extra column.

