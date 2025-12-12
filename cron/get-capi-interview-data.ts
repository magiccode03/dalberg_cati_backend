/**
 * CAPI interview Valid download script (CSV inside ZIP)
 */

import { executeAnalyticsQuery } from '../src/database/analytics';
import { cronLogger } from './cron-logger';
import { formatDbDate } from '../src/utils/date-format';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';
const archiver = require('archiver');

async function ensureDownloadDir(): Promise<string> {
  const downloadDir = path.join(process.cwd(), 'downloads', 'capi');
  if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true });
  return downloadDir;
}

async function getCapiAllinterview(): Promise<void> {
  const startTime = Date.now();

  const downloadDir = await ensureDownloadDir();
  const zipFile = path.join(downloadDir, `capi_all_interview_data.zip`);
  const csvFileName = 'capi_all_interview_data.csv';
  if (fs.existsSync(zipFile)) {
    fs.unlinkSync(zipFile);   // remove existing file
    console.log("Old ZIP file deleted:", zipFile);
  }
  const output = fs.createWriteStream(zipFile);

  const archive = archiver('zip', { zlib: { level: 9 } });

  archive.pipe(output);

  try {
    // Log start
    await cronLogger.info('=== CAPI interview all data Script Started ===');

    //  query
    const query = `SELECT server_id,submission_token,server_time,server_date,user_id,app_instance_id,sample_type,form_id,agency_id,interviewer_id,supervisor_id,interview_date,device_id,collect_device_id,total_duration,audio,audio_duration,start_time,end_time,district_code,region_code,pc_code,ac_code,ps_code,locality_type,agree,age,age_group,register_constituency,gender,religion,social_category,respondent_name,share_mobile_no,gps_lat,gps_lng,gps,gps_accuracy,status,status_reason_reject,qc,qc_id,qc_agency_id,audio_qc,audio_qc_date,audio_qc_status,audio_qc_complete_date,created_at,updated_at,audio_qc_rejection_level,audio_qc_assigned_date,qc_audio_status,qc_q2,qc_q3,qc_q4,qc_q5,qc_q6,qc_q7,qc_q8,qc_q9,gps_qc_assigned_date,gps_qc_complete_date FROM interview;`;

    console.log("Executing query...======", query);
    const rows: Record<string, any>[] = await executeAnalyticsQuery(query, []);

    await cronLogger.info('Query completed', { totalRecords: rows.length });

    // -----------------------------
    // Create CSV 
    // -----------------------------
    const csvStream = new Readable({ read() { } });

    // Header
    const header = Object.keys(rows[0] || {}).join(',') + '\n';
    csvStream.push(header);

    // Rows
    for (const row of rows) {
      const line = Object.values(row).map(v => {
        if (v === null || v === undefined) return '';
        return `"${String(v).replace(/"/g, '""')}"`;
      }).join(',');
      csvStream.push(line + '\n');
    }
    // for (const row of rows) {
    //   const line = Object.values(row)
    //     .map(v => {
    //       if (v === null || v === undefined) return '';

    //       // Use the shared formatter for Date or date-like strings
    //       if (v instanceof Date || typeof v === 'string') {
    //         const formatted = formatDbDate(v);
    //         return formatted === '' ? '' : `"${formatted.replace(/"/g, '""')}"`;
    //       }

    //       // Default for other values
    //       return `"${String(v).replace(/"/g, '""')}"`;
    //     })
    //     .join(',');

    //   csvStream.push(line + '\n');
    // }

    csvStream.push(null);

    archive.append(csvStream, { name: csvFileName });

    // -----------------------------
    //  CSV end 
    // -----------------------------

    // Finalize ZIP
    await archive.finalize();

    const duration = Date.now() - startTime;

    await cronLogger.info('=== CAPI interview download data Script Completed ===', {
      totalRecords: rows.length,
      duration: `${duration}ms`
    });

    console.log("ZIP created →", zipFile);
    process.exit(0);

  } catch (error: any) {

    await cronLogger.error('CAPI all download data Script Failed', {
      error: error?.message,
      stack: error?.stack
    });

    console.error(error);
    process.exit(1);
  }
}

if (require.main === module) {
  getCapiAllinterview();
}

export { getCapiAllinterview };
