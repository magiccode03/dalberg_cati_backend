import { Request, Response } from 'express';
import { logger } from '@/utils/logger';
import { ResponseHelper } from '@/utils/response';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Get project root directory
 * Works regardless of where the code is compiled or executed from
 */
function getProjectRoot(): string {
  // Try multiple methods to find project root
  // Method 1: Check if we're in dist folder (compiled TypeScript)
  if (__dirname.includes('dist')) {
    // If in dist/controllers/wbpdf, go up 3 levels to project root
    return path.resolve(__dirname, '../../..');
  }
  
  // Method 2: Check if we're in src folder (development/ts-node)
  if (__dirname.includes('src')) {
    // If in src/controllers/wbpdf, go up 3 levels to project root
    return path.resolve(__dirname, '../../..');
  }
  
  // Method 3: Use process.cwd() as fallback (current working directory)
  // This assumes the server is started from project root
  return process.cwd();
}

/**
 * Generate West Bengal Survey Report PDF
 * This endpoint triggers the PDF generation process
 */
export const generateReportPDF = async (req: Request, res: Response): Promise<void> => {
  try {
    logger.info('PDF generation request received');

    // Get project root directory
    const projectRoot = getProjectRoot();
    
    // Path to the generate_pdf.js script (relative to project root)
    const scriptPath = path.join(projectRoot, 'generate_pdf.js');
    const pdfPath = path.join(projectRoot, 'report_pdf', 'west_bengal_survey_report.pdf');

    // Check if script exists
    if (!fs.existsSync(scriptPath)) {
      logger.error('generate_pdf.js script not found', { scriptPath });
      ResponseHelper.error(res, 'PDF generation script not found', 500);
      return;
    }

    logger.info('Starting PDF generation process...');

    // Execute the PDF generation script
    const { stdout, stderr } = await execAsync(`node "${scriptPath}"`, {
      cwd: projectRoot, // Use project root as working directory
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
      timeout: 300000 // 5 minutes timeout
    });

    if (stderr) {
      logger.warn('PDF generation warnings:', stderr);
    }

    logger.info('PDF generation output:', stdout);

    // Check if PDF was generated
    if (!fs.existsSync(pdfPath)) {
      logger.error('PDF file was not generated', { pdfPath });
      ResponseHelper.error(res, 'PDF generation failed - file not created', 500);
      return;
    }

    // Get PDF file stats
    const stats = fs.statSync(pdfPath);
    const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);

    logger.info('PDF generated successfully', {
      path: pdfPath,
      size: `${fileSizeInMB} MB`
    });

    // Return success response with PDF info
    ResponseHelper.success(res, {
      message: 'PDF generated successfully',
      pdfPath: pdfPath,
      fileSize: `${fileSizeInMB} MB`,
      generatedAt: new Date().toISOString()
    }, 'PDF generated successfully');

  } catch (error: any) {
    logger.error('Error generating PDF:', error);
    
    // Handle timeout
    if (error.code === 'ETIMEDOUT' || error.signal === 'SIGTERM') {
      ResponseHelper.error(res, 'PDF generation timed out. The process may still be running.', 504);
      return;
    }

    // Handle other errors
    ResponseHelper.error(res, `PDF generation failed: ${error.message}`, 500);
  }
};

/**
 * Download the generated PDF
 */
export const downloadReportPDF = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get project root directory
    const projectRoot = getProjectRoot();
    const pdfPath = path.join(projectRoot, 'report_pdf', 'west_bengal_survey_report.pdf');

    // Check if PDF exists
    if (!fs.existsSync(pdfPath)) {
      logger.error('PDF file not found', { pdfPath });
      ResponseHelper.error(res, 'PDF file not found. Please generate it first.', 404);
      return;
    }

    // Get file stats
    const stats = fs.statSync(pdfPath);
    const fileName = 'west_bengal_survey_report.pdf';

    // Set headers for file download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Length', stats.size.toString());

    // Stream the file
    const fileStream = fs.createReadStream(pdfPath);
    fileStream.pipe(res);

    logger.info('PDF download initiated', { fileName, size: stats.size });

  } catch (error: any) {
    logger.error('Error downloading PDF:', error);
    ResponseHelper.error(res, `Failed to download PDF: ${error.message}`, 500);
  }
};

/**
 * Get PDF generation status
 */
export const getPDFStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get project root directory
    const projectRoot = getProjectRoot();
    const pdfPath = path.join(projectRoot, 'report_pdf', 'west_bengal_survey_report.pdf');

    if (fs.existsSync(pdfPath)) {
      const stats = fs.statSync(pdfPath);
      const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);

      ResponseHelper.success(res, {
        exists: true,
        path: pdfPath,
        fileSize: `${fileSizeInMB} MB`,
        lastModified: stats.mtime.toISOString(),
        created: stats.birthtime.toISOString()
      }, 'PDF file found');
    } else {
      ResponseHelper.success(res, {
        exists: false,
        message: 'PDF file not found. Please generate it first.'
      }, 'PDF file not found');
    }

  } catch (error: any) {
    logger.error('Error checking PDF status:', error);
    ResponseHelper.error(res, `Failed to check PDF status: ${error.message}`, 500);
  }
};

