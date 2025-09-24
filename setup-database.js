const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

// Database configuration - Using your actual database settings
const dbConfig = {
  host: '13.234.129.143',        // Your MySQL host IP
  port: 3306,                    // Your MySQL port
  user: 'admin',                 // Your MySQL username
  password: '123456',            // Your MySQL password
  database: 'convergentview_portal',
  multipleStatements: true
};

console.log('🔧 Database Configuration:');
console.log(`   Host: ${dbConfig.host}`);
console.log(`   Port: ${dbConfig.port}`);
console.log(`   User: ${dbConfig.user}`);
console.log(`   Password: ${dbConfig.password ? '***' : '(empty)'}`);
console.log('');

const databaseName = 'convergentview_portal';

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🔌 Connecting to MySQL server...');
    
    // Connect to MySQL server with database
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL server');
    console.log(`✅ Using database '${dbConfig.database}'`);
    
    // Read and execute table creation script
    console.log('📋 Creating tables...');
    const createTablesSQL = fs.readFileSync(
      path.join(__dirname, 'database', 'init', '01_create_tables.sql'), 
      'utf8'
    );
    
    // Split SQL into individual statements and execute them one by one
    const statements = createTablesSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }
    console.log('✅ Tables created successfully');
    
    // Read and execute seed data script
    console.log('🌱 Seeding initial data...');
    const seedDataSQL = fs.readFileSync(
      path.join(__dirname, 'database', 'init', '02_seed_data.sql'), 
      'utf8'
    );
    
    // Split SQL into individual statements and execute them one by one
    const seedStatements = seedDataSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    for (const statement of seedStatements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }
    console.log('✅ Initial data seeded successfully');
    
    // Read and execute super admin creation script
    console.log('👑 Creating Super Admin user...');
    const superAdminSQL = fs.readFileSync(
      path.join(__dirname, 'database', 'init', '03_create_super_admin.sql'), 
      'utf8'
    );
    
    // Split SQL into individual statements and execute them one by one
    const adminStatements = superAdminSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    for (const statement of adminStatements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }
    console.log('✅ Super Admin user created successfully');
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Super Admin Credentials:');
    console.log('   Unique ID: SUPER001');
    console.log('   Password: SuperAdmin123!');
    console.log('   Email: superadmin@convergentview.com');
    console.log('\n⚠️  Please change the Super Admin password after first login!');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Make sure MySQL server is running');
    console.error('2. Check your database credentials in this script');
    console.error('3. Ensure you have permission to create databases');
    console.error('4. Update the dbConfig object with your MySQL connection details');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the setup
setupDatabase();
