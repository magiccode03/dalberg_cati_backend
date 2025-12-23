/**
 * Script to check database and server timezones
 * Run: node scripts/check-timezones.js
 */

const mysql = require('mysql2/promise');
const { databaseConfig } = require('../dist/config/environment');

async function checkTimezones() {
  let connection;
  
  try {
    console.log('=== TIMEZONE CHECK ===\n');
    
    // Server timezone
    console.log('1. SERVER TIMEZONE:');
    console.log('   Node.js timezone:', Intl.DateTimeFormat().resolvedOptions().timeZone);
    console.log('   Server time (UTC):', new Date().toISOString());
    console.log('   Server time (local):', new Date().toString());
    console.log('   Server timestamp (ms):', Date.now());
    console.log('');
    
    // Database connection
    connection = await mysql.createConnection({
      host: databaseConfig.mysql.host,
      port: databaseConfig.mysql.port,
      user: databaseConfig.mysql.username,
      password: databaseConfig.mysql.password,
      database: databaseConfig.mysql.database,
      timezone: 'Z' // UTC
    });
    
    // Database timezone queries
    console.log('2. DATABASE TIMEZONE:');
    
    // Check MySQL system timezone
    const [systemTz] = await connection.query('SELECT @@system_time_zone as system_tz, @@session.time_zone as session_tz, @@global.time_zone as global_tz');
    console.log('   MySQL System Timezone:', systemTz[0].system_tz);
    console.log('   MySQL Session Timezone:', systemTz[0].session_tz);
    console.log('   MySQL Global Timezone:', systemTz[0].global_tz);
    console.log('');
    
    // Check current database time
    const [dbTime] = await connection.query('SELECT NOW() as db_now, UTC_TIMESTAMP() as db_utc, UNIX_TIMESTAMP() as db_unix');
    console.log('   Database NOW():', dbTime[0].db_now);
    console.log('   Database UTC_TIMESTAMP():', dbTime[0].db_utc);
    console.log('   Database UNIX_TIMESTAMP():', dbTime[0].db_unix);
    console.log('');
    
    // Test timestamp storage and retrieval
    console.log('3. TIMESTAMP STORAGE TEST:');
    const testTimestamp = new Date();
    console.log('   Node.js Date (UTC):', testTimestamp.toISOString());
    console.log('   Node.js Date (local):', testTimestamp.toString());
    
    // Insert test timestamp
    await connection.query(`
      CREATE TEMPORARY TABLE IF NOT EXISTS timezone_test (
        id INT AUTO_INCREMENT PRIMARY KEY,
        test_timestamp TIMESTAMP NULL,
        test_datetime DATETIME NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await connection.query(
      'INSERT INTO timezone_test (test_timestamp, test_datetime) VALUES (?, ?)',
      [testTimestamp, testTimestamp]
    );
    
    const [retrieved] = await connection.query('SELECT * FROM timezone_test ORDER BY id DESC LIMIT 1');
    const row = retrieved[0];
    console.log('   Stored TIMESTAMP:', row.test_timestamp);
    console.log('   Stored DATETIME:', row.test_datetime);
    console.log('   Stored created_at:', row.created_at);
    console.log('');
    
    // Check cron_job_schedules table
    console.log('4. CRON JOB SCHEDULES CHECK:');
    const [schedules] = await connection.query(`
      SELECT 
        cj.id,
        cj.name,
        cj.created_at as job_created_at,
        cjs.next_run_at,
        cjs.last_calculated_at,
        NOW() as current_db_time,
        UTC_TIMESTAMP() as current_db_utc
      FROM cv_fullstack_main.cron_jobs cj
      LEFT JOIN cv_fullstack_main.cron_job_schedules cjs ON cj.id = cjs.job_id
      WHERE cj.deleted_at IS NULL
      ORDER BY cj.created_at DESC
      LIMIT 3
    `);
    
    if (schedules.length > 0) {
      schedules.forEach((schedule, index) => {
        console.log(`   Job ${index + 1}: ${schedule.name}`);
        console.log(`     Job created_at: ${schedule.job_created_at}`);
        console.log(`     next_run_at: ${schedule.next_run_at || 'NULL'}`);
        console.log(`     last_calculated_at: ${schedule.last_calculated_at || 'NULL'}`);
        console.log(`     Current DB time: ${schedule.current_db_time}`);
        console.log(`     Current DB UTC: ${schedule.current_db_utc}`);
        console.log('');
      });
    } else {
      console.log('   No cron jobs found');
      console.log('');
    }
    
    // Time comparison
    console.log('5. TIME COMPARISON:');
    const serverTime = new Date();
    const [dbCurrentTime] = await connection.query('SELECT NOW() as db_now, UTC_TIMESTAMP() as db_utc');
    const dbTimeObj = new Date(dbCurrentTime[0].db_now);
    const dbUtcObj = new Date(dbCurrentTime[0].db_utc);
    
    console.log('   Server time:', serverTime.toISOString());
    console.log('   DB NOW():', dbTimeObj.toISOString());
    console.log('   DB UTC_TIMESTAMP():', dbUtcObj.toISOString());
    console.log('   Difference (ms):', Math.abs(serverTime.getTime() - dbTimeObj.getTime()));
    console.log('');
    
    console.log('=== SUMMARY ===');
    console.log('✓ Use UTC for all timestamps (backend and database)');
    console.log('✓ MySQL connection timezone is set to "Z" (UTC)');
    console.log('✓ Always use new Date() for backend timestamps');
    console.log('✓ Store Date objects directly - MySQL will handle conversion');
    
  } catch (error) {
    console.error('Error checking timezones:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkTimezones();

