# PowerShell Migration Script: Rename users table to user and add mobile/agency columns
# 
# This script:
# 1. Renames the 'users' table to 'user'
# 2. Adds 'mobile' column for phone numbers
# 3. Adds 'agency' column (required for specific roles)

param(
    [string]$Host = "localhost",
    [int]$Port = 3306,
    [string]$User = "root",
    [string]$Password = "",
    [string]$Database = "convergentview_portal"
)

Write-Host "🚀 Starting user table migration..." -ForegroundColor Green
Write-Host "📋 Steps:" -ForegroundColor Yellow
Write-Host "   1. Rename users table to user" -ForegroundColor White
Write-Host "   2. Add mobile column" -ForegroundColor White
Write-Host "   3. Add agency column" -ForegroundColor White
Write-Host "   4. Create indexes" -ForegroundColor White

try {
    # Load MySQL module if available
    try {
        Import-Module MySql -ErrorAction Stop
        Write-Host "✅ MySQL PowerShell module loaded" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  MySQL PowerShell module not found. Using alternative method..." -ForegroundColor Yellow
    }

    # Read migration SQL file
    $migrationPath = Join-Path $PSScriptRoot "..\database\migrations\05_rename_users_table_and_add_columns.sql"
    
    if (-not (Test-Path $migrationPath)) {
        throw "Migration file not found at: $migrationPath"
    }
    
    $migrationSQL = Get-Content $migrationPath -Raw
    Write-Host "📄 Migration SQL file loaded successfully" -ForegroundColor Green

    # Execute migration using mysql command line
    Write-Host "🔌 Connecting to database and executing migration..." -ForegroundColor Yellow
    
    $env:MYSQL_PWD = $Password
    
    # Split SQL into individual statements and execute them
    $statements = $migrationSQL -split ";" | Where-Object { $_.Trim() -ne "" -and $_.Trim() -notmatch "^--" }
    
    foreach ($statement in $statements) {
        if ($statement.Trim()) {
            Write-Host "Executing: $($statement.Trim().Substring(0, [Math]::Min(50, $statement.Trim().Length)))..." -ForegroundColor Cyan
            
            $result = mysql -h $Host -P $Port -u $User -D $Database -e $statement.Trim()
            
            if ($LASTEXITCODE -ne 0) {
                throw "Failed to execute SQL statement: $($statement.Trim())"
            }
        }
    }
    
    Write-Host "✅ Migration executed successfully" -ForegroundColor Green
    
    # Verification
    Write-Host "🔍 Verifying migration..." -ForegroundColor Yellow
    
    # Check if table exists with new name
    $tableCheck = mysql -h $Host -P $Port -u $User -D $Database -e "SHOW TABLES LIKE 'user';"
    if ($tableCheck -match "user") {
        Write-Host "✅ Table renamed successfully: users → user" -ForegroundColor Green
    } else {
        Write-Host "❌ Table rename failed" -ForegroundColor Red
        exit 1
    }
    
    # Check new columns
    $columnCheck = mysql -h $Host -P $Port -u $User -D $Database -e "SHOW COLUMNS FROM user WHERE Field IN ('mobile', 'agency');"
    if ($columnCheck -match "mobile" -and $columnCheck -match "agency") {
        Write-Host "✅ New columns added successfully: mobile, agency" -ForegroundColor Green
    } else {
        Write-Host "❌ Column addition failed" -ForegroundColor Red
        Write-Host "Found columns: $columnCheck" -ForegroundColor Yellow
        exit 1
    }
    
    # Show final table structure
    Write-Host "📊 Final table structure:" -ForegroundColor Yellow
    $finalStructure = mysql -h $Host -P $Port -u $User -D $Database -e "SHOW COLUMNS FROM user;"
    Write-Host $finalStructure -ForegroundColor White
    
    Write-Host "🎉 Migration completed successfully!" -ForegroundColor Green
    Write-Host "📝 Next steps:" -ForegroundColor Yellow
    Write-Host "   1. Update TypeScript interfaces ✅" -ForegroundColor White
    Write-Host "   2. Update database queries in repositories ✅" -ForegroundColor White
    Write-Host "   3. Update validation schemas ✅" -ForegroundColor White
    Write-Host "   4. Test the application" -ForegroundColor White
    
} catch {
    Write-Host "❌ Migration failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Stack trace: $($_.ScriptStackTrace)" -ForegroundColor Red
    exit 1
} finally {
    # Clear password from environment
    Remove-Item Env:MYSQL_PWD -ErrorAction SilentlyContinue
    Write-Host "🔌 Database connection closed" -ForegroundColor Green
}
