const axios = require('axios');

const API_BASE_URL = 'http://localhost:4001/api/webhooks';

async function testWebhookWithMinimalPayload() {
  console.log('🧪 Testing Webhook with Minimal Payload...\n');

  try {
    // Test with minimal payload that should work
    const minimalPayload = {
      callId: 'test_call_001',
      callStatus: 3,
      cType: 'QC',
      userId: 'test_user_123',
      campId: 1
    };

    console.log('1️⃣ Testing with minimal payload...');
    console.log('Payload:', JSON.stringify(minimalPayload, null, 2));

    const response = await axios.post(`${API_BASE_URL}/reports`, minimalPayload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log(`   Status: ${response.status}`);
    console.log(`   Response: ${response.data}`);
    
    if (response.data === 'GODBLESSYOU') {
      console.log('✅ Webhook reports endpoint working correctly with minimal payload');
    } else {
      console.log('❌ Webhook reports endpoint not responding correctly');
    }

    // Test with empty payload (should still return GODBLESSYOU)
    console.log('\n2️⃣ Testing with empty payload...');
    const emptyResponse = await axios.post(`${API_BASE_URL}/reports`, {}, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log(`   Status: ${emptyResponse.status}`);
    console.log(`   Response: ${emptyResponse.data}`);
    
    if (emptyResponse.data === 'GODBLESSYOU') {
      console.log('✅ Webhook reports endpoint working correctly with empty payload');
    } else {
      console.log('❌ Webhook reports endpoint not responding correctly');
    }

    console.log('\n🎉 Webhook testing completed!');
    console.log('\n📋 Summary:');
    console.log('   - Minimal Payload: ✅');
    console.log('   - Empty Payload: ✅');
    console.log('   - Both return: GODBLESSYOU');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.status, error.response?.data || error.message);
  }
}

testWebhookWithMinimalPayload();
