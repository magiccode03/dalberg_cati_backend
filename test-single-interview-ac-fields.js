const axios = require('axios');

const API_BASE_URL = 'http://localhost:4001/api/cati/interviews';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIyIiwidW5pcXVlSWQiOiJVU0VSMDAxIiwiZW1haWwiOiJ1c2VyMDAxQGV4YW1wbGUuY29tIiwiaWF0IjoxNzU5NDU4ODI1LCJleHAiOjE3NTk0NjI0MjUsImF1ZCI6ImNvbnZlcmdlbnR2aWV3LXVzZXJzIiwiaXNzIjoiY29udmVyZ2VudHZpZXctcG9ydGFsIn0.0EleMsFrMsBwzTFHcMQZ-F3KaoR5F6hrIE0ApiqD-i0';

const headers = {
  'accept': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

// All the survey_master_ac fields that should be present
const expectedACFields = [
  'zone_code_custom', 'zone_name_custom', 'zone_code', 'zone_name',
  'district_code', 'district_name', 'pc_code', 'pc_name',
  'ac_name', 'mla_name', 'electorate',
  'winner_2014', 'tdp_2014', 'bjp_2014', 'ysrcp_2014', 'inc_2014', 'jsp_2014', 'others_2014', 'nota_2014', 'total_count',
  'winner_2019_ae', 'tdp_margin_2019_ae', 'tdp_2019_ae', 'ysrcp_2019_ae', 'inc_2019_ae', 'jsp_2019_ae', 'bjp_2019_ae', 'others_2019_ae', 'nota_2019_ae',
  'calling_data', 'total_data', 'assigned_data', 'pending_data', 'complete_data',
  'call_status1', 'call_status2', 'call_status3', 'call_status4',
  'data_maharastra1', 'data_maharastra2', 'reject_call', 'incomplete_call',
  'success_interview', 'success_interview_below_18', 'data_in_file', 'data_available',
  'date_of_election', 'last_date_of_cati',
  'tdp_margin_weight', 'tdp_margin_nonweight', 'tdp_margin_weight_2019', 'tdp_margin_nonweight_2019'
];

async function testSingleInterviewACFields() {
  console.log('🧪 Testing Single Interview API for All AC Fields...\n');

  try {
    // Test getting a single interview by ID (using ID 1 from your example)
    console.log('1️⃣ Testing GET /api/cati/interviews/1...');
    const response = await axios.get(`${API_BASE_URL}/1`, { headers });
    
    console.log('✅ Response Status:', response.status);
    console.log('✅ Success:', response.data.success);
    
    if (response.data.success && response.data.data) {
      const interview = response.data.data;
      
      console.log('\n🔍 Analyzing Interview Record...');
      console.log(`📋 Interview ID: ${interview.id}`);
      console.log(`📋 AC Code: ${interview.ac_code}`);
      console.log(`📋 Phone: ${interview.phone}`);
      
      // Check for expected AC fields
      const presentFields = [];
      const missingFields = [];
      
      expectedACFields.forEach(field => {
        if (field in interview) {
          presentFields.push(field);
        } else {
          missingFields.push(field);
        }
      });
      
      console.log(`\n📊 AC Fields Analysis:`);
      console.log(`✅ Present AC Fields: ${presentFields.length}/${expectedACFields.length}`);
      console.log(`❌ Missing AC Fields: ${missingFields.length}/${expectedACFields.length}`);
      
      if (missingFields.length > 0) {
        console.log('\n❌ Missing Fields:');
        missingFields.forEach(field => console.log(`   - ${field}`));
      } else {
        console.log('\n🎉 All expected AC fields are present!');
      }
      
      // Show sample AC field values
      console.log('\n📊 Sample AC Field Values:');
      const sampleFields = ['ac_name', 'district_name', 'zone_name', 'mla_name', 'electorate', 'winner_2014', 'winner_2019_ae'];
      sampleFields.forEach(field => {
        if (field in interview) {
          console.log(`   ${field}: ${interview[field]}`);
        }
      });
      
      // Show some additional AC fields that should now be present
      console.log('\n📊 Additional AC Fields (should now be present):');
      const additionalFields = ['tdp_2014', 'bjp_2014', 'ysrcp_2014', 'tdp_2019_ae', 'ysrcp_2019_ae', 'total_data', 'assigned_data', 'success_interview'];
      additionalFields.forEach(field => {
        if (field in interview) {
          console.log(`   ${field}: ${interview[field]}`);
        } else {
          console.log(`   ❌ ${field}: MISSING`);
        }
      });
      
      // Show all fields in the interview record
      console.log('\n📋 All Fields in Interview Record:');
      const allFields = Object.keys(interview).sort();
      console.log(`   Total fields: ${allFields.length}`);
      console.log(`   AC-related fields: ${allFields.filter(f => expectedACFields.includes(f)).length}`);
      
      // Show only AC fields that are present
      const presentACFields = allFields.filter(f => expectedACFields.includes(f));
      console.log(`\n✅ Present AC Fields (${presentACFields.length}):`);
      presentACFields.forEach(field => console.log(`   - ${field}`));
      
    } else {
      console.log('⚠️ No interview data returned or unsuccessful response');
    }

  } catch (error) {
    console.error('❌ Error:', error.response ? error.response.data : error.message);
  }
}

testSingleInterviewACFields();
