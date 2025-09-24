#!/usr/bin/env node

/**
 * =============================================================================
 * Role Seeding Script for ConvergentView Portal
 * =============================================================================
 * This script seeds the database with predefined roles
 * =============================================================================
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuration
const config = {
  host: process.env.MYSQL_HOST || 'localhost',
  port: process.env.MYSQL_PORT || 3306,
  database: process.env.MYSQL_DATABASE || 'convergentview_portal',
  user: process.env.MYSQL_USERNAME || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: false } : false
};

// Colors for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testConnection() {
  try {
    const connection = await mysql.createConnection(config);
    await connection.ping();
    await connection.end();
    log('✓ MySQL connection successful', 'green');
    return true;
  } catch (error) {
    log('✗ MySQL connection failed: ' + error.message, 'red');
    log('', 'yellow');
    log('Please ensure:', 'yellow');
    log('1. MySQL server is running', 'yellow');
    log('2. Database exists and is accessible', 'yellow');
    log('3. User has proper permissions', 'yellow');
    log('4. Environment variables are set correctly', 'yellow');
    return false;
  }
}

async function executeSeedScript() {
  try {
    // Get the seed file path
    const scriptDir = __dirname;
    const projectRoot = path.dirname(scriptDir);
    const seedFile = path.join(projectRoot, 'database', 'init', '04_seed_roles.sql');

    // Check if seed file exists
    if (!fs.existsSync(seedFile)) {
      log('✗ Seed file not found: ' + seedFile, 'red');
      return false;
    }

    log('✓ Seed file found: ' + seedFile, 'green');

    // Read the SQL file
    const sqlContent = fs.readFileSync(seedFile, 'utf8');

    // Create connection
    const connection = await mysql.createConnection(config);

    // Split SQL into individual statements
    // Remove comments and split by semicolon, but handle multi-line statements
    const cleanSql = sqlContent
      .split('\n')
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('--'))
      .join('\n');
    
    const statements = cleanSql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && stmt.length > 0);

    log('', 'yellow');
    log('Executing role seeding script...', 'yellow');

    let executedCount = 0;
    log(`Found ${statements.length} SQL statements to execute`, 'white');
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await connection.execute(statement);
          executedCount++;
          log(`✓ Executed: ${statement.substring(0, 50)}...`, 'green');
        } catch (error) {
          log('Warning: Statement failed: ' + error.message, 'yellow');
          log('Statement: ' + statement.substring(0, 100) + '...', 'yellow');
        }
      }
    }

    await connection.end();

    log('✓ Role seeding completed successfully!', 'green');
    log('  Commands executed: ' + executedCount, 'white');
    return true;

  } catch (error) {
    log('✗ Role seeding failed: ' + error.message, 'red');
    return false;
  }
}

async function verifyRoles() {
  try {
    const connection = await mysql.createConnection(config);

    const verifyQuery = `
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
    `;

    log('', 'yellow');
    log('Verifying roles...', 'yellow');

    const [rows] = await connection.execute(verifyQuery);

    log('', 'cyan');
    log('Created Roles:', 'cyan');
    log('==============', 'cyan');

    rows.forEach(row => {
      const status = row.is_active ? 'Active' : 'Inactive';
      let levelText;
      
      switch (row.level) {
        case 3:
          levelText = 'Level 3 (High)';
          break;
        case 2:
          levelText = 'Level 2 (Medium)';
          break;
        case 1:
          levelText = 'Level 1 (Basic)';
          break;
        default:
          levelText = `Level ${row.level}`;
      }

      log(`ID: ${row.id} | ${row.display_name} (${row.name}) | ${levelText} | ${status}`, 'white');
    });

    await connection.end();

    log('', 'green');
    log('✓ Role verification completed!', 'green');
    return true;

  } catch (error) {
    log('✗ Role verification failed: ' + error.message, 'red');
    return false;
  }
}

async function main() {
  log('=============================================================================', 'cyan');
  log('ConvergentView Portal - Role Seeding Script', 'cyan');
  log('=============================================================================', 'cyan');
  log('');

  // Test connection
  if (!(await testConnection())) {
    process.exit(1);
  }

  // Execute seed script
  if (!(await executeSeedScript())) {
    process.exit(1);
  }

  // Verify roles
  await verifyRoles();

  log('');
  log('=============================================================================', 'cyan');
  log('Role seeding process completed!', 'cyan');
  log('=============================================================================', 'cyan');
  log('');
  log('Next steps:', 'yellow');
  log('1. Test the role endpoints: GET /api/roles', 'white');
  log('2. Create users with these roles using: POST /api/users', 'white');
  log('3. Assign role permissions using the role management system', 'white');
  log('');
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  log('Unhandled Rejection at: ' + promise + ' reason: ' + reason, 'red');
  process.exit(1);
});

// Run the main function
main().catch(error => {
  log('Script failed: ' + error.message, 'red');
  process.exit(1);
});
