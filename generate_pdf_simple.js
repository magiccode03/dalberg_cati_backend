const fs = require('fs');
const path = require('path');

// Note: This script requires puppeteer to be installed
// npm install puppeteer

const reportTitle = "West Bengal Survey Report";
const htmlDir = path.join(__dirname, 'report_html_pages');

async function generatePDFFromIndividualPages() {
  try {
    const puppeteer = require('puppeteer');
    
    console.log('Starting PDF generation from individual pages...');
    
    if (!fs.existsSync(htmlDir)) {
      console.error('HTML directory not found.');
      return;
    }
    
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Set longer timeout
    page.setDefaultTimeout(60000);
    
    // Get list of all page files
    const pageFiles = [];
    for (let i = 1; i <= 11; i++) {
      const filePath = path.join(htmlDir, `page_${String(i).padStart(3, '0')}.html`);
      if (fs.existsSync(filePath)) {
        pageFiles.push(filePath);
      }
    }
    
    if (pageFiles.length === 0) {
      console.error('No page files found.');
      await browser.close();
      return;
    }
    
    console.log(`Found ${pageFiles.length} page files.`);
    
    // Create PDF directory
    const pdfDir = path.join(__dirname, 'report_pdf');
    if (!fs.existsSync(pdfDir)) {
      fs.mkdirSync(pdfDir, { recursive: true });
    }
    
    const pdfPath = path.join(pdfDir, 'west_bengal_survey_report.pdf');
    
    // Generate PDF from individual pages
    const pdfPages = [];
    
    for (let i = 0; i < pageFiles.length; i++) {
      const filePath = pageFiles[i];
      console.log(`Processing ${path.basename(filePath)}...`);
      
      try {
        const htmlContent = fs.readFileSync(filePath, 'utf8');
        
        // Load the page content with longer timeout
        await page.setContent(htmlContent, {
          waitUntil: 'domcontentloaded',
          timeout: 60000
        });
        
        // Wait a bit for any dynamic content
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Generate PDF for this page
        const pagePdf = await page.pdf({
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
        
        pdfPages.push(pagePdf);
        console.log(`✅ Processed ${path.basename(filePath)}`);
        
      } catch (error) {
        console.error(`❌ Error processing ${path.basename(filePath)}:`, error.message);
        // Continue with next page
      }
    }
    
    if (pdfPages.length === 0) {
      console.error('No pages were successfully processed.');
      await browser.close();
      return;
    }
    
    // Combine all PDFs into one
    const PDFDocument = require('pdf-lib').PDFDocument;
    const mergedPdf = await PDFDocument.create();
    
    for (const pagePdf of pdfPages) {
      const pdf = await PDFDocument.load(pagePdf);
      const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      pages.forEach((page) => mergedPdf.addPage(page));
    }
    
    // Save the merged PDF
    const pdfBytes = await mergedPdf.save();
    fs.writeFileSync(pdfPath, pdfBytes);
    
    await browser.close();
    
    console.log('✅ PDF generated successfully!');
    console.log(`📄 PDF location: ${pdfPath}`);
    console.log(`📄 Pages: ${pdfPages.length}`);
    console.log('\n✅ Generated directly from individual HTML pages!');
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    console.log('\nNote: If puppeteer is not installed, run: npm install puppeteer');
    console.log('Note: If pdf-lib is not installed, run: npm install pdf-lib');
  }
}

generatePDFFromIndividualPages();
