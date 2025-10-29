const fs = require('fs');
const path = require('path');

// Create output directories
const htmlDir = path.join(__dirname, 'report_html_pages');
const pdfDir = path.join(__dirname, 'report_pdf');

if (!fs.existsSync(htmlDir)) {
  fs.mkdirSync(htmlDir, { recursive: true });
}

// Report title
const reportTitle = "West Bengal Survey Report";

// Table of Contents sections
const tocSections = [
  { number: 1, title: "Party Vote Share" },
  { number: 2, title: "Profile-Wise Party Vote Share" },
  { number: 3, title: "Caste Vote Share" },
  { number: 4, title: "CM Vote Share" },
  { number: 5, title: "State Government Rating" },
  { number: 6, title: "Central Government Rating" },
  { number: 7, title: "Key Issues" },
  { number: 8, title: "District Level Analysis" },
  { number: 9, title: "AC Level Analysis" },
  { number: 10, title: "Diamond Harbour PC Analysis" },
  { number: 11, title: "MLA Approval Rating" },
  { number: 12, title: "MLA Voting Preference" }
];

// Generate main template function
function generateHTMLTemplate(pageNumber, isTOC = false, isContentPage = false) {
  const currentDate = new Date().toLocaleDateString('en-GB');
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${reportTitle} - Page ${pageNumber}</title>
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
            page-break-after: always;
            height: 100vh;
            display: flex;
            flex-direction: column;
            position: relative;
        }
        
        .page-container {
            padding: 20px;
            display: flex;
            flex-direction: column;
            min-height: 100vh;
            position: relative;
            padding-bottom: 60px; /* Add space for footer */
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
        
        .content-wrapper {
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        
        .footer {
            position: absolute;
            bottom: 20px;
            left: 20px;
            right: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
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
<body>
    <div class="page-container">
        <div class="content-wrapper">
            <div class="title-banner">
                <h1>${reportTitle}</h1>
            </div>
            
            ${isTOC ? generateTOCContent() : isContentPage ? generateSectionContent(pageNumber) : generateTableHeader()}
            
            ${isContentPage ? '' : '<div class="content-area"></div>'}
        </div>
        
        <div class="footer">
            ${pageNumber === 1 ? '<div class="analysis-date">Analysis Date: ' + currentDate + '</div>' : '<div></div>'}
            <div class="page-number">${pageNumber}</div>
        </div>
    </div>
</body>
</html>`;
}

function generateTOCContent() {
  return `<div class="content-area">
        <h2 style="font-size: 24px; margin-bottom: 20px; color: #000;">Table of Contents</h2>
        <div class="toc-container">
            ${tocSections.map((section, index) => {
              return `
                <div class="toc-column">
                    <div class="toc-section">
                        <span class="toc-section-number">Section ${section.number}:</span>
                        <span class="toc-section-title">${section.title}</span>
                    </div>
                </div>
              `;
            }).join('')}
        </div>
    </div>`;
}

function generateTableHeader() {
  return `<div class="table-header">
        <div class="table-header-row">
            <div class="table-header-cell"><span>Overall</span> <span>Sample</span></div>
            <div class="table-header-cell empty"></div>
            <div class="table-header-cell">Start Date</div>
            <div class="table-header-cell empty"></div>
            <div class="table-header-cell">End Date</div>
            <div class="table-header-cell empty"></div>
            <div class="table-header-cell">Duration</div>
        </div>
    </div>`;
}

function generateSectionContent(pageNumber) {
  const sectionIndex = Math.floor((pageNumber - 3) % 10); // Starting from page 3, rotating sections
  const sections = [
    'Party Vote Share',
    'Profile-Wise Party Vote Share',
    'Caste Vote Share',
    'CM Vote Share',
    'State Government Rating',
    'Central Government Rating',
    'Key Issues',
    'District Level Analysis',
    'AC Level Analysis',
    'Diamond Harbour PC Analysis'
  ];
  
  const sectionTitle = sections[sectionIndex] || 'General Analysis';
  
  return `<div class="section-header">Section ${pageNumber - 2}: ${sectionTitle}</div>
    
    <div class="content-area">
        <table class="data-table">
            <thead>
                <tr>
                    <th>Category</th>
                    <th>Total</th>
                    <th>Percentage</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Sample Data 1</td>
                    <td>--</td>
                    <td>--</td>
                </tr>
                <tr>
                    <td>Sample Data 2</td>
                    <td>--</td>
                    <td>--</td>
                </tr>
                <tr>
                    <td>Sample Data 3</td>
                    <td>--</td>
                    <td>--</td>
                </tr>
            </tbody>
        </table>
    </div>`;
}

// Generate 149 HTML pages
function generateAllPages(forceRegenerate = false) {
  console.log('Generating 149 HTML pages...');
  
  let generated = 0;
  let preserved = 0;
  
  // Helper function to write page if it doesn't exist or force regenerate
  function writePageIfNeeded(pageNum, isTOC, isContentPage) {
    const fileName = `page_${String(pageNum).padStart(3, '0')}.html`;
    const filePath = path.join(htmlDir, fileName);
    
    if (!forceRegenerate && fs.existsSync(filePath)) {
      preserved++;
      return;
    }
    
    const pageContent = generateHTMLTemplate(pageNum, isTOC, isContentPage);
    fs.writeFileSync(filePath, pageContent);
    generated++;
  }
  
  // Page 1: Title page
  writePageIfNeeded(1, false, false);
  
  // Page 2: Table of Contents
  writePageIfNeeded(2, true, false);
  
  // Pages 3-123: Content pages
  for (let i = 3; i <= 123; i++) {
    writePageIfNeeded(i, false, true);
  }
  
  // Pages 124-149: Empty pages with pagination
  for (let i = 124; i <= 149; i++) {
    writePageIfNeeded(i, false, false);
  }
  
  console.log(`Generated ${generated} new pages, preserved ${preserved} existing pages.`);
  if (preserved > 0) {
    console.log('✅ Manual edits to HTML files are preserved!');
  }
}

// Generate a combined HTML file for PDF generation
function generateCombinedHTML() {
  console.log('Generating combined HTML file...');
  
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
            padding: 20px;
            font-family: 'Arial', sans-serif;
            background: white;
            color: #000;
        }
        
        .page-break {
            page-break-after: always;
            clear: both;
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
            position: absolute;
            bottom: 20px;
            left: 20px;
            right: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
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
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Extract body content
    const bodyMatch = content.match(/<body>([\s\S]*?)<\/body>/);
    if (bodyMatch) {
      const bodyContent = bodyMatch[1];
      combinedHTML += `<div class="page-break">${bodyContent}</div>`;
    }
  }

  combinedHTML += `</body></html>`;
  
  fs.writeFileSync(path.join(htmlDir, 'combined.html'), combinedHTML);
  console.log('Combined HTML file generated successfully!');
}

// Main execution
try {
  // Check for command line arguments
  const forceRegenerate = process.argv.includes('--force') || process.argv.includes('-f');
  
  if (forceRegenerate) {
    console.log('⚠️  Force regeneration enabled - all pages will be regenerated (manual edits will be lost).\n');
  } else {
    console.log('💡 Tip: Manual edits to HTML files will be preserved. Use --force to regenerate all pages.\n');
  }
  
  generateAllPages(forceRegenerate);
  generateCombinedHTML();
  console.log('\n✅ All 149 HTML pages processed successfully!');
  console.log(`📁 HTML pages location: ${htmlDir}`);
} catch (error) {
  console.error('Error generating pages:', error);
}

