#!/bin/bash

echo "🔄 Refreshing PDF..."
node generate-mekliganj-pdf.js
echo "✅ PDF Generated!"
echo "📖 Opening PDF..."
xdg-open mekliganj-ac-report.pdf
echo "🎉 Done!"
