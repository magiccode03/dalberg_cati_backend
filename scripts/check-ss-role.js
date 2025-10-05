#!/usr/bin/env node

/**
 * Script to check and verify SS role setup
 * This helps diagnose issues with Portal Admin creating SS users
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkSSRole() {
  let connection;
  
  try {
    // Create database connection
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USERNAME || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'convergentview_portal'
    });

    console.log('✓ Connected to database\n');

    // Check SS role
    console.log('='.repeat(60));
    console.log('CHECKING SS ROLE');
    console.log('='.repeat(60));
    
    const [ssRoles] = await connection.query(
      'SELECT id, name, display_name, level, is_active FROM roles WHERE name = ?',
      ['ss']
    );

    if (ssRoles.length === 0) {
      console.log('❌ SS role NOT FOUND in database');
      console.log('\nTo fix, run:');
      console.log('  mysql -u root -p convergentview_portal < database/init/05_add_ss_role.sql');
      console.log('\nOr manually insert:');
      console.log(`  INSERT INTO roles (name, display_name, description, level, is_active, created_at, updated_at)
  VALUES ('ss', 'Survey Specialist', 'Survey Specialist with data collection', 1, true, NOW(), NOW());`);
    } else {
      const ssRole = ssRoles[0];
      console.log('✓ SS role found:');
      console.log(`  ID: ${ssRole.id}`);
      console.log(`  Name: ${ssRole.name}`);
      console.log(`  Display Name: ${ssRole.display_name}`);
      console.log(`  Level: ${ssRole.level}`);
      console.log(`  Is Active: ${ssRole.is_active ? 'Yes' : 'No'}`);

      if (!ssRole.is_active) {
        console.log('\n❌ SS role is INACTIVE');
        console.log('\nTo fix, run:');
        console.log(`  UPDATE roles SET is_active = true WHERE name = 'ss';`);
      } else {
        console.log('\n✓ SS role is active and ready to use');
      }
    }

    // Check admin roles
    console.log('\n' + '='.repeat(60));
    console.log('CHECKING ADMIN ROLES');
    console.log('='.repeat(60));
    
    const [adminRoles] = await connection.query(
      'SELECT id, name, display_name, level, is_active FROM roles WHERE name IN (?, ?, ?)',
      ['super_admin', 'portal_admin', 'admin']
    );

    if (adminRoles.length === 0) {
      console.log('❌ No admin roles found');
    } else {
      console.log(`✓ Found ${adminRoles.length} admin role(s):\n`);
      adminRoles.forEach(role => {
        console.log(`  - ${role.name} (${role.display_name})`);
        console.log(`    ID: ${role.id}, Level: ${role.level}, Active: ${role.is_active ? 'Yes' : 'No'}`);
      });
    }

    // Check all roles
    console.log('\n' + '='.repeat(60));
    console.log('ALL ROLES IN DATABASE');
    console.log('='.repeat(60));
    
    const [allRoles] = await connection.query(
      'SELECT id, name, display_name, level, is_active FROM roles ORDER BY level DESC, name ASC'
    );

    console.log(`\nTotal roles: ${allRoles.length}\n`);
    allRoles.forEach(role => {
      const activeIcon = role.is_active ? '✓' : '✗';
      console.log(`  ${activeIcon} [ID: ${role.id}] ${role.name} - ${role.display_name} (Level ${role.level})`);
    });

    // Check portal admin users
    console.log('\n' + '='.repeat(60));
    console.log('USERS WITH ADMIN ROLES');
    console.log('='.repeat(60));
    
    const [adminUsers] = await connection.query(`
      SELECT u.id, u.unique_id, u.email, u.first_name, u.last_name, 
             r.name as role_name, r.display_name as role_display_name, r.level
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE r.name IN ('super_admin', 'portal_admin', 'admin')
      ORDER BY r.level DESC, u.id ASC
    `);

    if (adminUsers.length === 0) {
      console.log('❌ No admin users found');
    } else {
      console.log(`\n✓ Found ${adminUsers.length} admin user(s):\n`);
      adminUsers.forEach(user => {
        console.log(`  - ${user.unique_id} (${user.email})`);
        console.log(`    Name: ${user.first_name} ${user.last_name}`);
        console.log(`    Role: ${user.role_name} (${user.role_display_name}) - Level ${user.level}`);
        console.log('');
      });
    }

    // Summary
    console.log('='.repeat(60));
    console.log('SUMMARY');
    console.log('='.repeat(60));
    
    const hasSSRole = ssRoles.length > 0 && ssRoles[0].is_active;
    const hasAdminRoles = adminRoles.length > 0;
    const hasAdminUsers = adminUsers.length > 0;
    
    console.log(`SS Role: ${hasSSRole ? '✓ Ready' : '✗ Missing or Inactive'}`);
    console.log(`Admin Roles: ${hasAdminRoles ? '✓ Found' : '✗ Missing'}`);
    console.log(`Admin Users: ${hasAdminUsers ? '✓ Found' : '✗ Missing'}`);
    
    if (hasSSRole && hasAdminRoles && hasAdminUsers) {
      console.log('\n✓ Everything looks good! Portal Admin should be able to create SS users.');
    } else {
      console.log('\n❌ There are issues that need to be fixed. See messages above.');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the check
checkSSRole().catch(console.error);

