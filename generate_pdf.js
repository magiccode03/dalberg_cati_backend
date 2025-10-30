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
            margin: 0;
            size: A4 landscape;
        }
        
        body {
            margin: 0;
            padding: 0;
            font-family: 'Arial', sans-serif;
            background: white;
            color: #000;
        }
        
        .page-wrapper {
            page-break-after: always;
            page-break-inside: avoid;
            width: 100%;
            height: 100vh;
            margin: 0;
            padding: 0;
            display: block;
            position: relative;
        }
    </style>
</head>
<body>`;

  for (let i = 1; i <= 47; i++) {
    const filePath = path.join(htmlDir, `page_${String(i).padStart(3, '0')}.html`);
    
    if (!fs.existsSync(filePath)) {
      console.warn(`Warning: Page ${i} (${path.basename(filePath)}) not found. Skipping...`);
      continue;
    }
    
    const pageContent = fs.readFileSync(filePath, 'utf8');
    
    // Extract head and body content
    const headMatch = pageContent.match(/<head>([\s\S]*?)<\/head>/);
    const bodyMatch = pageContent.match(/<body>([\s\S]*?)<\/body>/);
    
    if (headMatch && bodyMatch) {
      // Extract style from head
      const styleMatch = headMatch[1].match(/<style>([\s\S]*?)<\/style>/);
      
      // Wrap page content with its own styles
      let pageHTML = `<div class="page-wrapper">`;
      
      if (styleMatch) {
        // Add page-specific styles - scope html and body to page-wrapper
        pageHTML += `<style>`;
        let scopedStyles = styleMatch[1];
        
        // Replace html and body selectors with .page-wrapper
        scopedStyles = scopedStyles.replace(/html\s*\{/g, '.page-wrapper {');
        scopedStyles = scopedStyles.replace(/body\s*\{/g, '.page-wrapper {');
        
        // Keep @page rules as is (they apply globally for PDF)
        pageHTML += scopedStyles;
        pageHTML += `</style>`;
      }
      
      // Add body content
      pageHTML += bodyMatch[1];
      pageHTML += `</div>`;
      
      combinedHTML += pageHTML;
    } else {
      // Fallback: just use body content if head extraction fails
      if (bodyMatch) {
        combinedHTML += `<div class="page-wrapper">${bodyMatch[1]}</div>`;
      } else {
        console.warn(`Warning: Could not extract content from page ${i}.`);
      }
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
    console.log(`📄 Pages: 47`);
    console.log('\n✅ Your manual edits to HTML files have been included in the PDF!');
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    console.log('\nNote: If puppeteer is not installed, run: npm install puppeteer');
  }
}

generatePDF();

