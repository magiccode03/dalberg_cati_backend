/**
 * CAPI instance Rejected With Mobile number download script (CSV inside ZIP)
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

async function getCapiAllRejectedWithMobileInstance(): Promise<void> {
  const startTime = Date.now();

  const downloadDir = await ensureDownloadDir();
  const zipFile = path.join(downloadDir, `capi_all_instance_rejected_with_mobileno_data.zip`);
  const csvFileName = 'capi_all_instance_rejected_with_mobileno_data.csv';
  if (fs.existsSync(zipFile)) {
    fs.unlinkSync(zipFile);   // remove existing file
    console.log("Old ZIP file deleted:", zipFile);
  }
  const output = fs.createWriteStream(zipFile);

  const archive = archiver('zip', { zlib: { level: 9 } });

  archive.pipe(output);

  try {
    // Log start
    await cronLogger.info('=== CAPI instance all rejected With Mobile Number data Script Started ===');

    //  query
    const query = `
          SELECT instance.*,interview.status,interview.status_reason_reject,interview.total_duration,interview.qc,interview.audio_qc_status 
            FROM instance 
            Right JOIN interview on instance.server_id=interview.server_id 
          where instance.user_id != 29
          AND interview.status=20;
         `;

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

    await cronLogger.info('=== CAPI instance all rejected With Mobile Number download data Script Completed ===', {
      totalRecords: rows.length,
      duration: `${duration}ms`
    });

    console.log("ZIP created →", zipFile);
    process.exit(0);

  } catch (error: any) {

    await cronLogger.error('CAPI instance rejected With Mobile Number download data Script Failed', {
      error: error?.message,
      stack: error?.stack
    });

    console.error(error);
    process.exit(1);
  }
}

if (require.main === module) {
  getCapiAllRejectedWithMobileInstance();
}

export { getCapiAllRejectedWithMobileInstance };
