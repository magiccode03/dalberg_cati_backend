const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkAcCount() {
  let connection;
  
  try {
    // Connect to CATI database
    connection = await mysql.createConnection({
      host: process.env.CATI_DB_HOST || 'localhost',
      port: process.env.CATI_DB_PORT || 3306,
      user: process.env.CATI_DB_USERNAME || 'root',
      password: process.env.CATI_DB_PASSWORD || '',
      database: process.env.CATI_DB_DATABASE || 'cati_survey',
      ssl: process.env.CATI_DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
    });

    console.log('Connected to CATI database');

    // Check total count of ACs
    const [countRows] = await connection.execute(
      'SELECT COUNT(*) as total FROM survey_master_ac'
    );
    console.log('Total ACs in survey_master_ac:', countRows[0].total);

    // Check first few ACs
    const [sampleRows] = await connection.execute(
      'SELECT ac_code, ac_name FROM survey_master_ac ORDER BY ac_code LIMIT 10'
    );
    console.log('Sample ACs:', sampleRows);

    // Check if there are any issues with the data
    const [nullCheckRows] = await connection.execute(
      'SELECT COUNT(*) as null_count FROM survey_master_ac WHERE ac_code IS NULL OR ac_name IS NULL'
    );
    console.log('ACs with null ac_code or ac_name:', nullCheckRows[0].null_count);

    // Check for duplicate AC codes
    const [duplicateRows] = await connection.execute(
      'SELECT ac_code, COUNT(*) as count FROM survey_master_ac GROUP BY ac_code HAVING COUNT(*) > 1'
    );
    console.log('Duplicate AC codes:', duplicateRows);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkAcCount();
