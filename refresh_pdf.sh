#!/bin/bash

# Script to refresh/regenerate the PDF report

echo "🔄 Refreshing PDF report..."
echo ""

# Regenerate HTML pages (preserves manual edits)
echo "📄 Processing HTML pages..."
node generate_report_pages.js

echo ""
echo "📑 Generating PDF (will regenerate combined.html from latest HTML files)..."
node generate_pdf.js

echo ""
echo "✅ PDF refreshed successfully!"
echo "📁 Location: report_pdf/west_bengal_survey_report.pdf"
echo ""
echo "💡 Any manual edits to HTML files are now included in the PDF!"

