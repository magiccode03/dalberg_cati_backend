# =============================================================================
# Role Seeding Script for ConvergentView Portal
# =============================================================================
# This script seeds the database with predefined roles
# =============================================================================

param(
    [string]$Host = "localhost",
    [string]$Port = "3306",
    [string]$Database = "convergentview_portal",
    [string]$Username = "root",
    [string]$Password = ""
)

Write-Host "=============================================================================" -ForegroundColor Cyan
Write-Host "ConvergentView Portal - Role Seeding Script" -ForegroundColor Cyan
Write-Host "=============================================================================" -ForegroundColor Cyan
Write-Host ""

# Check if MySQL is available
Write-Host "Checking MySQL connection..." -ForegroundColor Yellow
try {
    $connectionString = "Server=$Host;Port=$Port;Database=$Database;Uid=$Username;Pwd=$Password;"
    $connection = New-Object MySql.Data.MySqlClient.MySqlConnection($connectionString)
    $connection.Open()
    $connection.Close()
    Write-Host "✓ MySQL connection successful" -ForegroundColor Green
} catch {
    Write-Host "✗ MySQL connection failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please ensure:" -ForegroundColor Yellow
    Write-Host "1. MySQL server is running" -ForegroundColor Yellow
    Write-Host "2. Database '$Database' exists" -ForegroundColor Yellow
    Write-Host "3. User '$Username' has proper permissions" -ForegroundColor Yellow
    Write-Host "4. MySQL .NET connector is installed" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To install MySQL .NET connector:" -ForegroundColor Yellow
    Write-Host "Install-Package MySql.Data" -ForegroundColor Gray
    exit 1
}

# Get the script directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptDir
$seedFile = Join-Path $projectRoot "database\init\04_seed_roles.sql"

# Check if seed file exists
if (-not (Test-Path $seedFile)) {
    Write-Host "✗ Seed file not found: $seedFile" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Seed file found: $seedFile" -ForegroundColor Green

# Read and execute the SQL file
Write-Host ""
Write-Host "Executing role seeding script..." -ForegroundColor Yellow

try {
    $connection = New-Object MySql.Data.MySqlClient.MySqlConnection($connectionString)
    $connection.Open()
    
    $sqlContent = Get-Content $seedFile -Raw
    $commands = $sqlContent -split ';' | Where-Object { $_.Trim() -ne '' }
    
    $commandCount = 0
    foreach ($command in $commands) {
        $trimmedCommand = $command.Trim()
        if ($trimmedCommand -ne '' -and -not $trimmedCommand.StartsWith('--')) {
            try {
                $cmd = New-Object MySql.Data.MySqlClient.MySqlCommand($trimmedCommand, $connection)
                $cmd.ExecuteNonQuery() | Out-Null
                $commandCount++
            } catch {
                Write-Host "Warning: Command failed: $($_.Exception.Message)" -ForegroundColor Yellow
            }
        }
    }
    
    $connection.Close()
    
    Write-Host "✓ Role seeding completed successfully!" -ForegroundColor Green
    Write-Host "  Commands executed: $commandCount" -ForegroundColor Gray
    
} catch {
    Write-Host "✗ Role seeding failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Verify the roles were created
Write-Host ""
Write-Host "Verifying roles..." -ForegroundColor Yellow

try {
    $connection = New-Object MySql.Data.MySqlClient.MySqlConnection($connectionString)
    $connection.Open()
    
    $verifyQuery = @"
SELECT 
    id,
    name,
    display_name,
    description,
    level,
    is_active,
    created_at
FROM roles 
ORDER BY level DESC, name ASC
"@
    
    $cmd = New-Object MySql.Data.MySqlClient.MySqlCommand($verifyQuery, $connection)
    $reader = $cmd.ExecuteReader()
    
    Write-Host ""
    Write-Host "Created Roles:" -ForegroundColor Cyan
    Write-Host "==============" -ForegroundColor Cyan
    
    while ($reader.Read()) {
        $id = $reader["id"]
        $name = $reader["name"]
        $displayName = $reader["display_name"]
        $level = $reader["level"]
        $isActive = $reader["is_active"]
        
        $status = if ($isActive) { "Active" } else { "Inactive" }
        $levelText = switch ($level) {
            3 { "Level 3 (High)" }
            2 { "Level 2 (Medium)" }
            1 { "Level 1 (Basic)" }
            default { "Level $level" }
        }
        
        Write-Host "ID: $id | $displayName ($name) | $levelText | $status" -ForegroundColor White
    }
    
    $reader.Close()
    $connection.Close()
    
    Write-Host ""
    Write-Host "✓ Role verification completed!" -ForegroundColor Green
    
} catch {
    Write-Host "✗ Role verification failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=============================================================================" -ForegroundColor Cyan
Write-Host "Role seeding process completed!" -ForegroundColor Cyan
Write-Host "=============================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Test the role endpoints: GET /api/roles" -ForegroundColor Gray
Write-Host "2. Create users with these roles using: POST /api/users" -ForegroundColor Gray
Write-Host "3. Assign role permissions using the role management system" -ForegroundColor Gray
Write-Host ""
