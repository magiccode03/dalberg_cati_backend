# Database Seeding Script for ConvergentView Portal (PowerShell)
# This script helps you seed the MySQL database with initial data

param(
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Database Seeding Script for ConvergentView Portal

Usage:
  .\scripts\seed-database.ps1                    # Run full seeding process
  .\scripts\seed-database.ps1 -Help             # Show this help

Environment Variables:
  MYSQL_HOST        - MySQL host (default: localhost)
  MYSQL_PORT        - MySQL port (default: 3306)
  MYSQL_USER        - MySQL username (default: root)
  MYSQL_PASSWORD    - MySQL password
  MYSQL_DATABASE    - Database name (default: convergentview_portal)

Examples:
  .\scripts\seed-database.ps1
  $env:MYSQL_PASSWORD="mypassword"; .\scripts\seed-database.ps1
"@
    exit 0
}

# Set default values
$MYSQL_HOST = if ($env:MYSQL_HOST) { $env:MYSQL_HOST } else { "localhost" }
$MYSQL_PORT = if ($env:MYSQL_PORT) { $env:MYSQL_PORT } else { "3306" }
$MYSQL_USER = if ($env:MYSQL_USER) { $env:MYSQL_USER } else { "root" }
$MYSQL_DATABASE = if ($env:MYSQL_DATABASE) { $env:MYSQL_DATABASE } else { "convergentview_portal" }

Write-Host "🚀 ConvergentView Portal Database Seeding" -ForegroundColor Blue
Write-Host "========================================" -ForegroundColor Blue
Write-Host ""

# Check if MySQL is available
try {
    $null = Get-Command mysql -ErrorAction Stop
    Write-Host "✅ MySQL client found" -ForegroundColor Green
} catch {
    Write-Host "❌ MySQL client not found. Please install MySQL client." -ForegroundColor Red
    exit 1
}

# Check if Node.js is available (for the advanced seeding script)
try {
    $null = Get-Command node -ErrorAction Stop
    Write-Host "✅ Node.js found - using advanced seeding script" -ForegroundColor Green
    Write-Host "📄 Running: node scripts/seed-database.js" -ForegroundColor Yellow
    Write-Host ""
    node scripts/seed-database.js
    exit $LASTEXITCODE
} catch {
    Write-Host "⚠️  Node.js not found - using basic MySQL seeding" -ForegroundColor Yellow
    Write-Host ""
}

# Prompt for MySQL password if not set
if (-not $env:MYSQL_PASSWORD) {
    Write-Host "🔐 Enter MySQL password for user '$MYSQL_USER':" -ForegroundColor Blue
    $securePassword = Read-Host -AsSecureString
    $MYSQL_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword))
} else {
    $MYSQL_PASSWORD = $env:MYSQL_PASSWORD
}

# Check if database exists
Write-Host "🔍 Checking if database exists..." -ForegroundColor Blue
try {
    $result = mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "USE $MYSQL_DATABASE;" 2>$null
    Write-Host "✅ Database '$MYSQL_DATABASE' exists" -ForegroundColor Green
} catch {
    Write-Host "❌ Database '$MYSQL_DATABASE' does not exist" -ForegroundColor Red
    Write-Host "💡 Please create the database first:" -ForegroundColor Yellow
    Write-Host "   mysql -u $MYSQL_USER -p -e `"CREATE DATABASE $MYSQL_DATABASE;`""
    exit 1
}

# Check if tables exist
Write-Host "🔍 Checking if tables exist..." -ForegroundColor Blue
try {
    $tableCount = mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='$MYSQL_DATABASE' AND table_name IN ('roles', 'features', 'pages', 'api_endpoints', 'users');" -s -N 2>$null
    
    if ([int]$tableCount -lt 5) {
        Write-Host "❌ Required tables do not exist" -ForegroundColor Red
        Write-Host "💡 Please run the table creation script first:" -ForegroundColor Yellow
        Write-Host "   mysql -u $MYSQL_USER -p $MYSQL_DATABASE < database/init/01_create_tables.sql"
        exit 1
    }
    
    Write-Host "✅ Required tables exist" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to check tables" -ForegroundColor Red
    exit 1
}

# Check if seed data already exists
Write-Host "🔍 Checking for existing seed data..." -ForegroundColor Blue
try {
    $rolesCount = mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM roles;" -s -N 2>$null
    
    if ([int]$rolesCount -gt 0) {
        Write-Host "⚠️  Seed data already exists in the database" -ForegroundColor Yellow
        Write-Host "   Found $rolesCount roles in the database" -ForegroundColor Yellow
        Write-Host "   Do you want to continue and potentially add duplicate data? (y/N):" -ForegroundColor Blue
        $answer = Read-Host
        if ($answer -notmatch '^[Yy]') {
            Write-Host "❌ Seeding cancelled by user" -ForegroundColor Red
            exit 0
        }
    }
} catch {
    Write-Host "⚠️  Could not check existing seed data, continuing..." -ForegroundColor Yellow
}

# Run seed files
Write-Host "📄 Executing seed data files..." -ForegroundColor Blue

Write-Host "   📄 Running: 02_seed_data.sql" -ForegroundColor Yellow
try {
    mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" < database/init/02_seed_data.sql
    Write-Host "   ✅ 02_seed_data.sql completed successfully" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Failed to execute 02_seed_data.sql" -ForegroundColor Red
    exit 1
}

Write-Host "   📄 Running: 03_create_super_admin.sql" -ForegroundColor Yellow
try {
    mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" < database/init/03_create_super_admin.sql
    Write-Host "   ✅ 03_create_super_admin.sql completed successfully" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Failed to execute 03_create_super_admin.sql" -ForegroundColor Red
    exit 1
}

# Verify seeding
Write-Host "🔍 Verifying seed data..." -ForegroundColor Blue
try {
    $rolesCount = mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM roles;" -s -N 2>$null
    $featuresCount = mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM features;" -s -N 2>$null
    $pagesCount = mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM pages;" -s -N 2>$null
    $apiCount = mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM api_endpoints;" -s -N 2>$null
    $usersCount = mysql -h"$MYSQL_HOST" -P"$MYSQL_PORT" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -D"$MYSQL_DATABASE" -e "SELECT COUNT(*) FROM users;" -s -N 2>$null
    
    Write-Host "📊 Final database state:" -ForegroundColor Blue
    Write-Host "   - Roles: $rolesCount"
    Write-Host "   - Features: $featuresCount"
    Write-Host "   - Pages: $pagesCount"
    Write-Host "   - API Endpoints: $apiCount"
    Write-Host "   - Users: $usersCount"
} catch {
    Write-Host "⚠️  Could not verify seed data" -ForegroundColor Yellow
}

# Show Super Admin credentials
Write-Host "👤 Super Admin credentials:" -ForegroundColor Blue
Write-Host "   Email: superadmin@convergentview.com" -ForegroundColor Yellow
Write-Host "   Password: SuperAdmin123!" -ForegroundColor Yellow
Write-Host "   ⚠️  Please change this password immediately after first login!" -ForegroundColor Red

Write-Host ""
Write-Host "✅ Database seeding completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "🎯 Next steps:" -ForegroundColor Blue
Write-Host "   1. Start your application server"
Write-Host "   2. Login with Super Admin credentials"
Write-Host "   3. Change the default password"
Write-Host "   4. Create additional users as needed"
Write-Host ""
Write-Host "🚀 Happy coding!" -ForegroundColor Blue
