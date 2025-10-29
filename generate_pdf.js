const fs = require('fs');
const path = require('path');

// Note: This script requires puppeteer to be installed
// npm install puppeteer

const reportTitle = "West Bengal Survey Report";
const htmlDir = path.join(__dirname, 'report_html_pages');

// Regenerate combined.html from individual HTML files
async function regenerateCombinedHTML() {
  if (!fs.existsSync(htmlDir)) {
    console.error('HTML directory not found.');
    return;
  }

  let combinedHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${reportTitle}</title>
    <style>
        @page {
            margin: 0.5in;
            size: A4 landscape;
        }
        
        body {
            margin: 0;
            padding: 0;
            font-family: 'Arial', sans-serif;
            background: white;
            color: #000;
        }
        
        .page-break {
            page-break-after: always;
            clear: both;
            height: 100vh;
            display: flex;
            flex-direction: column;
            position: relative;
            margin: 0;
            padding: 0;
        }
        
        .page-container {
            padding: 20px;
            display: flex;
            flex-direction: column;
            min-height: 100vh;
            position: relative;
        }
        
        .content-wrapper {
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        
        .title-banner {
            width: 100%;
            background-color: #ADD8E6;
            padding: 30px 20px;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .title-banner h1 {
            margin: 0;
            font-size: 28px;
            font-weight: bold;
            color: #000;
            font-family: 'Arial', sans-serif;
        }
        
        .table-header {
            display: table;
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        
        .table-header-row {
            display: table-row;
        }
        
        .table-header-cell {
            display: table-cell;
            border: 1px solid #000;
            padding: 10px;
            text-align: center;
            font-size: 12px;
            background-color: #f0f0f0;
        }
        
        .table-header-cell.empty {
            background-color: #fff;
        }
        
        .table-header-cell span {
            display: block;
            line-height: 1.4;
        }
        
        .content-area {
            min-height: 400px;
            border: 1px solid #e0e0e0;
            padding: 20px;
            background-color: #fff;
            margin-bottom: 20px;
        }
        
        .toc-container {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 10px;
        }
        
        .toc-column {
            flex: 0 0 calc(50% - 5px);
        }
        
        .toc-section {
            display: flex;
            justify-content: space-between;
            padding: 10px;
            border-bottom: 1px solid #d0d0d0;
            background-color: #E6F3FF;
            margin-bottom: 5px;
        }
        
        .toc-section-number {
            font-weight: bold;
            color: #000;
        }
        
        .toc-section-title {
            text-decoration: underline;
            color: #000;
            flex: 1;
            margin-left: 10px;
        }
        
        .footer {
            margin-top: auto;
            padding: 15px 0;
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-top: 1px solid #e0e0e0;
        }
        
        .analysis-date {
            font-size: 14px;
            color: #000;
        }
        
        .page-number {
            font-size: 14px;
            color: #000;
            font-weight: bold;
        }
        
        .section-header {
            font-size: 18px;
            font-weight: bold;
            margin: 20px 0;
            color: #000;
            border-bottom: 2px solid #000;
            padding-bottom: 5px;
        }
        
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        
        .data-table th,
        .data-table td {
            border: 1px solid #000;
            padding: 10px;
            text-align: left;
        }
        
        .data-table th {
            background-color: #f0f0f0;
            font-weight: bold;
        }
        
        .data-table td {
            background-color: #fff;
        }
    </style>
</head>
<body>`;

  for (let i = 1; i <= 149; i++) {
    const filePath = path.join(htmlDir, `page_${String(i).padStart(3, '0')}.html`);
    
    if (!fs.existsSync(filePath)) {
      console.warn(`Warning: Page ${i} (${path.basename(filePath)}) not found. Skipping...`);
      continue;
    }
    
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Extract body content
    const bodyMatch = content.match(/<body>([\s\S]*?)<\/body>/);
    if (bodyMatch) {
      const bodyContent = bodyMatch[1];
      combinedHTML += `<div class="page-break">${bodyContent}</div>`;
    } else {
      console.warn(`Warning: Could not extract body from page ${i}.`);
    }
  }

  combinedHTML += `</body></html>`;
  
  fs.writeFileSync(path.join(htmlDir, 'combined.html'), combinedHTML);
  console.log('✅ Combined HTML regenerated from latest HTML files.');
}

async function generatePDF() {
  try {
    const puppeteer = require('puppeteer');
    
    console.log('Starting PDF generation...');
    
    // Always regenerate combined.html from latest HTML files
    console.log('🔄 Regenerating combined.html from latest HTML files...');
    await regenerateCombinedHTML();
    
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Load the combined HTML file
    const htmlFilePath = path.join(__dirname, 'report_html_pages', 'combined.html');
    
    if (!fs.existsSync(htmlFilePath)) {
      console.error('Combined HTML file not found after regeneration.');
      return;
    }
    
    const htmlContent = fs.readFileSync(htmlFilePath, 'utf8');
    
    await page.setContent(htmlContent, {
      waitUntil: 'networkidle0'
    });
    
    const pdfDir = path.join(__dirname, 'report_pdf');
    if (!fs.existsSync(pdfDir)) {
      fs.mkdirSync(pdfDir, { recursive: true });
    }
    
    const pdfPath = path.join(pdfDir, 'west_bengal_survey_report.pdf');
    
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      landscape: true,
      printBackground: true,
      preferCSSPageSize: false,
      displayHeaderFooter: false,
      margin: {
        top: '0.5in',
        right: '0.5in',
        bottom: '0.5in',
        left: '0.5in'
      }
    });
    
    await browser.close();
    
    console.log('✅ PDF generated successfully!');
    console.log(`📄 PDF location: ${pdfPath}`);
    console.log(`📄 Pages: 149`);
    console.log('\n✅ Your manual edits to HTML files have been included in the PDF!');
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    console.log('\nNote: If puppeteer is not installed, run: npm install puppeteer');
  }
}

generatePDF();

