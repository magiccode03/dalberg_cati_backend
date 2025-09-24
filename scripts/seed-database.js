#!/usr/bin/env node

/**
 * Database Seeding Script
 * 
 * This script runs the MySQL seed data files to initialize the database
 * with roles, features, pages, API endpoints, and initial Super Admin user.
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const {
  MYSQL_HOST,
  MYSQL_PORT,
  MYSQL_USER,
  MYSQL_PASSWORD,
  MYSQL_DATABASE
} = process.env;

/**
 * Create database connection
 */
async function createConnection() {
  try {
    const connection = await mysql.createConnection({
      host: MYSQL_HOST || 'localhost',
      port: MYSQL_PORT || 3306,
      user: MYSQL_USER || 'root',
      password: MYSQL_PASSWORD || '',
      database: MYSQL_DATABASE || 'convergentview_portal',
      multipleStatements: true
    });
    
    console.log('✅ Connected to MySQL database');
    return connection;
  } catch (error) {
    console.error('❌ Failed to connect to MySQL database:', error.message);
    process.exit(1);
  }
}

/**
 * Read and execute SQL file
 */
async function executeSqlFile(connection, filePath, description) {
  try {
    console.log(`📄 Executing ${description}...`);
    
    const sql = fs.readFileSync(filePath, 'utf8');
    const statements = sql.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }
    
    console.log(`✅ ${description} completed successfully`);
  } catch (error) {
    console.error(`❌ Failed to execute ${description}:`, error.message);
    throw error;
  }
}

/**
 * Check if tables exist
 */
async function checkTablesExist(connection) {
  try {
    const [tables] = await connection.execute(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = ? 
      AND table_name IN ('roles', 'features', 'pages', 'api_endpoints', 'users')
    `, [MYSQL_DATABASE || 'convergentview_portal']);
    
    return tables[0].count >= 5;
  } catch (error) {
    console.error('❌ Failed to check tables:', error.message);
    return false;
  }
}

/**
 * Check if seed data already exists
 */
async function checkSeedDataExists(connection) {
  try {
    const [roles] = await connection.execute('SELECT COUNT(*) as count FROM roles');
    const [features] = await connection.execute('SELECT COUNT(*) as count FROM features');
    const [pages] = await connection.execute('SELECT COUNT(*) as count FROM pages');
    const [apiEndpoints] = await connection.execute('SELECT COUNT(*) as count FROM api_endpoints');
    
    return {
      roles: roles[0].count > 0,
      features: features[0].count > 0,
      pages: pages[0].count > 0,
      apiEndpoints: apiEndpoints[0].count > 0
    };
  } catch (error) {
    console.error('❌ Failed to check seed data:', error.message);
    return { roles: false, features: false, pages: false, apiEndpoints: false };
  }
}

/**
 * Main seeding function
 */
async function seedDatabase() {
  const connection = await createConnection();
  
  try {
    console.log('🚀 Starting database seeding process...\n');
    
    // Check if tables exist
    const tablesExist = await checkTablesExist(connection);
    if (!tablesExist) {
      console.error('❌ Required tables do not exist. Please run the table creation script first.');
      console.log('   Run: mysql -u root -p < database/init/01_create_tables.sql');
      process.exit(1);
    }
    
    // Check if seed data already exists
    const seedData = await checkSeedDataExists(connection);
    const hasExistingData = Object.values(seedData).some(exists => exists);
    
    if (hasExistingData) {
      console.log('⚠️  Seed data already exists in the database.');
      console.log('   Existing data:');
      Object.entries(seedData).forEach(([table, exists]) => {
        console.log(`   - ${table}: ${exists ? '✅' : '❌'}`);
      });
      
      const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      const answer = await new Promise((resolve) => {
        readline.question('\nDo you want to continue and potentially add duplicate data? (y/N): ', resolve);
      });
      
      readline.close();
      
      if (answer.toLowerCase() !== 'y' && answer.toLowerCase() !== 'yes') {
        console.log('❌ Seeding cancelled by user');
        process.exit(0);
      }
    }
    
    // Execute seed files
    const seedFiles = [
      {
        path: path.join(__dirname, '../database/init/02_seed_data.sql'),
        description: 'Basic seed data (roles, features, pages, API endpoints)'
      },
      {
        path: path.join(__dirname, '../database/init/03_create_super_admin.sql'),
        description: 'Super Admin user creation'
      }
    ];
    
    for (const file of seedFiles) {
      if (fs.existsSync(file.path)) {
        await executeSqlFile(connection, file.path, file.description);
      } else {
        console.log(`⚠️  File not found: ${file.path}`);
      }
    }
    
    // Verify seeding
    console.log('\n🔍 Verifying seed data...');
    const finalSeedData = await checkSeedDataExists(connection);
    
    console.log('\n📊 Final database state:');
    Object.entries(finalSeedData).forEach(([table, exists]) => {
      console.log(`   - ${table}: ${exists ? '✅' : '❌'}`);
    });
    
    // Check for Super Admin user
    const [superAdmins] = await connection.execute(
      'SELECT id, email, first_name, last_name FROM users WHERE role_id = 1'
    );
    
    if (superAdmins.length > 0) {
      console.log('\n👤 Super Admin users created:');
      superAdmins.forEach(admin => {
        console.log(`   - ${admin.first_name} ${admin.last_name} (${admin.email})`);
      });
      console.log('\n🔐 Default Super Admin credentials:');
      console.log('   Email: superadmin@convergentview.com');
      console.log('   Password: SuperAdmin123!');
      console.log('   ⚠️  Please change this password immediately after first login!');
    }
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n🎯 Next steps:');
    console.log('   1. Start your application server');
    console.log('   2. Login with Super Admin credentials');
    console.log('   3. Change the default password');
    console.log('   4. Create additional users as needed');
    
  } catch (error) {
    console.error('\n❌ Database seeding failed:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
    console.log('\n📡 Database connection closed');
  }
}

/**
 * Generate password hash (for creating custom Super Admin)
 */
async function generatePasswordHash(password) {
  const bcrypt = require('bcryptjs');
  const saltRounds = 12;
  const hash = await bcrypt.hash(password, saltRounds);
  console.log(`\n🔐 Password hash for "${password}":`);
  console.log(hash);
  console.log('\n📝 Use this hash in the Super Admin creation SQL file');
}

// Handle command line arguments
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
Database Seeding Script

Usage:
  node scripts/seed-database.js              # Run full seeding process
  node scripts/seed-database.js --hash       # Generate password hash
  node scripts/seed-database.js --help       # Show this help

Examples:
  node scripts/seed-database.js
  node scripts/seed-database.js --hash "MySecurePassword123!"

Environment Variables:
  MYSQL_HOST        - MySQL host (default: localhost)
  MYSQL_PORT        - MySQL port (default: 3306)
  MYSQL_USER        - MySQL username (default: root)
  MYSQL_PASSWORD    - MySQL password
  MYSQL_DATABASE    - Database name (default: convergentview_portal)
  `);
  process.exit(0);
}

if (args.includes('--hash')) {
  const password = args[args.indexOf('--hash') + 1];
  if (!password) {
    console.error('❌ Please provide a password for hashing');
    console.log('Usage: node scripts/seed-database.js --hash "YourPassword"');
    process.exit(1);
  }
  generatePasswordHash(password);
} else {
  seedDatabase();
}
