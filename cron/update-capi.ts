/**
 * Update CAPI Script
 * Executes SQL query to count interviews in wb_2025_capi database
 */

import { executeQuery, executeQueryOne } from '../src/database/mysql';
import { cronLogger } from './cron-logger';

interface InterviewCountResult {
  count: number;
  'COUNT(*)'?: number;
}

async function updateCapi(): Promise<void> {
  const startTime = Date.now();
  
  // Initialize logger with execution context from environment
  if (process.env.CRON_EXECUTION_ID && process.env.CRON_JOB_ID) {
    cronLogger.initialize(process.env.CRON_EXECUTION_ID, process.env.CRON_JOB_ID);
  }

  await cronLogger.info('=== CAPI Update Script Started ===', {
    timestamp: new Date().toISOString(),
    executionId: process.env.CRON_EXECUTION_ID,
    jobId: process.env.CRON_JOB_ID
  });

  try {
    // Execute the SQL query
    await cronLogger.info('Executing SQL query: SELECT COUNT(*) FROM wb_2025_capi.interview');
    
    const result = await executeQueryOne<InterviewCountResult>(
      'SELECT COUNT(*) as count FROM wb_2025_capi.interview'
    );

    const interviewCount = result?.count || (result as any)?.['COUNT(*)'] || 0;

    await cronLogger.info('CAPI Interview Count Retrieved Successfully', {
      count: interviewCount,
      result: result,
      query: 'SELECT COUNT(*) as count FROM wb_2025_capi.interview'
    });

    console.log('Update CAPI >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>');
    console.log(`Total Interviews in wb_2025_capi.interview: ${interviewCount}`);
    console.log('Update CAPI <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<');

    const duration = Date.now() - startTime;
    await cronLogger.info('=== CAPI Update Script Completed Successfully ===', {
      interviewCount,
      duration: `${duration}ms`,
      durationMs: duration,
      timestamp: new Date().toISOString(),
      success: true
    });

    process.exit(0);
  } catch (error: any) {
    const duration = Date.now() - startTime;
    await cronLogger.error('=== CAPI Update Script Failed ===', {
      error: error?.message || 'Unknown error',
      stack: error?.stack,
      duration: `${duration}ms`,
      durationMs: duration,
      timestamp: new Date().toISOString(),
      success: false,
      errorCode: error?.code,
      errorName: error?.name
    });

    console.error('Error executing CAPI update:', error?.message || 'Unknown error');
    process.exit(1);
  }
}

// Execute the script
if (require.main === module) {
  updateCapi().catch(async (error) => {
    await cronLogger.error('Unhandled error in CAPI update script', {
      error: error?.message || 'Unknown error',
      stack: error?.stack,
      errorCode: error?.code,
      errorName: error?.name
    });
    process.exit(1);
  });
}

export { updateCapi };
