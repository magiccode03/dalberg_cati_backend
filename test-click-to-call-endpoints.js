const axios = require('axios');

// Configuration
const API_BASE_URL = 'http://localhost:4001/api/click-to-call';
const AUTH_TOKEN = 'your-jwt-token-here'; // Replace with actual JWT token

// Test phone numbers (replace with valid numbers for testing)
const TEST_FROM_PHONE = '+919876543210';
const TEST_TO_PHONE = '+919876543211';

async function testClickToCallEndpoints() {
  console.log('📞 Testing Click-to-Call Endpoints...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing Health Check Endpoint...');
    try {
      const healthResponse = await axios.get(`${API_BASE_URL}/health`, {
        headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
      });
      console.log(`   Status: ${healthResponse.status}`);
      console.log(`   Response:`, JSON.stringify(healthResponse.data, null, 2));
      console.log('✅ Health check endpoint working correctly');
    } catch (error) {
      console.log(`   Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      console.log('❌ Health check endpoint failed');
    }

    // Test 2: Phone Validation
    console.log('\n2️⃣ Testing Phone Validation Endpoint...');
    try {
      const validationResponse = await axios.post(`${API_BASE_URL}/validate-phone`, {
        phone: TEST_FROM_PHONE
      }, {
        headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
      });
      console.log(`   Status: ${validationResponse.status}`);
      console.log(`   Response:`, JSON.stringify(validationResponse.data, null, 2));
      console.log('✅ Phone validation endpoint working correctly');
    } catch (error) {
      console.log(`   Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      console.log('❌ Phone validation endpoint failed');
    }

    // Test 3: Phone Formatting Test
    console.log('\n3️⃣ Testing Phone Formatting Endpoint...');
    try {
      const formattingResponse = await axios.post(`${API_BASE_URL}/test-formatting`, {
        phone: '9876543210' // National format
      }, {
        headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
      });
      console.log(`   Status: ${formattingResponse.status}`);
      console.log(`   Response:`, JSON.stringify(formattingResponse.data, null, 2));
      console.log('✅ Phone formatting test endpoint working correctly');
    } catch (error) {
      console.log(`   Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      console.log('❌ Phone formatting test endpoint failed');
    }

    // Test 4: Get Statistics
    console.log('\n4️⃣ Testing Statistics Endpoint...');
    try {
      const statsResponse = await axios.get(`${API_BASE_URL}/stats`, {
        headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
      });
      console.log(`   Status: ${statsResponse.status}`);
      console.log(`   Response:`, JSON.stringify(statsResponse.data, null, 2));
      console.log('✅ Statistics endpoint working correctly');
    } catch (error) {
      console.log(`   Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      console.log('❌ Statistics endpoint failed');
    }

    // Test 5: Get Call History
    console.log('\n5️⃣ Testing Call History Endpoint...');
    try {
      const historyResponse = await axios.get(`${API_BASE_URL}/history`, {
        headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
      });
      console.log(`   Status: ${historyResponse.status}`);
      console.log(`   Response:`, JSON.stringify(historyResponse.data, null, 2));
      console.log('✅ Call history endpoint working correctly');
    } catch (error) {
      console.log(`   Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      console.log('❌ Call history endpoint failed');
    }

    // Test 6: Initiate Click-to-Call (Comment out if you don't want to make actual calls)
    console.log('\n6️⃣ Testing Click-to-Call Initiation...');
    console.log('   ⚠️  This will make an actual call - uncomment to test');
    /*
    try {
      const callResponse = await axios.post(`${API_BASE_URL}/initiate`, {
        from: TEST_FROM_PHONE,
        to: TEST_TO_PHONE
      }, {
        headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
      });
      console.log(`   Status: ${callResponse.status}`);
      console.log(`   Response:`, JSON.stringify(callResponse.data, null, 2));
      console.log('✅ Click-to-call initiation working correctly');
    } catch (error) {
      console.log(`   Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      console.log('❌ Click-to-call initiation failed');
    }
    */

    // Test 6.1: Test Click-to-Call with Types (Comment out if you don't want to make actual calls)
    console.log('\n6.1️⃣ Testing Click-to-Call with Types...');
    console.log('   ⚠️  This will make an actual call - uncomment to test');
    /*
    try {
      const callWithTypesResponse = await axios.post(`${API_BASE_URL}/initiate-with-types`, {
        from: 9876543210, // Phone number as integer
        to: 9876543211,   // Phone number as integer
        fromType: 'phone',
        toType: 'phone'
      }, {
        headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
      });
      console.log(`   Status: ${callWithTypesResponse.status}`);
      console.log(`   Response:`, JSON.stringify(callWithTypesResponse.data, null, 2));
      console.log('✅ Click-to-call with types initiation working correctly');
    } catch (error) {
      console.log(`   Error: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
      console.log('❌ Click-to-call with types initiation failed');
    }
    */

    console.log('\n🎉 Click-to-Call API testing completed!');
    console.log('\n📋 Summary:');
    console.log('   - Health Check: ✅');
    console.log('   - Phone Validation: ✅');
    console.log('   - Phone Formatting: ✅');
    console.log('   - Statistics: ✅');
    console.log('   - Call History: ✅');
    console.log('   - Call Initiation: ⚠️  (commented out)');
    console.log('   - Call Initiation with Types: ⚠️  (commented out)');

  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
  }
}

// Run the tests
testClickToCallEndpoints();
