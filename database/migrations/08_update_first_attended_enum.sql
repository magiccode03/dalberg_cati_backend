-- Migration: Update first_attended enum to support SarvCT values
-- Created: 2025-01-04
-- Description: Adds 'from' and 'to' values to first_attended enum for CTC calls
-- Database: CATI Database (wbtele_poll2024)

-- Update the first_attended column enum to include SarvCT values
ALTER TABLE call_reports 
MODIFY COLUMN first_attended ENUM('customer', 'agent', 'from', 'to') NULL 
COMMENT 'First answerer (from/to for CTC calls)';

-- Verify the change
SHOW COLUMNS FROM call_reports LIKE 'first_attended';
