const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkUser846() {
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

    // Check if user 846 exists
    const [userRows] = await connection.execute(
      'SELECT teleform_user_id, name, mobile_number, fill_form, qc, status, agency_id FROM teleform_user WHERE teleform_user_id = ?',
      [846]
    );

    console.log('User 846 data:', userRows);

    if (userRows.length === 0) {
      console.log('User 846 not found in teleform_user table');
      
      // Check if user exists with different ID
      const [allUsers] = await connection.execute(
        'SELECT teleform_user_id, name, mobile_number, fill_form, qc, status FROM teleform_user ORDER BY teleform_user_id DESC LIMIT 10'
      );
      console.log('Last 10 users:', allUsers);
    } else {
      const user = userRows[0];
      console.log('User found:', {
        teleform_user_id: user.teleform_user_id,
        name: user.name,
        mobile_number: user.mobile_number,
        fill_form: user.fill_form,
        qc: user.qc,
        status: user.status,
        agency_id: user.agency_id
      });

      // Check if user has any interview data
      const [interviewRows] = await connection.execute(
        'SELECT COUNT(*) as count FROM cati_survey_calling_interview WHERE teleform_user_id = ?',
        [846]
      );
      console.log('Interview count for user 846:', interviewRows[0].count);

      // Check if user has any QC data
      const [qcRows] = await connection.execute(
        'SELECT COUNT(*) as count FROM cati_survey_calling_interview WHERE qc_teleform_user_id = ?',
        [846]
      );
      console.log('QC count for user 846:', qcRows[0].count);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkUser846();
