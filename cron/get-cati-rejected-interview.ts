/**
 * CATI Rejected interview download script (CSV inside ZIP)
 */

import { executeCatiQuery } from '../src/database/cati';
import { cronLogger } from './cron-logger';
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
    const query = `
        SELECT *
        FROM cati_survey_calling_interview
        WHERE qc_status = 2
    `;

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
    for (const row of rows) {
      const line = Object.values(row).map(v => {
        if (v === null || v === undefined) return '';
        return `"${String(v).replace(/"/g, '""')}"`;
      }).join(',');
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
