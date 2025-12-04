/**
 * Update CATI Status Script
 * Updates status and final_submit fields in cati_survey_calling_interview table
 * Database: wb_2025_tele (CATI database)
 */

import { executeCatiQuery, executeCatiUpdate } from '../src/database/cati';
import { cronLogger } from './cron-logger';

interface UpdateResult {
  affectedRows: number;
  changedRows: number;
}

// Date filter for updates - can be changed via environment variable
const qdate = process.env.UPDATE_DATE || '2025-12-02';

async function updateCatiStatus(): Promise<void> {
  const startTime = Date.now();
  
  // Initialize logger with execution context from environment
  if (process.env.CRON_EXECUTION_ID && process.env.CRON_JOB_ID) {
    cronLogger.initialize(process.env.CRON_EXECUTION_ID, process.env.CRON_JOB_ID);
  }

  await cronLogger.info('=== CATI Status Update Script Started ===', {
    timestamp: new Date().toISOString(),
    executionId: process.env.CRON_EXECUTION_ID,
    jobId: process.env.CRON_JOB_ID,
    database: 'wb_2025_tele'
  });

  try {
    let totalAffectedRows = 0;
    const updateResults: Array<{ query: string; affectedRows: number; changedRows: number }> = [];

    // Query 1: Update number_status, call_not_ring, call_ring_status, q_call_status
    await cronLogger.info('Executing Query 1: Update number_status and call statuses');
    const query1 = `
      UPDATE cati_survey_calling_interview 
      SET number_status = '1',
          call_not_ring = NULL,
          call_ring_status = '1',
          q_call_status = '1'
      WHERE consent IS NOT NULL
        AND call_date > '${qdate}'
    `;
    const result1 = await executeCatiUpdate(query1, []);
    totalAffectedRows += result1.affectedRows || 0;
    updateResults.push({ query: 'Query 1: Update number_status', affectedRows: result1.affectedRows || 0, changedRows: result1.changedRows || 0 });
    await cronLogger.info('Query 1 completed', { affectedRows: result1.affectedRows, changedRows: result1.changedRows });

    // Query 2: Update status to 2, final_submit to 1, web_form_set to 1 (q14 condition)
    await cronLogger.info('Executing Query 2: Update status for q14 responses');
    const query2 = `
      UPDATE cati_survey_calling_interview 
      SET status = '2',
          final_submit = '1',
          web_form_set = '1'
      WHERE q14 IS NOT NULL 
        AND resp_age > 17 
        AND resp_registered_voter = 1 
        AND consent = 1 
        AND call_date > '${qdate}'
    `;
    const result2 = await executeCatiUpdate(query2, []);
    totalAffectedRows += result2.affectedRows || 0;
    updateResults.push({ query: 'Query 2: Update status for q14', affectedRows: result2.affectedRows || 0, changedRows: result2.changedRows || 0 });
    await cronLogger.info('Query 2 completed', { affectedRows: result2.affectedRows, changedRows: result2.changedRows });

    // Query 3: Update status to 2, final_submit to 1, web_form_set to 2 (q19 condition)
    await cronLogger.info('Executing Query 3: Update status for q19 responses');
    const query3 = `
      UPDATE cati_survey_calling_interview 
      SET status = '2',
          final_submit = '1',
          web_form_set = '2'
      WHERE q19 IS NOT NULL 
        AND resp_age > 17 
        AND resp_registered_voter = 1 
        AND consent = 1 
        AND call_date > '${qdate}'
    `;
    const result3 = await executeCatiUpdate(query3, []);
    totalAffectedRows += result3.affectedRows || 0;
    updateResults.push({ query: 'Query 3: Update status for q19', affectedRows: result3.affectedRows || 0, changedRows: result3.changedRows || 0 });
    await cronLogger.info('Query 3 completed', { affectedRows: result3.affectedRows, changedRows: result3.changedRows });

    // Query 4: Update status to 2, final_submit to 1, web_form_set to 3 (resp_occupation condition)
    await cronLogger.info('Executing Query 4: Update status for resp_occupation responses');
    const query4 = `
      UPDATE cati_survey_calling_interview 
      SET status = '2',
          final_submit = '1',
          web_form_set = '3'
      WHERE resp_occupation IS NOT NULL 
        AND resp_age > 17 
        AND resp_registered_voter = 1 
        AND consent = 1 
        AND call_date > '${qdate}'
    `;
    const result4 = await executeCatiUpdate(query4, []);
    totalAffectedRows += result4.affectedRows || 0;
    updateResults.push({ query: 'Query 4: Update status for resp_occupation', affectedRows: result4.affectedRows || 0, changedRows: result4.changedRows || 0 });
    await cronLogger.info('Query 4 completed', { affectedRows: result4.affectedRows, changedRows: result4.changedRows });

    // Query 5: Update status to 2, final_submit to 3 (q14 condition, final_submit != 1)
    await cronLogger.info('Executing Query 5: Update final_submit to 3 for q14 (final_submit != 1)');
    const query5 = `
      UPDATE cati_survey_calling_interview 
      SET status = '2',
          final_submit = '3'
      WHERE q14 IS NOT NULL 
        AND resp_age > 17 
        AND resp_registered_voter = 1 
        AND consent = 1 
        AND final_submit != 1
        AND call_date > '${qdate}'
    `;
    const result5 = await executeCatiUpdate(query5, []);
    totalAffectedRows += result5.affectedRows || 0;
    updateResults.push({ query: 'Query 5: Update final_submit to 3 for q14', affectedRows: result5.affectedRows || 0, changedRows: result5.changedRows || 0 });
    await cronLogger.info('Query 5 completed', { affectedRows: result5.affectedRows, changedRows: result5.changedRows });

    // Query 6: Update status to 2, final_submit to 3 (q19 condition, final_submit != 1)
    await cronLogger.info('Executing Query 6: Update final_submit to 3 for q19 (final_submit != 1)');
    const query6 = `
      UPDATE cati_survey_calling_interview 
      SET status = '2',
          final_submit = '3'
      WHERE q19 IS NOT NULL 
        AND resp_age > 17 
        AND resp_registered_voter = 1 
        AND consent = 1 
        AND final_submit != 1
        AND call_date > '${qdate}'
    `;
    const result6 = await executeCatiUpdate(query6, []);
    totalAffectedRows += result6.affectedRows || 0;
    updateResults.push({ query: 'Query 6: Update final_submit to 3 for q19', affectedRows: result6.affectedRows || 0, changedRows: result6.changedRows || 0 });
    await cronLogger.info('Query 6 completed', { affectedRows: result6.affectedRows, changedRows: result6.changedRows });

    // Query 7: Update status to 2, final_submit to 3 (resp_occupation condition, final_submit != 1)
    await cronLogger.info('Executing Query 7: Update final_submit to 3 for resp_occupation (final_submit != 1)');
    const query7 = `
      UPDATE cati_survey_calling_interview 
      SET status = '2',
          final_submit = '3'
      WHERE resp_occupation IS NOT NULL 
        AND resp_age > 17 
        AND resp_registered_voter = 1 
        AND consent = 1 
        AND final_submit != 1
        AND call_date > '${qdate}'
    `;
    const result7 = await executeCatiUpdate(query7, []);
    totalAffectedRows += result7.affectedRows || 0;
    updateResults.push({ query: 'Query 7: Update final_submit to 3 for resp_occupation', affectedRows: result7.affectedRows || 0, changedRows: result7.changedRows || 0 });
    await cronLogger.info('Query 7 completed', { affectedRows: result7.affectedRows, changedRows: result7.changedRows });

    // Query 8: Update status to 5, final_submit to 1 (consent/age/voter issues, final_submit = 1)
    await cronLogger.info('Executing Query 8: Update status to 5 for invalid consent/age/voter (final_submit = 1)');
    const query8 = `
      UPDATE cati_survey_calling_interview 
      SET status = '5',
          final_submit = '1'
      WHERE (consent = 2 OR resp_age < 18 OR resp_registered_voter = 2)
        AND final_submit = 1
        AND call_date > '${qdate}'
    `;
    const result8 = await executeCatiUpdate(query8, []);
    totalAffectedRows += result8.affectedRows || 0;
    updateResults.push({ query: 'Query 8: Update status to 5 (final_submit = 1)', affectedRows: result8.affectedRows || 0, changedRows: result8.changedRows || 0 });
    await cronLogger.info('Query 8 completed', { affectedRows: result8.affectedRows, changedRows: result8.changedRows });

    // Query 9: Update status to 5, final_submit to 3 (consent/age/voter issues, final_submit != 1)
    await cronLogger.info('Executing Query 9: Update status to 5 for invalid consent/age/voter (final_submit != 1)');
    const query9 = `
      UPDATE cati_survey_calling_interview 
      SET status = '5',
          final_submit = '3'
      WHERE (consent = 2 OR resp_age < 18 OR resp_registered_voter = 2)
        AND final_submit != 1
        AND call_date > '${qdate}'
    `;
    const result9 = await executeCatiUpdate(query9, []);
    totalAffectedRows += result9.affectedRows || 0;
    updateResults.push({ query: 'Query 9: Update status to 5 (final_submit != 1)', affectedRows: result9.affectedRows || 0, changedRows: result9.changedRows || 0 });
    await cronLogger.info('Query 9 completed', { affectedRows: result9.affectedRows, changedRows: result9.changedRows });

    // Query 10: Update status to 4, final_submit to 1 (missing q14/q19/occupation, final_submit = 1)
    await cronLogger.info('Executing Query 10: Update status to 4 for missing questions (final_submit = 1)');
    const query10 = `
      UPDATE cati_survey_calling_interview 
      SET status = '4',
          final_submit = '1'
      WHERE q14 IS NULL AND q19 IS NULL AND resp_occupation IS NULL
        AND resp_age > 17 
        AND resp_registered_voter = 1 
        AND consent = 1 
        AND final_submit = 1
        AND call_date > '2025-11-24'
    `;
    const result10 = await executeCatiUpdate(query10, []);
    totalAffectedRows += result10.affectedRows || 0;
    updateResults.push({ query: 'Query 10: Update status to 4 (final_submit = 1)', affectedRows: result10.affectedRows || 0, changedRows: result10.changedRows || 0 });
    await cronLogger.info('Query 10 completed', { affectedRows: result10.affectedRows, changedRows: result10.changedRows });

    // Query 11: Update status to 4, final_submit to 3 (missing q14/q19/occupation, final_submit != 1)
    await cronLogger.info('Executing Query 11: Update status to 4 for missing questions (final_submit != 1)');
    const query11 = `
      UPDATE cati_survey_calling_interview 
      SET status = '4',
          final_submit = '3'
      WHERE resp_occupation IS NULL AND q19 IS NULL AND q14 IS NULL
        AND resp_age > 17 
        AND resp_registered_voter = 1 
        AND consent = 1 
        AND final_submit != 1
        AND call_date > '2025-11-24'
    `;
    const result11 = await executeCatiUpdate(query11, []);
    totalAffectedRows += result11.affectedRows || 0;
    updateResults.push({ query: 'Query 11: Update status to 4 (final_submit != 1)', affectedRows: result11.affectedRows || 0, changedRows: result11.changedRows || 0 });
    await cronLogger.info('Query 11 completed', { affectedRows: result11.affectedRows, changedRows: result11.changedRows });

    // Query 12: Update status to 4, final_submit to 1 (missing age/voter info, final_submit = 1)
    await cronLogger.info('Executing Query 12: Update status to 4 for missing age/voter (final_submit = 1)');
    const query12 = `
      UPDATE cati_survey_calling_interview 
      SET status = '4',
          final_submit = '1'
      WHERE (consent = 1 AND (resp_age IS NULL OR resp_registered_voter IS NULL))
        AND final_submit = 1
        AND call_date > '${qdate}'
    `;
    const result12 = await executeCatiUpdate(query12, []);
    totalAffectedRows += result12.affectedRows || 0;
    updateResults.push({ query: 'Query 12: Update status to 4 for missing age/voter (final_submit = 1)', affectedRows: result12.affectedRows || 0, changedRows: result12.changedRows || 0 });
    await cronLogger.info('Query 12 completed', { affectedRows: result12.affectedRows, changedRows: result12.changedRows });

    // Query 13: Update status to 4, final_submit to 3 (missing age/voter info, final_submit != 1)
    await cronLogger.info('Executing Query 13: Update status to 4 for missing age/voter (final_submit != 1)');
    const query13 = `
      UPDATE cati_survey_calling_interview 
      SET status = '4',
          final_submit = '3'
      WHERE (consent = 1 AND (resp_age IS NULL OR resp_registered_voter IS NULL))
        AND final_submit != 1
        AND call_date > '${qdate}'
    `;
    const result13 = await executeCatiUpdate(query13, []);
    totalAffectedRows += result13.affectedRows || 0;
    updateResults.push({ query: 'Query 13: Update status to 4 for missing age/voter (final_submit != 1)', affectedRows: result13.affectedRows || 0, changedRows: result13.changedRows || 0 });
    await cronLogger.info('Query 13 completed', { affectedRows: result13.affectedRows, changedRows: result13.changedRows });

    // Query 14: Update status to 6, final_submit to 1 (no consent but call made, final_submit = 1)
    await cronLogger.info('Executing Query 14: Update status to 6 for no consent (final_submit = 1)');
    const query14 = `
      UPDATE cati_survey_calling_interview 
      SET status = '6',
          final_submit = '1'
      WHERE (consent IS NULL 
             AND number_status IS NOT NULL 
             AND (q_call_status IS NOT NULL OR call_ring_status IS NOT NULL))
        AND final_submit = 1
        AND call_date > '${qdate}'
    `;
    const result14 = await executeCatiUpdate(query14, []);
    totalAffectedRows += result14.affectedRows || 0;
    updateResults.push({ query: 'Query 14: Update status to 6 (final_submit = 1)', affectedRows: result14.affectedRows || 0, changedRows: result14.changedRows || 0 });
    await cronLogger.info('Query 14 completed', { affectedRows: result14.affectedRows, changedRows: result14.changedRows });

    // Query 15: Update status to 6, final_submit to 3 (no consent but call made, final_submit != 1)
    await cronLogger.info('Executing Query 15: Update status to 6 for no consent (final_submit != 1)');
    const query15 = `
      UPDATE cati_survey_calling_interview 
      SET status = '6',
          final_submit = '3'
      WHERE (consent IS NULL 
             AND number_status IS NOT NULL 
             AND (q_call_status IS NOT NULL OR call_ring_status IS NOT NULL))
        AND final_submit != 1
        AND call_date > '${qdate}'
    `;
    const result15 = await executeCatiUpdate(query15, []);
    totalAffectedRows += result15.affectedRows || 0;
    updateResults.push({ query: 'Query 15: Update status to 6 (final_submit != 1)', affectedRows: result15.affectedRows || 0, changedRows: result15.changedRows || 0 });
    await cronLogger.info('Query 15 completed', { affectedRows: result15.affectedRows, changedRows: result15.changedRows });

    // Query 16: Update status to 1 (number_status exists, status = 0)
    await cronLogger.info('Executing Query 16: Update status to 1 for number_status exists');
    const query16 = `
      UPDATE cati_survey_calling_interview 
      SET status = 1 
      WHERE number_status IS NOT NULL 
        AND status = 0
        AND call_date > '${qdate}'
    `;
    const result16 = await executeCatiUpdate(query16, []);
    totalAffectedRows += result16.affectedRows || 0;
    updateResults.push({ query: 'Query 16: Update status to 1', affectedRows: result16.affectedRows || 0, changedRows: result16.changedRows || 0 });
    await cronLogger.info('Query 16 completed', { affectedRows: result16.affectedRows, changedRows: result16.changedRows });

    // Query 17: Reset status to 4 and clear fields (missing required fields, status = 2)
    await cronLogger.info('Executing Query 17: Reset status to 4 for missing required fields');
    const query17 = `
      UPDATE cati_survey_calling_interview   
      SET status = '4',      
          final_submit = NULL,      
          q14 = NULL, 
          q19 = NULL, 
          resp_occupation = NULL  
      WHERE        
        (resp_gender IS NULL          
         OR q8 IS NULL          
         OR resp_religion IS NULL          
         OR resp_social_cat IS NULL)
        AND status = '2'
        AND call_date > '${qdate}'
    `;
    const result17 = await executeCatiUpdate(query17, []);
    totalAffectedRows += result17.affectedRows || 0;
    updateResults.push({ query: 'Query 17: Reset status to 4 for missing fields', affectedRows: result17.affectedRows || 0, changedRows: result17.changedRows || 0 });
    await cronLogger.info('Query 17 completed', { affectedRows: result17.affectedRows, changedRows: result17.changedRows });

    const duration = Date.now() - startTime;

    // Summary log
    await cronLogger.info('=== CATI Status Update Script Completed Successfully ===', {
      totalQueries: 17,
      totalAffectedRows,
      updateResults,
      duration: `${duration}ms`,
      durationMs: duration,
      timestamp: new Date().toISOString(),
      success: true
    });

    console.log('========================================');
    console.log('CATI Status Update Summary:');
    console.log(`Total Queries Executed: 17`);
    console.log(`Total Rows Affected: ${totalAffectedRows}`);
    console.log(`Execution Duration: ${duration}ms`);
    console.log('========================================');

    process.exit(0);
  } catch (error: any) {
    const duration = Date.now() - startTime;
    await cronLogger.error('=== CATI Status Update Script Failed ===', {
      error: error?.message || 'Unknown error',
      stack: error?.stack,
      duration: `${duration}ms`,
      durationMs: duration,
      timestamp: new Date().toISOString(),
      success: false,
      errorCode: error?.code,
      errorName: error?.name,
      sqlState: error?.sqlState,
      sqlMessage: error?.sqlMessage
    });

    console.error('Error executing CATI status update:', error?.message || 'Unknown error');
    if (error?.sql) {
      console.error('Failed SQL:', error.sql);
    }
    process.exit(1);
  }
}

// Execute the script
if (require.main === module) {
  updateCatiStatus().catch(async (error) => {
    await cronLogger.error('Unhandled error in CATI status update script', {
      error: error?.message || 'Unknown error',
      stack: error?.stack,
      errorCode: error?.code,
      errorName: error?.name
    });
    process.exit(1);
  });
}

export { updateCatiStatus };
