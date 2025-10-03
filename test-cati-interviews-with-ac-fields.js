const axios = require('axios');

const API_BASE_URL = 'http://localhost:4001/api/cati/interviews';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIyIiwidW5pcXVlSWQiOiJVU0VSMDAxIiwiZW1haWwiOiJ1c2VyMDAxQGV4YW1wbGUuY29tIiwiaWF0IjoxNzU5NDU4ODI1LCJleHAiOjE3NTk0NjI0MjUsImF1ZCI6ImNvbnZlcmdlbnR2aWV3LXVzZXJzIiwiaXNzIjoiY29udmVyZ2VudHZpZXctcG9ydGFsIn0.0EleMsFrMsBwzTFHcMQZ-F3KaoR5F6hrIE0ApiqD-i0'; // Replace with a valid token

const headers = {
  'accept': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

// All the survey_master_ac fields that should be present
const expectedACFields = [
  'zone_code_custom',
  'zone_name_custom', 
  'zone_code',
  'zone_name',
  'district_code',
  'district_name',
  'pc_code',
  'pc_name',
  'ac_name',
  'mla_name',
  'electorate',
  'winner_2014',
  'tdp_2014',
  'bjp_2014',
  'ysrcp_2014',
  'inc_2014',
  'jsp_2014',
  'others_2014',
  'nota_2014',
  'total_count',
  'winner_2019_ae',
  'tdp_margin_2019_ae',
  'tdp_2019_ae',
  'ysrcp_2019_ae',
  'inc_2019_ae',
  'jsp_2019_ae',
  'bjp_2019_ae',
  'others_2019_ae',
  'nota_2019_ae',
  'calling_data',
  'total_data',
  'assigned_data',
  'pending_data',
  'complete_data',
  'call_status1',
  'call_status2',
  'call_status3',
  'call_status4',
  'data_maharastra1',
  'data_maharastra2',
  'reject_call',
  'incomplete_call',
  'success_interview',
  'success_interview_below_18',
  'data_in_file',
  'data_available',
  'date_of_election',
  'last_date_of_cati',
  'tdp_margin_weight',
  'tdp_margin_nonweight',
  'tdp_margin_weight_2019',
  'tdp_margin_nonweight_2019'
];

async function testCatiInterviewsWithACFields() {
  console.log('🧪 Testing CATI Interviews API with All AC Fields...\n');

  try {
    // Test 1: Get all interviews (limited to 5 for testing)
    console.log('1️⃣ Testing GET /api/cati/interviews (limit=5)...');
    const response1 = await axios.get(`${API_BASE_URL}?limit=5`, { headers });
    
    console.log('✅ Response Status:', response1.status);
    console.log('📋 Total Interviews:', response1.data.pagination?.total || 'N/A');
    console.log('📋 Returned Interviews:', response1.data.data?.length || 0);
    
    if (response1.data.data && response1.data.data.length > 0) {
      const firstInterview = response1.data.data[0];
      console.log('\n🔍 Analyzing First Interview Record...');
      
      // Check for expected AC fields
      const presentFields = [];
      const missingFields = [];
      
      expectedACFields.forEach(field => {
        if (field in firstInterview) {
          presentFields.push(field);
        } else {
          missingFields.push(field);
        }
      });
      
      console.log(`✅ Present AC Fields: ${presentFields.length}/${expectedACFields.length}`);
      console.log(`❌ Missing AC Fields: ${missingFields.length}/${expectedACFields.length}`);
      
      if (missingFields.length > 0) {
        console.log('❌ Missing Fields:', missingFields.join(', '));
      } else {
        console.log('🎉 All expected AC fields are present!');
      }
      
      // Show sample AC field values
      console.log('\n📊 Sample AC Field Values:');
      const sampleFields = ['ac_name', 'district_name', 'zone_name', 'mla_name', 'electorate', 'winner_2014', 'winner_2019_ae'];
      sampleFields.forEach(field => {
        if (field in firstInterview) {
          console.log(`   ${field}: ${firstInterview[field]}`);
        }
      });
      
      // Show all fields in the interview record
      console.log('\n📋 All Fields in Interview Record:');
      const allFields = Object.keys(firstInterview).sort();
      console.log(`   Total fields: ${allFields.length}`);
      console.log(`   Fields: ${allFields.join(', ')}`);
      
    } else {
      console.log('⚠️ No interview data returned');
    }

    // Test 2: Test specific teleform user endpoint
    console.log('\n2️⃣ Testing GET /api/cati/interviews/teleform-user/13?status=0&limit=3...');
    try {
      const response2 = await axios.get(`${API_BASE_URL}/teleform-user/13?status=0&limit=3`, { headers });
      console.log('✅ Teleform User Response Status:', response2.status);
      console.log('📋 Teleform User Interviews:', response2.data.data?.length || 0);
      
      if (response2.data.data && response2.data.data.length > 0) {
        const firstTeleformInterview = response2.data.data[0];
        console.log('🔍 Teleform User Interview AC Fields Check:');
        
        const teleformPresentFields = expectedACFields.filter(field => field in firstTeleformInterview);
        console.log(`✅ AC Fields Present: ${teleformPresentFields.length}/${expectedACFields.length}`);
        
        if (teleformPresentFields.length === expectedACFields.length) {
          console.log('🎉 Teleform user endpoint also returns all AC fields!');
        }
      }
    } catch (error) {
      console.log('⚠️ Teleform user endpoint test failed:', error.response?.status, error.response?.data?.message);
    }

    // Test 3: Test search endpoint
    console.log('\n3️⃣ Testing GET /api/cati/interviews/search?q=test&limit=2...');
    try {
      const response3 = await axios.get(`${API_BASE_URL}/search?q=test&limit=2`, { headers });
      console.log('✅ Search Response Status:', response3.status);
      console.log('📋 Search Results:', response3.data.data?.length || 0);
      
      if (response3.data.data && response3.data.data.length > 0) {
        const firstSearchInterview = response3.data.data[0];
        const searchPresentFields = expectedACFields.filter(field => field in firstSearchInterview);
        console.log(`✅ Search AC Fields Present: ${searchPresentFields.length}/${expectedACFields.length}`);
      }
    } catch (error) {
      console.log('⚠️ Search endpoint test failed:', error.response?.status, error.response?.data?.message);
    }

  } catch (error) {
    console.error('❌ Error:', error.response ? error.response.data : error.message);
  }
}

testCatiInterviewsWithACFields();
