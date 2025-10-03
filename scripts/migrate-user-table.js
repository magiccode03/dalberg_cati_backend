#!/usr/bin/env node

/**
 * Migration Script: Rename users table to user and add mobile/agency columns
 * 
 * This script:
 * 1. Renames the 'users' table to 'user'
 * 2. Adds 'mobile' column for phone numbers
 * 3. Adds 'agency' column (required for specific roles)
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'convergentview_portal',
  multipleStatements: true
};

async function runMigration() {
  let connection;
  
  try {
    console.log('🚀 Starting user table migration...');
    console.log('📋 Steps:');
    console.log('   1. Rename users table to user');
    console.log('   2. Add mobile column');
    console.log('   3. Add agency column');
    console.log('   4. Create indexes');
    
    // Connect to database
    console.log('\n🔌 Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database successfully');
    
    // Read migration SQL file
    const migrationPath = path.join(__dirname, '..', 'database', 'migrations', '05_rename_users_table_and_add_columns.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('\n📄 Executing migration SQL...');
    
    // Execute migration
    await connection.execute(migrationSQL);
    console.log('✅ Migration executed successfully');
    
    // Verify the changes
    console.log('\n🔍 Verifying migration...');
    
    // Check if table exists with new name
    const [tables] = await connection.execute(
      "SHOW TABLES LIKE 'user'"
    );
    
    if (tables.length > 0) {
      console.log('✅ Table renamed successfully: users → user');
    } else {
      console.log('❌ Table rename failed');
      return;
    }
    
    // Check new columns
    const [columns] = await connection.execute(
      "SHOW COLUMNS FROM user WHERE Field IN ('mobile', 'agency')"
    );
    
    if (columns.length === 2) {
      console.log('✅ New columns added successfully: mobile, agency');
    } else {
      console.log('❌ Column addition failed');
      console.log('Found columns:', columns.map(c => c.Field));
      return;
    }
    
    // Check indexes
    const [indexes] = await connection.execute(
      "SHOW INDEX FROM user WHERE Key_name IN ('idx_user_mobile', 'idx_user_agency')"
    );
    
    if (indexes.length >= 2) {
      console.log('✅ Indexes created successfully');
    } else {
      console.log('⚠️  Some indexes may not have been created');
    }
    
    // Show final table structure
    console.log('\n📊 Final table structure:');
    const [finalColumns] = await connection.execute("SHOW COLUMNS FROM user");
    console.table(finalColumns.map(col => ({
      Field: col.Field,
      Type: col.Type,
      Null: col.Null,
      Key: col.Key,
      Default: col.Default,
      Extra: col.Extra
    })));
    
    console.log('\n🎉 Migration completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('   1. Update TypeScript interfaces');
    console.log('   2. Update database queries in repositories');
    console.log('   3. Update validation schemas');
    console.log('   4. Test the application');
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed');
    }
  }
}

// Handle script execution
if (require.main === module) {
  runMigration().catch(console.error);
}

module.exports = { runMigration };
