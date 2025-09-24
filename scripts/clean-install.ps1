# Clean Install Script for ConvergentView Portal (PowerShell)
# This script removes deprecated packages and installs updated dependencies

param(
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Clean Install Script for ConvergentView Portal

Usage:
  .\scripts\clean-install.ps1                    # Run clean install
  .\scripts\clean-install.ps1 -Help             # Show this help

This script will:
  1. Remove package-lock.json
  2. Remove node_modules directory
  3. Clear npm cache
  4. Install updated dependencies
  5. Check for security vulnerabilities

Examples:
  .\scripts\clean-install.ps1
"@
    exit 0
}

Write-Host "🧹 Cleaning and Updating Dependencies" -ForegroundColor Blue
Write-Host "====================================" -ForegroundColor Blue
Write-Host ""

# Check if package-lock.json exists
if (Test-Path "package-lock.json") {
    Write-Host "📦 Removing package-lock.json..." -ForegroundColor Yellow
    Remove-Item "package-lock.json" -Force
}

# Check if node_modules exists
if (Test-Path "node_modules") {
    Write-Host "📦 Removing node_modules..." -ForegroundColor Yellow
    Remove-Item "node_modules" -Recurse -Force
}

# Clear npm cache
Write-Host "🧹 Clearing npm cache..." -ForegroundColor Yellow
try {
    npm cache clean --force
    Write-Host "✅ npm cache cleared" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Could not clear npm cache" -ForegroundColor Yellow
}

Write-Host "✅ Cleanup completed" -ForegroundColor Green
Write-Host ""

# Install dependencies
Write-Host "📦 Installing updated dependencies..." -ForegroundColor Blue
try {
    npm install
    Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check for remaining deprecated packages
Write-Host "🔍 Checking for remaining deprecated packages..." -ForegroundColor Blue
try {
    npm audit --audit-level moderate
} catch {
    Write-Host "⚠️  Could not run npm audit" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Clean install completed!" -ForegroundColor Green
Write-Host "💡 Next steps:" -ForegroundColor Blue
Write-Host "   1. Test the application: npm run dev"
Write-Host "   2. Run database seeding: node scripts/seed-database.js"
Write-Host "   3. Start developing!"
