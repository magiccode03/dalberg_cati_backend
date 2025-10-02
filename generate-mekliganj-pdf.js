const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const puppeteer = require('puppeteer');

async function generateMekliganjPDF() {
  try {
    console.log("🚀 Generating Mekliganj AC Report PDF...");
    
    // Template render
    const templatePath = path.join(__dirname, 'src/templates/mekliganj-ac-report.ejs');
    if (!fs.existsSync(templatePath)) {
      throw new Error("Template not found at " + templatePath);
    }

    let html = await ejs.renderFile(templatePath, {});
    console.log("✅ Template rendered, HTML length:", html.length);

    // Puppeteer launch
    console.log("🌐 Launching browser...");
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox', 
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--disable-gpu'
      ]
    });
    console.log("✅ Browser launched");

    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 800 });
    
    // Set up local file serving for logo
    await page.evaluateOnNewDocument(() => {
      const originalCreateElement = document.createElement;
      document.createElement = function(tagName) {
        const element = originalCreateElement.call(this, tagName);
        if (tagName.toLowerCase() === 'img') {
          element.addEventListener('error', function() {
            console.log('Image load error, using fallback');
          });
        }
        return element;
      };
    });
    
    console.log("📄 Setting content...");
    
    // Convert logo to base64 and inject into HTML
    const logoPath = path.join(__dirname, 'logo.png');
    if (fs.existsSync(logoPath)) {
      const logoBuffer = fs.readFileSync(logoPath);
      const logoBase64 = logoBuffer.toString('base64');
      const logoDataUrl = `data:image/png;base64,${logoBase64}`;
      
      // Replace logo path in HTML
      html = html.replace('./logo.png', logoDataUrl);
      console.log("✅ Logo converted to base64 and injected");
    } else {
      console.log("⚠️ Logo file not found, using fallback");
    }

    // Convert frontpage to base64 and inject into HTML
    const frontpagePath = path.join(__dirname, 'src/templates/frontpage.jpeg');
    if (fs.existsSync(frontpagePath)) {
      const frontpageBuffer = fs.readFileSync(frontpagePath);
      const frontpageBase64 = frontpageBuffer.toString('base64');
      const frontpageDataUrl = `data:image/jpeg;base64,${frontpageBase64}`;
      
      // Replace frontpage path in HTML
      html = html.replace('./frontpage.jpeg', frontpageDataUrl);
      console.log("✅ Frontpage converted to base64 and injected");
    } else {
      console.log("⚠️ Frontpage file not found, using fallback");
    }

    // Convert thankyou.png to base64 and inject into HTML
    const thankyouPath = path.join(__dirname, 'src/templates/thankyou.png');
    if (fs.existsSync(thankyouPath)) {
      const thankyouBuffer = fs.readFileSync(thankyouPath);
      const thankyouBase64 = thankyouBuffer.toString('base64');
      const thankyouDataUrl = `data:image/png;base64,${thankyouBase64}`;
      
      // Replace thankyou path in HTML
      html = html.replace('./thankyou.png', thankyouDataUrl);
      console.log("✅ Thankyou image converted to base64 and injected");
    } else {
      console.log("⚠️ Thankyou image file not found, using fallback");
    }
    
    await page.setContent(html, { 
      waitUntil: 'networkidle0',
      timeout: 30000 
    });
    console.log("✅ HTML set on page");
    
    // Wait for ECharts to load and charts to render
    console.log("📊 Waiting for ECharts to load...");
    await page.waitForFunction(() => {
      return typeof echarts !== 'undefined';
    }, { timeout: 10000 });
    console.log("✅ ECharts loaded");
    
    // Wait for charts to render
    console.log("📊 Waiting for charts to render...");
    await page.waitForFunction(() => {
      return window.reportReadyPromise !== null;
    }, { timeout: 15000 });
    console.log("✅ Charts rendered");

    const pdfPath = path.join(__dirname, 'mekliganj-ac-report.pdf');
    console.log("📄 Generating PDF at:", pdfPath);
    
    await page.pdf({
      path: pdfPath,
      width: '339mm',
      height: '191.6mm',
      printBackground: true,
      margin: {
        top: '0',
        right: '0',
        bottom: '0',
        left: '0'
      },
      displayHeaderFooter: false,
      preferCSSPageSize: true,
      landscape: true
    });

    console.log("🎉 PDF generated at:", pdfPath);
    
    // Check if file exists
    if (fs.existsSync(pdfPath)) {
      const stats = fs.statSync(pdfPath);
      console.log("✅ File exists, size:", stats.size, "bytes");
      console.log("📊 Estimated pages:", Math.ceil(stats.size / 50000));
      console.log(`📁 PDF Location: ${pdfPath}`);
    } else {
      console.log("❌ File not found after generation");
    }
    
    await browser.close();
    console.log("🎯 Mekliganj AC Report PDF generation completed successfully!");
    
    return pdfPath;
    
  } catch (error) {
    console.error("❌ Error generating Mekliganj AC Report PDF:", error);
    throw error;
  }
}

// Run the function
generateMekliganjPDF()
  .then((pdfPath) => {
    console.log(`\n🎉 Success! PDF generated at: ${pdfPath}`);
    console.log(`\n📖 To view the PDF:`);
    console.log(`   - Open: ${pdfPath}`);
    console.log(`   - Or use: xdg-open ${pdfPath}`);
  })
  .catch((error) => {
    console.error("❌ Failed to generate PDF:", error);
    process.exit(1);
  });
