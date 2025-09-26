/**
 * Analytics Controller - Main Export File
 * PRIMARY USED IN PMT DASHBOARD - Centralized exports for all analytics functionality
 * 
 * This file serves as the main entry point for all analytics controllers.
 * Individual controllers are organized by functionality in separate files.
 */

// Re-export all functions from individual controllers
export * from './analytics/index';

/**
 * Note: This file maintains backward compatibility while organizing code into logical modules:
 * 
 * - dashboard.controller.ts: Dashboard overview, status breakdown, AC progress, polling stations, survey dates, sample statistics
 * - qc.controller.ts: QC Fail Report, Re-QC Fail Report, Combined QC Report
 * - gps.controller.ts: GPS Map data, interview details, polling station data, filter options
 * - settings.controller.ts: Sample settings, survey dates, themes, question types, reports, lists
 * - demographic.controller.ts: (TODO) Demographic analytics by gender, age, religion, social category, caste
 * - reports.controller.ts: (TODO) Progress reports, reject reports, interview statistics
 */
