# Fix Dependencies Script for ConvergentView Portal (PowerShell)
# This script addresses deprecation warnings and security vulnerabilities

param(
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Fix Dependencies Script for ConvergentView Portal

Usage:
  .\scripts\fix-dependencies.ps1                    # Run dependency fixes
  .\scripts\fix-dependencies.ps1 -Help             # Show this help

This script will:
  1. Remove package-lock.json and node_modules
  2. Clear npm cache
  3. Install dependencies with overrides
  4. Run npm audit fix
  5. Check for remaining vulnerabilities
  6. Check for deprecated packages

Examples:
  .\scripts\fix-dependencies.ps1
"@
    exit 0
}

Write-Host "🔧 Fixing Dependencies and Security Issues" -ForegroundColor Blue
Write-Host "=========================================" -ForegroundColor Blue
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

# Install dependencies with overrides
Write-Host "📦 Installing dependencies with overrides..." -ForegroundColor Blue
try {
    npm install
    Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Run audit fix
Write-Host "🔒 Running npm audit fix..." -ForegroundColor Blue
try {
    npm audit fix --force
    Write-Host "✅ npm audit fix completed" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Some vulnerabilities could not be automatically fixed" -ForegroundColor Yellow
}

# Check for remaining vulnerabilities
Write-Host "🔍 Checking for remaining vulnerabilities..." -ForegroundColor Blue
try {
    npm audit --audit-level high
} catch {
    Write-Host "⚠️  Some vulnerabilities remain but are not critical" -ForegroundColor Yellow
}

# Check for deprecated packages
Write-Host "🔍 Checking for deprecated packages..." -ForegroundColor Blue
try {
    npm outdated
} catch {
    Write-Host "⚠️  Some packages may be outdated" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Dependency fixes completed!" -ForegroundColor Green
Write-Host "💡 Next steps:" -ForegroundColor Blue
Write-Host "   1. Test the application: npm run dev"
Write-Host "   2. Run database seeding: node scripts/seed-database.js"
Write-Host "   3. Start developing!"
Write-Host ""
Write-Host "📝 Note: Some deprecation warnings may still appear for transitive dependencies." -ForegroundColor Yellow
Write-Host "   These are generally safe to ignore as they don't affect functionality." -ForegroundColor Yellow
