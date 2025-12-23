-- Migration: Add locking support to cron_jobs table
-- Created: 2025-01-XX
-- Description: Adds locked_at column for atomic job claiming to prevent duplicate executions

-- Add locked_at column to cron_jobs table
ALTER TABLE cv_fullstack_main.cron_jobs
ADD COLUMN locked_at TIMESTAMP NULL DEFAULT NULL COMMENT 'Timestamp when job was locked for execution (prevents duplicate runs)',
ADD INDEX idx_locked_at (locked_at);

