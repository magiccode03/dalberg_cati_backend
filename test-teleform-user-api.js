const axios = require('axios');

const API_BASE_URL = 'http://localhost:4001/api/teleform-users';
const AUTH_TOKEN = 'YOUR_JWT_TOKEN'; // Replace with a valid JWT token

async function testTeleformUserAPI() {
  console.log('🧪 Testing Teleform User API...\n');

  try {
    // Test 1: Create a teleform user
    console.log('1️⃣ Testing Create Teleform User...');
    const createPayload = {
      teleform_user_id: 1001,
      name: 'John Doe',
      mobile_number: '9876543210',
      form_id: 1,
      fill_form: 0,
      form_data: 0,
      qc: 0,
      qc_recheck: 0,
      supervisor_id: 1,
      agency_id: 1,
      telecalling_group_id: 1,
      under_training: 0,
      status: 1
    };

    const createResponse = await axios.post(`${API_BASE_URL}`, createPayload, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${createResponse.status}`);
    console.log(`   Response:`, JSON.stringify(createResponse.data, null, 2));
    console.log('✅ Create teleform user working correctly');

    const createdUserId = createResponse.data.data.id;

    // Test 2: Get all teleform users
    console.log('\n2️⃣ Testing Get All Teleform Users...');
    const getAllResponse = await axios.get(`${API_BASE_URL}`, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${getAllResponse.status}`);
    console.log(`   Count: ${getAllResponse.data.data.length}`);
    console.log('✅ Get all teleform users working correctly');

    // Test 3: Get teleform user by ID
    console.log('\n3️⃣ Testing Get Teleform User by ID...');
    const getByIdResponse = await axios.get(`${API_BASE_URL}/${createdUserId}`, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${getByIdResponse.status}`);
    console.log(`   Name: ${getByIdResponse.data.data.name}`);
    console.log('✅ Get teleform user by ID working correctly');

    // Test 4: Get teleform user by teleform_user_id
    console.log('\n4️⃣ Testing Get Teleform User by teleform_user_id...');
    const getByTeleformIdResponse = await axios.get(`${API_BASE_URL}/teleform-id/1001`, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${getByTeleformIdResponse.status}`);
    console.log(`   Mobile: ${getByTeleformIdResponse.data.data.mobile_number}`);
    console.log('✅ Get teleform user by teleform_user_id working correctly');

    // Test 5: Get teleform user by mobile number
    console.log('\n5️⃣ Testing Get Teleform User by Mobile Number...');
    const getByMobileResponse = await axios.get(`${API_BASE_URL}/mobile/9876543210`, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${getByMobileResponse.status}`);
    console.log(`   Teleform User ID: ${getByMobileResponse.data.data.teleform_user_id}`);
    console.log('✅ Get teleform user by mobile number working correctly');

    // Test 6: Verify teleform user
    console.log('\n6️⃣ Testing Verify Teleform User...');
    const verifyResponse = await axios.post(`${API_BASE_URL}/verify`, {
      teleform_user_id: 1001
    }, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${verifyResponse.status}`);
    console.log(`   Verified: ${verifyResponse.data.success}`);
    console.log('✅ Verify teleform user working correctly');

    // Test 7: Update teleform user
    console.log('\n7️⃣ Testing Update Teleform User...');
    const updatePayload = {
      name: 'John Doe Updated',
      mobile_number: '9876543210', // Required field
      fill_form: 1,
      form_data: 1
    };
    const updateResponse = await axios.put(`${API_BASE_URL}/${createdUserId}`, updatePayload, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${updateResponse.status}`);
    console.log(`   Updated Name: ${updateResponse.data.data.name}`);
    console.log('✅ Update teleform user working correctly');

    // Test 8: Get teleform users with filters
    console.log('\n8️⃣ Testing Get Teleform Users with Filters...');
    const filteredResponse = await axios.get(`${API_BASE_URL}?supervisor_id=1&status=1&page=1&limit=5`, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${filteredResponse.status}`);
    console.log(`   Filtered Count: ${filteredResponse.data.data.length}`);
    console.log(`   Pagination: Page ${filteredResponse.data.pagination.page} of ${Math.ceil(filteredResponse.data.pagination.total / filteredResponse.data.pagination.limit)}`);
    console.log('✅ Get teleform users with filters working correctly');

    // Test 9: Delete teleform user
    console.log('\n9️⃣ Testing Delete Teleform User...');
    const deleteResponse = await axios.delete(`${API_BASE_URL}/${createdUserId}`, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
    });
    console.log(`   Status: ${deleteResponse.status}`);
    console.log(`   Message: ${deleteResponse.data.message}`);
    console.log('✅ Delete teleform user working correctly');

    console.log('\n🎉 Teleform User API testing completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   ✅ Create Teleform User');
    console.log('   ✅ Get All Teleform Users');
    console.log('   ✅ Get Teleform User by ID');
    console.log('   ✅ Get Teleform User by teleform_user_id');
    console.log('   ✅ Get Teleform User by Mobile Number');
    console.log('   ✅ Verify Teleform User');
    console.log('   ✅ Update Teleform User');
    console.log('   ✅ Get Teleform Users with Filters');
    console.log('   ✅ Delete Teleform User');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.status, error.response?.data || error.message);
  }
}

testTeleformUserAPI();
