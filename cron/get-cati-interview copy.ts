/**
 * CATI Interview Export Script
 * Streams CSV + BLOBs directly into ZIP (no XLSX, no temp files)
 */

import { executeCatiQuery } from '../src/database/cati';
import { cronLogger } from './cron-logger';
import * as fs from 'fs';
import * as path from 'path';
import * as archiver from 'archiver';

async function ensureDownloadDir(): Promise<string> {
  const downloadDir = path.join(process.cwd(), 'downloads', 'cati');
  if (!fs.existsSync(downloadDir)) {
    fs.mkdirSync(downloadDir, { recursive: true });
  }
  return downloadDir;
}

async function getCatiAllInterview(): Promise<void> {
  const startTime = Date.now();

  if (process.env.CRON_EXECUTION_ID && process.env.CRON_JOB_ID) {
    cronLogger.initialize(process.env.CRON_EXECUTION_ID, process.env.CRON_JOB_ID);
  }

  await cronLogger.info("=== CATI Export (Streaming ZIP) Started ===");

  try {
    const query = `
      SELECT *
      FROM cati_survey_calling_interview
      WHERE call_attempt = 1
    `;

    const rows = await executeCatiQuery(query, []);

    await cronLogger.info("Query complete", { total: rows.length });

    const downloadDir = await ensureDownloadDir();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);

    const zipFile = path.join(downloadDir, `cati_interviews_${timestamp}.zip`);
    const output = fs.createWriteStream(zipFile);

    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.pipe(output);

    // ============================
    // 1️⃣ STREAM CSV INSIDE ZIP
    // ============================

    const csvHeader = Object.keys(rows[0] || {}).filter(k => k !== 'blob_field');
    const csvStream = archive.append('', { name: "interviews.csv" });

    csvStream.write(csvHeader.join(',') + '\n');

    for (const row of rows) {
      const rowData = csvHeader.map(h => {
        const v = row[h];
        if (v === null || v === undefined) return "";
        if (typeof v === "string") return `"${v.replace(/"/g, '""')}"`;
        return v;
      });

      csvStream.write(rowData.join(',') + '\n');
    }

    csvStream.end();

    // ============================
    // 2️⃣ STREAM BLOB FILES INTO ZIP
    // ============================

    for (const row of rows) {
      if (row.audio_blob) {
        archive.append(row.audio_blob, {
          name: `audio/audio_${row.id}.wav`
        });
      }

      if (row.image_blob) {
        archive.append(row.image_blob, {
          name: `images/img_${row.id}.jpg`
        });
      }

      if (row.video_blob) {
        archive.append(row.video_blob, {
          name: `videos/video_${row.id}.mp4`
        });
      }
    }

    // finish ZIP
    await archive.finalize();

    const duration = Date.now() - startTime;

    console.log("========================================");
    console.log(" CATI Export Completed (Streaming ZIP) ");
    console.log(" Total Records:", rows.length);
    console.log(" ZIP:", zipFile);
    console.log(" Time:", duration + "ms");
    console.log("========================================");

    await cronLogger.info("=== Export Completed ===", {
      zipFile,
      totalRecords: rows.length,
      duration
    });

    process.exit(0);

  } catch (error: any) {
    const duration = Date.now() - startTime;

    await cronLogger.error("Export Failed", {
      error: error.message,
      duration
    });

    console.error("Error:", error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  getCatiAllInterview().catch(async (error) => {
    await cronLogger.error('Unhandled error', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  });
}

export { getCatiAllInterview };
