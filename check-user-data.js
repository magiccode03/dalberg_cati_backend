const mysql = require('mysql2/promise');

async function checkUserData() {
  console.log('🔍 Checking User Data in Database...\n');

  let connection;
  try {
    // Create connection using environment variables
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      port: process.env.MYSQL_PORT || 3306,
      user: process.env.MYSQL_USERNAME || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'convergentview_portal'
    });

    console.log('✅ Connected to database');

    // Check user data for USER001
    const [users] = await connection.execute(`
      SELECT 
        u.id,
        u.unique_id,
        u.email,
        u.first_name,
        u.last_name,
        u.mobile,
        u.agency,
        u.is_active,
        r.name as role_name,
        r.display_name as role_display_name
      FROM user u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.unique_id = 'USER001'
    `);

    console.log('👤 User Data in Database:');
    if (users.length > 0) {
      const user = users[0];
      console.log(JSON.stringify(user, null, 2));
      
      console.log('\n📊 Field Analysis:');
      console.log('   - Mobile field exists:', user.mobile !== null && user.mobile !== undefined);
      console.log('   - Mobile value:', user.mobile);
      console.log('   - Agency field exists:', user.agency !== null && user.agency !== undefined);
      console.log('   - Agency value:', user.agency);
      console.log('   - Role name:', user.role_name);
    } else {
      console.log('❌ No user found with unique_id: USER001');
    }

    // Check all users to see if any have mobile/agency data
    console.log('\n📋 All Users with Mobile/Agency Data:');
    const [allUsers] = await connection.execute(`
      SELECT 
        u.id,
        u.unique_id,
        u.email,
        u.mobile,
        u.agency,
        r.name as role_name
      FROM user u
      LEFT JOIN roles r ON u.role_id = r.id
      ORDER BY u.id
    `);

    allUsers.forEach(user => {
      console.log(`   ID: ${user.id}, UniqueID: ${user.unique_id}, Mobile: ${user.mobile}, Agency: ${user.agency}, Role: ${user.role_name}`);
    });

  } catch (error) {
    console.error('❌ Database Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkUserData();
