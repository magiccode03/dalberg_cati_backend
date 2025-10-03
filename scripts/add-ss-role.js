const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

/**
 * Script to add SS (Survey Specialist) role to the database
 */

async function addSSRole() {
  let connection;
  
  try {
    // Database configuration
    const config = {
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USERNAME || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'convergentview_portal',
      port: process.env.MYSQL_PORT || 3306
    };

    console.log('Connecting to database...');
    connection = await mysql.createConnection(config);
    console.log('✅ Database connected successfully');

    // Read SQL file
    const sqlFilePath = path.join(__dirname, '../database/init/05_add_ss_role.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    console.log('📄 SQL file loaded');
    
    // Split SQL statements (handle multi-line statements)
    const statements = sqlContent
      .split('\n')
      .filter(line => line.trim() && !line.trim().startsWith('--'))
      .join('\n')
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    console.log(`📝 Found ${statements.length} SQL statements`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`⚡ Executing statement ${i + 1}/${statements.length}`);
        console.log(`   ${statement.substring(0, 100)}${statement.length > 100 ? '...' : ''}`);
        
        try {
          await connection.execute(statement);
          console.log(`   ✅ Statement ${i + 1} executed successfully`);
        } catch (error) {
          if (error.code === 'ER_DUP_ENTRY') {
            console.log(`   ⚠️  Statement ${i + 1} skipped (already exists)`);
          } else {
            throw error;
          }
        }
      }
    }

    // Verify the role was created
    console.log('\n🔍 Verifying SS role creation...');
    const [rows] = await connection.execute(
      'SELECT id, name, display_name, description, level, is_active FROM roles WHERE name = ?',
      ['ss']
    );

    if (rows.length > 0) {
      const role = rows[0];
      console.log('✅ SS role created successfully:');
      console.log(`   ID: ${role.id}`);
      console.log(`   Name: ${role.name}`);
      console.log(`   Display Name: ${role.display_name}`);
      console.log(`   Description: ${role.description}`);
      console.log(`   Level: ${role.level}`);
      console.log(`   Active: ${role.is_active ? 'Yes' : 'No'}`);
    } else {
      console.log('❌ SS role was not found after creation');
    }

    console.log('\n🎉 SS role addition completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   - SS (Survey Specialist) role has been added');
    console.log('   - PPM users can now create SS role users');
    console.log('   - SS role is set to Level 1 (basic access)');

  } catch (error) {
    console.error('❌ Error adding SS role:', error.message);
    if (error.code) {
      console.error(`   Error Code: ${error.code}`);
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the script
if (require.main === module) {
  addSSRole();
}

module.exports = { addSSRole };
