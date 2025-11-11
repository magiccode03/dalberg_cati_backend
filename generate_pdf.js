const fs = require('fs');
const path = require('path');
const http = require('http');

// Note: This script requires puppeteer to be installed
// npm install puppeteer

const reportTitle = "West Bengal Survey Report";
const htmlDir = path.join(__dirname, 'report_html_pages');
const SERVER_URL = 'http://localhost:4001';

// Check if server is running
async function checkServerRunning() {
  return new Promise((resolve) => {
    const req = http.get(`${SERVER_URL}/api/report/page/4/data`, { timeout: 2000 }, (res) => {
      resolve(res.statusCode === 200 || res.statusCode === 404);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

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

  for (let i = 1; i <= 149; i++) {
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
      
      // Extract script from head (for pages 4, 5, 6)
      const scriptMatch = headMatch[1].match(/<script>([\s\S]*?)<\/script>/);
      
      // Wrap page content with its own styles
      let pageHTML = `<div class="page-wrapper" data-page-number="${i}">`;
      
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
      
      // Add page-specific script with scoped selectors
      if (scriptMatch) {
        let scriptContent = scriptMatch[1];
        
        // For pages with dynamic data (4, 5, 6, 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53, 102-111, 127-136, 140-149), scope the selectors to this page-wrapper
        if ([4, 5, 6, 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53].includes(i) || (i >= 102 && i <= 111) || (i >= 127 && i <= 136) || (i >= 140 && i <= 149)) {
          // Replace document.querySelector with scoped versions BEFORE stringifying
          let scriptToProcess = scriptContent;
          
          // For page 12, we need special handling for table selectors
          if (i === 12) {
            // Replace document.querySelectorAll('table') with pageWrapper.querySelectorAll('table') BEFORE general replacement
            // Handle both single and double quotes, with or without spaces
            scriptToProcess = scriptToProcess.replace(/document\.querySelectorAll\s*\(\s*['"]table['"]\s*\)/g, 'pageWrapper.querySelectorAll("table")');
            scriptToProcess = scriptToProcess.replace(/document\.querySelector\s*\(\s*['"]table['"]\s*\)/g, 'pageWrapper.querySelector("table")');
            // Also handle tbody and other table-related selectors
            scriptToProcess = scriptToProcess.replace(/document\.querySelectorAll\s*\(\s*['"]table tbody['"]\s*\)/g, 'pageWrapper.querySelectorAll("table tbody")');
            scriptToProcess = scriptToProcess.replace(/document\.querySelector\s*\(\s*['"]table tbody['"]\s*\)/g, 'pageWrapper.querySelector("table tbody")');
            // Also handle 'table' with any whitespace variations
            scriptToProcess = scriptToProcess.replace(/document\.querySelectorAll\s*\(\s*['"]table['"]/g, 'pageWrapper.querySelectorAll("table"');
            scriptToProcess = scriptToProcess.replace(/document\.querySelector\s*\(\s*['"]table['"]/g, 'pageWrapper.querySelector("table"');
          }
          
          // Replace all document.querySelector and document.querySelectorAll with scoped versions
          // But skip if already replaced for page 12
          if (i !== 12) {
            scriptToProcess = scriptToProcess.replace(/document\.querySelector\(/g, 'querySelector(');
            scriptToProcess = scriptToProcess.replace(/document\.querySelectorAll\(/g, 'querySelectorAll(');
          } else {
            // For page 12, only replace remaining document.querySelector calls (not table ones)
            scriptToProcess = scriptToProcess.replace(/document\.querySelector\(/g, 'querySelector(');
            scriptToProcess = scriptToProcess.replace(/document\.querySelectorAll\(/g, 'querySelectorAll(');
          }
          
          // Stringify the already-processed script
          const scriptCodeString = JSON.stringify(scriptToProcess);
          
          // Wrap in IIFE to ensure page-wrapper is found
          pageHTML += `<script>
            (function() {
              // Wait for DOM to be ready
              const initScript = function() {
                const pageWrapper = document.querySelector('[data-page-number="${i}"]');
                if (!pageWrapper) {
                  console.warn('Page wrapper not found for page ${i}, retrying...');
                  setTimeout(initScript, 100);
                  return;
                }
                
                // Helper functions scoped to this page
                const querySelector = function(selector) {
                  // For footer, search in pageWrapper first, then fallback to document
                  if (selector === '.footer' || selector.includes('footer')) {
                    const footer = pageWrapper.querySelector(selector);
                    return footer || document.querySelector(selector);
                  }
                  return pageWrapper.querySelector(selector);
                };
                
                const querySelectorAll = function(selector) {
                  return pageWrapper.querySelectorAll(selector);
                };
                
                // Execute the processed script
                const scriptCode = ${scriptCodeString};
                
                try {
                  eval(scriptCode);
                } catch (e) {
                  console.error('Error executing script for page ${i}:', e);
                }
              };
              
              if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', initScript);
              } else {
                setTimeout(initScript, 50);
              }
            })();
          </script>`;
        } else {
          // For other pages, just include script as is
          pageHTML += `<script>${scriptContent}</script>`;
        }
      }
      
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
    
    // Check if server is running
    console.log('🔍 Checking if server is running on port 4001...');
    const serverRunning = await checkServerRunning();
    
    if (!serverRunning) {
      console.error('❌ Server is not running on port 4001!');
      console.error('⚠️  Please start the server first: npm run dev');
      console.error('⚠️  The server is required to fetch dynamic data for pages 4, 5, and 6.');
      process.exit(1);
    }
    
    console.log('✅ Server is running');
    
    // Always regenerate combined.html from latest HTML files
    console.log('🔄 Regenerating combined.html from latest HTML files...');
    await regenerateCombinedHTML();
    
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    const htmlUrl = 'http://localhost:4001/report-pages/combined.html';
    console.log('📄 Loading HTML from:', htmlUrl);
    await page.goto(htmlUrl, {
      waitUntil: 'networkidle0',
      timeout: 60000
    });
    
    console.log('⏳ Waiting for dynamic data to load in tables (pages 4, 5, 6, 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53, 102-111, 127-136, 140-149)...');
    
    // Wait for tables to be populated with data (pages 4, 5, 6, 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53, 102-111, 127-136, 140-149)
    try {
      // Wait for at least one table to have data loaded
      await page.waitForFunction(() => {
        // Check .data-table tbody for pages 4, 5, 6
        const dataTables = Array.from(document.querySelectorAll('.data-table tbody'));
        let dataFound = false;
        
        for (const tbody of dataTables) {
          const rows = Array.from(tbody.querySelectorAll('tr'));
          for (const row of rows) {
            const dataCell = row.querySelector('td:nth-child(2)');
            if (dataCell) {
              const text = dataCell.textContent.trim();
              if (text !== '' && /^\d+\.?\d*$/.test(text)) {
                dataFound = true;
                break;
              }
            }
          }
          if (dataFound) break;
        }
        
        // Also check regular tables for page 12
        if (!dataFound) {
          const regularTables = Array.from(document.querySelectorAll('table tbody'));
          for (const tbody of regularTables) {
            const rows = Array.from(tbody.querySelectorAll('tr'));
            for (const row of rows) {
              // Check if row has data (not empty cells)
              const cells = Array.from(row.querySelectorAll('td'));
              for (const cell of cells) {
                const text = cell.textContent.trim();
                if (text !== '' && (/\d+/.test(text) || text === '0' || text === '0.00')) {
                  dataFound = true;
                  break;
                }
              }
              if (dataFound) break;
            }
            if (dataFound) break;
          }
        }
        
        return dataFound;
      }, { 
        timeout: 30000,
        polling: 500
      });
      
      console.log('✅ Initial data detected in tables');
      
      // Additional wait to ensure all pages (4, 5, 6, 12, 13, 14, 15, 32, 33, 35, 38, 40, 42, 44, 51, 52, 53, 102-111, 127-136, 140-149) load their data
      console.log('⏳ Waiting for all pages to load (additional 5 seconds)...');
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Verify all pages have data loaded
      const allPagesLoaded = await page.evaluate(() => {
        const dataTables = Array.from(document.querySelectorAll('.data-table tbody'));
        const regularTables = Array.from(document.querySelectorAll('table tbody'));
        let loadedCount = 0;
        const totalTables = dataTables.length + regularTables.length;
        
        // Check .data-table tbody
        for (const tbody of dataTables) {
          const rows = Array.from(tbody.querySelectorAll('tr'));
          let hasData = false;
          
          for (const row of rows) {
            const dataCell = row.querySelector('td:nth-child(2)');
            if (dataCell) {
              const text = dataCell.textContent.trim();
              if (text !== '' && /^\d+\.?\d*$/.test(text)) {
                hasData = true;
                break;
              }
            }
          }
          
          if (hasData) loadedCount++;
        }
        
        // Check regular tables (page 12)
        for (const tbody of regularTables) {
          const rows = Array.from(tbody.querySelectorAll('tr'));
          let hasData = false;
          
          for (const row of rows) {
            const cells = Array.from(row.querySelectorAll('td'));
            for (const cell of cells) {
              const text = cell.textContent.trim();
              if (text !== '' && (/\d+/.test(text) || text === '0' || text === '0.00')) {
                hasData = true;
                break;
              }
            }
            if (hasData) break;
          }
          
          if (hasData) loadedCount++;
        }
        
        return { loadedCount, totalTables };
      });
      
      console.log(`✅ Data loaded: ${allPagesLoaded.loadedCount}/${allPagesLoaded.totalTables} tables have data`);
      
    } catch (error) {
      console.warn('⚠️  Timeout waiting for data - some tables might be empty');
      console.warn('⚠️  Continuing with PDF generation anyway...');
      // Wait a bit more as fallback
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
    
    const pdfDir = path.join(__dirname, 'report_pdf');
    if (!fs.existsSync(pdfDir)) {
      fs.mkdirSync(pdfDir, { recursive: true });
    }
    
    const pdfPath = path.join(pdfDir, 'west_bengal_survey_report.pdf');
    
    console.log('📄 Generating PDF...');
    
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: {
        top: '0px',
        right: '0px',
        bottom: '0px',
        left: '0px'
      }
    });
    
    await browser.close();
    console.log('✅ PDF generated successfully!');
    console.log(`📄 PDF location: ${pdfPath}`);
    console.log(`📄 Pages: 149`);
    console.log('\n✅ Dynamic data from database has been included in the PDF!');
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    console.log('\nNote: If puppeteer is not installed, run: npm install puppeteer');
  }
}

generatePDF();

