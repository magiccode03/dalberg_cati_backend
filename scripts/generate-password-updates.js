const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

// Unique IDs and their corresponding passwords
const userData = [
  { unique_id: 'SUPER001', password: 'SecureTli921!' },
  { unique_id: 'USER001', password: 'PrimeConv884!' },
  { unique_id: 'USER002', password: 'ActiveTli732!' },
  { unique_id: 'USER003', password: 'CoreConv519!' },
  { unique_id: 'USER004', password: 'NexusTli462!' },
  { unique_id: 'USER005', password: 'SystemConv811!' },
  { unique_id: 'USER006', password: 'VectorTli335!' },
  { unique_id: 'USER007', password: 'MatrixConv902!' },
  { unique_id: 'USER008', password: 'MasterTli447!' },
  { unique_id: 'USER009', password: 'LogicConv771!' },
  { unique_id: 'ADMIN001', password: 'PrimeTli624!' },
  { unique_id: 'TELE001', password: 'SecureConv355!' },
  { unique_id: 'TELE002', password: 'CentralTli918!' },
  { unique_id: '101', password: 'DirectConv432!' },
  { unique_id: '102', password: 'LinearTli882!' },
  { unique_id: '103', password: 'StructConv215!' },
  { unique_id: '291', password: 'SignalTli603!' },
  { unique_id: '111', password: 'ProcessConv441!' },
  { unique_id: '104', password: 'AccessTli793!' },
  { unique_id: 'TELE003', password: 'ProConv268!' },
  { unique_id: '105', password: 'GlobalTli552!' },
  { unique_id: '106', password: 'UltraConv374!' },
  { unique_id: '107', password: 'DynamicTli922!' },
  { unique_id: '108', password: 'NextConv511!' },
  { unique_id: '109', password: 'CoreTli826!' },
  { unique_id: '110', password: 'AlphaSuite441!' },
  { unique_id: '112', password: 'BetaSecure882!' },
  { unique_id: '113', password: 'DeltaLogic553!' },
  { unique_id: '114', password: 'GammaPoint471!' },
  { unique_id: '115', password: 'SigmaNode992!' },
  { unique_id: 'xyz', password: 'VertexPrime611!' },
  { unique_id: 'test3', password: 'ModuleFlow339!' },
  { unique_id: 'testagency', password: 'StreamGrid722!' },
  { unique_id: 'dummy', password: 'AxisGrowth889!' },
  { unique_id: 'anshika21', password: 'OrbitLayer612!' },
  { unique_id: 'internalkadence', password: 'Structure421!' },
  { unique_id: 'internalkadence1', password: 'Element992!' },
  { unique_id: 'qwe', password: 'Control884!' },
  { unique_id: 'qwe11', password: 'Protocol291!' },
  { unique_id: 'updated_user', password: 'Cluster911!' },
  { unique_id: 'testdata1', password: 'Quantum442!' },
  { unique_id: 'AGENCY001', password: 'SecureModule123!' },
  { unique_id: 'testdb1', password: 'PrimeVector662!' },
  { unique_id: 'testdatabase', password: 'DirectMatrix512!' },
  { unique_id: 'Anshika_user', password: 'AccessLayer712!' },
  { unique_id: 'Umang_user', password: 'FocusEngine711!' },
  { unique_id: 'Ayush_user', password: 'SystemPrime882!' },
  { unique_id: 'newww', password: 'SecureChannel771!' },
  { unique_id: 'Umang', password: 'ActiveLayer662!' },
  { unique_id: 'umang01', password: 'LinearPoint334!' },
  { unique_id: 'Umang2', password: 'TliCode441!' },
  { unique_id: 'agent', password: 'ConvAccess922!' },
  { unique_id: 'agent12', password: 'TliGate712!' },
  { unique_id: 'neww1234', password: 'ConvPrime552!' },
  { unique_id: 'Deepti', password: 'TliNode882!' },
  { unique_id: 'Ajit', password: 'ConvGrid313!' },
  { unique_id: 'Abdur', password: 'TliUnit991!' },
  { unique_id: 'Sibsankar', password: 'ConvPoint621!' },
  { unique_id: 'Bikash', password: 'TliFlow553!' },
  { unique_id: 'Dulal', password: 'ConvKey744!' },
  { unique_id: 'wbtelecaller', password: 'TliSecure234!' },
  { unique_id: 'CAPIQC01', password: 'ConvLogic662!' },
  { unique_id: 'D0001', password: 'TliLevel992!' },
];

async function generatePasswordUpdates() {
  console.log('🔐 Generating password hashes...\n');
  
  const saltRounds = 12; // Match the codebase standard
  const sqlUpdates = [];
  const csvRows = ['unique_id,password,encrypted_password'];
  
  // Process each user
  for (const user of userData) {
    try {
      const hashedPassword = await bcrypt.hash(user.password, saltRounds);
      
      // Generate SQL UPDATE statement
      const sqlUpdate = `UPDATE user SET password = '${hashedPassword}', updated_at = NOW() WHERE unique_id = '${user.unique_id}';`;
      sqlUpdates.push(sqlUpdate);
      
      // Add CSV row (escape quotes in password if needed)
      const escapedPassword = user.password.replace(/"/g, '""');
      const escapedHash = hashedPassword.replace(/"/g, '""');
      csvRows.push(`"${user.unique_id}","${escapedPassword}","${escapedHash}"`);
      
      console.log(`✓ Processed: ${user.unique_id}`);
    } catch (error) {
      console.error(`✗ Error processing ${user.unique_id}:`, error.message);
    }
  }
  
  // Generate SQL file
  const sqlContent = `-- Password Update Script
-- Generated: ${new Date().toISOString()}
-- This script updates passwords for users in the user table
-- All passwords are hashed using bcrypt with 12 salt rounds

BEGIN;

${sqlUpdates.join('\n')}

COMMIT;

-- Rollback if needed:
-- ROLLBACK;
`;
  
  // Write SQL file
  const sqlPath = path.join(__dirname, '..', 'database', 'migrations', 'update_user_passwords.sql');
  fs.writeFileSync(sqlPath, sqlContent, 'utf8');
  console.log(`\n✅ SQL file created: ${sqlPath}`);
  
  // Write CSV file
  const csvPath = path.join(__dirname, '..', 'user_passwords.csv');
  fs.writeFileSync(csvPath, csvRows.join('\n'), 'utf8');
  console.log(`✅ CSV file created: ${csvPath}`);
  
  console.log(`\n📊 Summary:`);
  console.log(`   - Total users processed: ${userData.length}`);
  console.log(`   - SQL updates generated: ${sqlUpdates.length}`);
  console.log(`\n⚠️  Note: Review the SQL file before executing in production!`);
}

// Run the script
generatePasswordUpdates().catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});

