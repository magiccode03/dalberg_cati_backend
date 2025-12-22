/**
 * CATI Rejected interview download script (CSV inside ZIP)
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

async function getCatiAllRejectedInterview(): Promise<void> {
  const startTime = Date.now();

  const downloadDir = await ensureDownloadDir();
  const zipFile = path.join(downloadDir, `cati_all_rejected_interviews_data.zip`);
  const csvFileName = 'cati_all_rejected_interviews_data.csv';
  if (fs.existsSync(zipFile)) {
    fs.unlinkSync(zipFile);   // remove existing file
    console.log("Old ZIP file deleted:", zipFile);
  }
  const output = fs.createWriteStream(zipFile);

  const archive = archiver('zip', { zlib: { level: 9 } });

  archive.pipe(output);

  try {
    // Log start
    await cronLogger.info('=== CATI interview Rejected download data Script Started ===');

    // Query data
    // const query = `
    //     SELECT *
    //     FROM cati_survey_calling_interview
    //     WHERE qc_status = 2
    // `;
    //only qc_status = 2 interviews with selected fields
    const query = `Select id,teleform_user_id,generate_date,calling_group,status,ac_code,part_no,phone,call_attempt,call_received,call_date,call_date_time,callid,starttime,endtime,survey_complete_date,number_status,call_not_ring,call_ring_status,q_call_status,consent,resp_age,resp_registered_voter,resp_gender,q5,q5_oth,q5_ind,q6,q6_oth,q6_ind,q7,q7_oth,q7_ind,q8,q8_oth,q8_ind,q9,q9_oth,q9_ind,q10_1,q10_2,q10_3,q10_4,q10_5,q10_44,q10_99,q10_oth,q11_1,q11_2,q11_3,q11_4,q11_5,q11_6,q11_7,q11_8,q11_9,q11_11,q11_13,q11_14,q11_15,q11_44,q11_99,q11_oth,q12_1,q12_2,q12_3,q12_5,q12_6,q12_7,q12_8,q12_9,q12_11,q12_12,q12_14,q12_44,q12_99,q12_oth,q13_2,q13_3,q13_4,q13_5,q13_6,q13_7,q13_8,q13_9,q13_10,q13_11,q13_12,q13_13,q13_44,q13_oth,q14,q15,q16,q16_a,q16_b,q17,q17_oth,q19,q19_oth,resp_religion,resp_religion_oth,resp_caste_jati,resp_caste_jati_oth,resp_social_cat,resp_female_edu,resp_male_edu,resp_occupation,thanks_future,cloud_api_id,calling_request_id,invalid_phone,invalid_phone_verify_by,invalid_phone_verify_date,form_duration_seconds,language_used,user_timezone,user_localdatetime,final_submit,call_reschedule_datetime,q_call_drop,qc_teleform_user_id,qc,qc_assign_date,qc_audio_status,qc_q2,qc_q3,qc_q4,qc_q5,qc_q6,qc_q7,qc_q8,reject_reason,reject_date,qc_status,resp_name,created_at,created_by,updated_at,updated_by,qc_rejection_level,qc_q9,status_new,final_submit_new,data_entry_status,data_entry_user,qc_complete_date,web_form_set From cati_survey_calling_interview where qc_status = 2;`;
    console.log("Executing query...", query);

    const rows: Record<string, any>[] = await executeCatiQuery(query, []);

    await cronLogger.info('Query completed', { totalRecords: rows.length });

    // -----------------------------
    // Create CSV 
    // -----------------------------
    const csvStream = new Readable({ read() { } });

    // Header
    const header = Object.keys(rows[0] || {}).join(',') + '\n';
    csvStream.push(header);

    // Rows
    // for (const row of rows) {
    //   const line = Object.values(row).map(v => {
    //     if (v === null || v === undefined) return '';
    //     return `"${String(v).replace(/"/g, '""')}"`;
    //   }).join(',');
    //   csvStream.push(line + '\n');
    // }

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

    csvStream.push(null);

    archive.append(csvStream, { name: csvFileName });

    // -----------------------------
    //  CSV end 
    // -----------------------------

    // Finalize ZIP
    await archive.finalize();

    const duration = Date.now() - startTime;

    await cronLogger.info('=== CATI interview Rejected download Script Completed ===', {
      totalRecords: rows.length,
      duration: `${duration}ms`
    });

    console.log("ZIP created →", zipFile);
    process.exit(0);

  } catch (error: any) {

    await cronLogger.error('CATI interview Rejected interview download Script Failed', {
      error: error?.message,
      stack: error?.stack
    });

    console.error(error);
    process.exit(1);
  }
}

if (require.main === module) {
  getCatiAllRejectedInterview();
}

export { getCatiAllRejectedInterview };
