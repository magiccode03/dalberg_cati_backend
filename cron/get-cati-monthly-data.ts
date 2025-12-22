/**
 * Generates monthly ZIPs (cati_YYYY_MM.zip):
 * - Current month: Always regenerate
 * - Past months: Generate only once (if ZIP doesn't exist)
 * - Future months: Skip
 */

import { executeCatiQuery } from '../src/database/cati';
import { cronLogger } from './cron-logger';
import { formatDbDate } from '../src/utils/date-format';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';
const archiver = require('archiver');

async function ensureDownloadDir(): Promise<string> {
  const downloadDir = path.join(process.cwd(), 'downloads', 'cati');
  if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true });
  return downloadDir;
}

function formatMonthKey(year: number, month: number): string {
  return `${year}_${String(month).padStart(2, '0')}`;
}


function isCurrentMonth(year: number, month: number): boolean {
  const now = new Date();
  return year === now.getFullYear() && month === now.getMonth() + 1;
}

function isPastMonth(year: number, month: number): boolean {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear) return true;
  if (year === currentYear && month < currentMonth) return true;
  return false;
}


function getMonthDateRange(year: number, month: number) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, '0')}-${endDate}`;
  return { start, end };
}

async function getCatiAllCompletedInterview(): Promise<void> {
  const startTime = Date.now();
  const downloadDir = await ensureDownloadDir();

  try {
    await cronLogger.info('=== CATI Monthly interview download Script Started ===');

    const months = `
      SELECT DISTINCT 
        YEAR(call_date) as year, 
        MONTH(call_date) as month 
      FROM cati_survey_calling_interview 
      WHERE call_date IS NOT NULL 
      ORDER BY year ASC, month ASC
    `;

    console.log("Fetching all months with data...");
    const monthsData: Array<{ year: number; month: number }> = await executeCatiQuery(months, []);

    if (monthsData.length === 0) {
      await cronLogger.info('No data found with call_date in database');
      console.log("No data found");
      process.exit(0);
    }

    console.log(`Found ${monthsData.length} months with data`);

    let processedCount = 0;
    let skippedCount = 0;
    const generatedFiles: string[] = [];

    for (const monthData of monthsData) {
      const { year, month } = monthData;
      const monthKey = formatMonthKey(year, month);
      const isCurrent = isCurrentMonth(year, month);
      const isPast = isPastMonth(year, month);

      // Get correct month date range (no timezone issues)
      const { start: monthStart, end: monthEnd } = getMonthDateRange(year, month);

      const zipFile = path.join(downloadDir, `cati_${monthKey}.zip`);
      const csvFileName = `cati_${monthKey}.csv`;

      console.log(`\nProcessing month: ${monthKey} (${monthStart} to ${monthEnd})`);

      if (isCurrent) {
        // Always regenerate current month
        console.log(`Current month: REGENERATING...`);

        if (fs.existsSync(zipFile)) {
          fs.unlinkSync(zipFile);
          console.log(` Old ZIP deleted: ${zipFile}`);
        }

        await generateMonthlyZip(
         monthStart, monthEnd, zipFile, csvFileName
        );

        generatedFiles.push(`cati_${monthKey}.zip`);
        processedCount++;

      } else if (isPast) {
        if (fs.existsSync(zipFile)) {
          console.log(`Past month: SKIPPED (already exists)`);
          skippedCount++;
        } else {
          console.log(`Past month: GENERATING (first time)...`);

          await generateMonthlyZip(monthStart, monthEnd, zipFile, csvFileName);

          generatedFiles.push(`cati_${monthKey}.zip`);
          processedCount++;
        }

      } else {
        // Future months: skip
        console.log(`Future month: SKIPPED (not yet)`);
        skippedCount++;
      }
    }

    const duration = Date.now() - startTime;

    await cronLogger.info('=== CATI Monthly interview download Script Completed ===', {
      totalMonthsProcessed: processedCount,
      totalMonthsSkipped: skippedCount,
      generatedFiles: generatedFiles,
      duration: `${duration}ms`
    });

    console.log(`\n Generated: ${processedCount} month(s)`);
    console.log(` Skipped: ${skippedCount} month(s)`);
    console.log(` Total duration: ${duration}ms`);
    console.log(`\nGenerated files:`);
    generatedFiles.forEach(f => console.log(`  - ${f}`));

    process.exit(0);

  } catch (error: any) {
    await cronLogger.error('CATI Monthly interview download Script Failed', {
      error: error?.message,
      stack: error?.stack
    });

    console.error(error);
    process.exit(1);
  }
}

async function generateMonthlyZip(
  monthStart: string,
  monthEnd: string,
  zipFile: string,
  csvFileName: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(zipFile);
    const archive = archiver('zip', { zlib: { level: 9 } });

    archive.pipe(output);

    // Handle archive errors
    archive.on('error', (err: any) => {
      reject(err);
    });

    output.on('error', (err: any) => {
      reject(err);
    });

    output.on('close', async () => {
      console.log(`  ZIP created: ${zipFile} (${archive.pointer()} bytes)`);
      resolve();
    });

    (async () => {
      try {
        // Query for the specific month
        const query = `Select id,teleform_user_id,generate_date,calling_group,status,ac_code,part_no,phone,call_attempt,call_received,call_date,call_date_time,callid,starttime,endtime,survey_complete_date,number_status,call_not_ring,call_ring_status,q_call_status,consent,resp_age,resp_registered_voter,resp_gender,q5,q5_oth,q5_ind,q6,q6_oth,q6_ind,q7,q7_oth,q7_ind,q8,q8_oth,q8_ind,q9,q9_oth,q9_ind,q10_1,q10_2,q10_3,q10_4,q10_5,q10_44,q10_99,q10_oth,q11_1,q11_2,q11_3,q11_4,q11_5,q11_6,q11_7,q11_8,q11_9,q11_11,q11_13,q11_14,q11_15,q11_44,q11_99,q11_oth,q12_1,q12_2,q12_3,q12_5,q12_6,q12_7,q12_8,q12_9,q12_11,q12_12,q12_14,q12_44,q12_99,q12_oth,q13_2,q13_3,q13_4,q13_5,q13_6,q13_7,q13_8,q13_9,q13_10,q13_11,q13_12,q13_13,q13_44,q13_oth,q14,q15,q16,q16_a,q16_b,q17,q17_oth,q19,q19_oth,resp_religion,resp_religion_oth,resp_caste_jati,resp_caste_jati_oth,resp_social_cat,resp_female_edu,resp_male_edu,resp_occupation,thanks_future,cloud_api_id,calling_request_id,invalid_phone,invalid_phone_verify_by,invalid_phone_verify_date,form_duration_seconds,language_used,user_timezone,user_localdatetime,final_submit,call_reschedule_datetime,q_call_drop,qc_teleform_user_id,qc,qc_assign_date,qc_audio_status,qc_q2,qc_q3,qc_q4,qc_q5,qc_q6,qc_q7,qc_q8,reject_reason,reject_date,qc_status,resp_name,created_at,created_by,updated_at,updated_by,qc_rejection_level,qc_q9,status_new,final_submit_new,data_entry_status,data_entry_user,qc_complete_date,web_form_set From cati_survey_calling_interview WHERE DATE(call_date) >= '${monthStart}' AND DATE(call_date) <= '${monthEnd}' ORDER BY call_date ASC;`;

        const rows: Record<string, any>[] = await executeCatiQuery(query, []);

        console.log(`  Records found: ${rows.length}`);

        // Create CSV stream
        const csvStream = new Readable({ read() { } });

        // CSV Header
        if (rows.length > 0) {
          const header = Object.keys(rows[0]).join(',') + '\n';
          csvStream.push(header);

          // CSV Rows
          for (const row of rows) {
            const line = Object.values(row)
              .map(v => {
                if (v === null || v === undefined) return '';

                // Use the shared formatter for Date or date-like strings
                if (v instanceof Date || typeof v === 'string') {
                  const formatted = formatDbDate(v);
                  return formatted === '' ? '' : `"${formatted.replace(/"/g, '""')}"`;
                }

                // Default for other values
                return `"${String(v).replace(/"/g, '""')}"`;
              })
              .join(',');

            csvStream.push(line + '\n');
          }
        }

        csvStream.push(null);

        // Add CSV to ZIP
        archive.append(csvStream, { name: csvFileName });

        // Finalize archive
        archive.finalize();

      } catch (error) {
        reject(error);
      }
    })();
  });
}


if (require.main === module) {
  getCatiAllCompletedInterview();
}

export { getCatiAllCompletedInterview };